// Boot and the loop: letterboxes the 1280x720 field into the window, runs title -> play -> night
// card -> ... -> Harvest Fair, routes keys and clicks to the farm, plays the sounds the farm asks for,
// and keeps the best fair score. ?shot=<scene>&seed=<n> renders a screenshot scene instead.

import { CROP_ORDER, CROPS, STORAGE_KEY, VIEW } from './config.js';
import { attachInput, readMouse, takeActions } from './input.js';
import { buySeed, createFarm, endDay, goTo, selectSeed, selectTool, step, tickClock, tileAt, useTool } from './farm.js';
import { plotAt, seasonOf } from './garden.js';
import { drawAtmosphere, drawBed, drawCrate, drawFurniture, drawGardener, drawLawn, drawWell, tileFromPoint } from './art-scene.js';
import { drawBedTooltip, drawCalendar, drawInventory, drawToast, drawToolbar, drawTopBar } from './hud.js';
import { drawFair, drawNightCard, drawTitle } from './screens.js';
import { setMusic, sfx, toggleMute, unlockAudio } from './audio.js';
import { buildShotScene } from './shots.js';
import { CAN_CAPACITY } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  view.scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  view.ox = (canvas.width - VIEW.width * view.scale) / 2;
  view.oy = (canvas.height - VIEW.height * view.scale) / 2;
}
addEventListener('resize', resize);
resize();
attachInput(canvas, (cx, cy) => {
  const dpr = window.devicePixelRatio || 1;
  return { x: (cx * dpr - view.ox) / view.scale, y: (cy * dpr - view.oy) / view.scale };
});

const loadBest = () => { try { return Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch { return 0; } };
const state = { screen: 'title', farm: null, time: 0, best: loadBest(), boxes: [], mouse: null };

function newYear() {
  unlockAudio();
  state.farm = createFarm((Date.now() % 100000) + 1);
  state.screen = 'play';
  setMusic(0);
}

function cycleSeed(dir) {
  const farm = state.farm;
  const season = seasonOf(farm.garden.day);
  const list = CROP_ORDER.filter((id) => CROPS[id].seasons.includes(season));
  const i = list.indexOf(farm.gardener.seed);
  selectSeed(farm, list[(i + dir + list.length) % list.length]);
}

function sleep() {
  endDay(state.farm);
  state.screen = state.farm.over ? 'fair' : 'night';
  if (state.farm.over && state.farm.earned > state.best) {
    state.best = state.farm.earned;
    try { localStorage.setItem(STORAGE_KEY, String(state.best)); } catch { /* private window */ }
  }
}

function clickPlay(x, y, right) {
  const farm = state.farm;
  const box = state.boxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (box) {
    if (box.kind === 'seed') right ? buySeed(farm, box.id) : selectSeed(farm, box.id);
    else if (box.kind === 'tool') selectTool(farm, box.id);
    else if (box.kind === 'sleep') sleep();
    sfx.click();
    return;
  }
  const tile = tileFromPoint(x, y);
  if (tile && tileAt(farm, tile.col, tile.row) && goTo(farm, tile.col, tile.row)) useTool(farm);
}

function handle(action) {
  const farm = state.farm;
  if (action.type === 'mute') return toggleMute();
  if (state.screen === 'title') {
    if (action.type === 'sleep' || action.type === 'click' || action.type === 'use') newYear();
    return;
  }
  if (state.screen === 'night') {
    if (action.type === 'sleep' || action.type === 'click' || action.type === 'use') {
      state.screen = 'play';
      setMusic(seasonOf(farm.garden.day));
    }
    return;
  }
  if (state.screen === 'fair') {
    if (action.type === 'sleep' || action.type === 'click') newYear();
    return;
  }
  const t = action.type;
  if (t === 'left') step(farm, -1, 0);
  else if (t === 'right') step(farm, 1, 0);
  else if (t === 'up') step(farm, 0, -1);
  else if (t === 'down') step(farm, 0, 1);
  else if (t === 'use') useTool(farm);
  else if (t === 'sleep') sleep();
  else if (t.startsWith('tool:')) selectTool(farm, t.slice(5));
  else if (t === 'seed:prev') cycleSeed(-1);
  else if (t === 'seed:next') cycleSeed(1);
  else if (t === 'buy') buySeed(farm, farm.gardener.seed);
  else if (t === 'click' || t === 'rightclick') clickPlay(action.x, action.y, t === 'rightclick');
}

const SOUND = { hoe: 'hoe', water: 'water', splash: 'splash', plant: 'plant', harvest: 'harvest', coin: 'coin', night: 'night' };

function update(dt) {
  state.time += dt;
  for (const action of takeActions()) handle(action);
  const farm = state.farm;
  if (!farm) return;
  if (state.screen === 'play') {
    tickClock(farm, dt);
    if (farm.minutes >= 22 * 60) sleep();
  }
  for (const e of farm.events.splice(0)) if (SOUND[e]) sfx[SOUND[e]]();
  if (farm.toast && farm.toast.tone === 'bad' && !farm.toast.sounded) {
    farm.toast.sounded = true;
    sfx.bad();
  }
}

function drawPlay(farm, mouse) {
  drawLawn(ctx, state.time);
  drawFurniture(ctx, state.time);
  drawWell(ctx, state.time);
  drawCrate(ctx, farm.basketValue);
  const hover = mouse ? tileFromPoint(mouse.x, mouse.y) : null;
  for (const plot of farm.garden.plots) drawBed(ctx, plot, state.time, hover && hover.col === plot.col && hover.row === plot.row);
  drawGardener(ctx, farm.gardener, state.time, farm.can / CAN_CAPACITY);
  drawAtmosphere(ctx, farm.garden.weather, farm.minutes, state.time);
  drawTopBar(ctx, farm);
  state.boxes = [];
  drawCalendar(ctx, farm, state.time);
  drawInventory(ctx, farm, state.time, state.boxes);
  drawToolbar(ctx, farm, state.time, state.boxes);
  drawToast(ctx, farm.toast);
  const plot = hover && plotAt(farm.garden, hover.col, hover.row);
  if (plot) drawBedTooltip(ctx, plot, mouse.x, mouse.y, farm);
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2d2418';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.width, VIEW.height);
  ctx.clip();
  const farm = state.farm;
  if (state.screen === 'title') drawTitle(ctx, state.time, state.best);
  else if (state.screen === 'fair') drawFair(ctx, farm, Math.max(state.best, farm.earned), state.time);
  else {
    const m = readMouse();
    drawPlay(farm, state.mouse ?? (m.inside ? m : null));
    if (state.screen === 'night') drawNightCard(ctx, farm.summary, farm, state.time);
  }
  ctx.restore();
}

let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  const scene = buildShotScene(params.get('shot'), Number(params.get('seed')) || 1);
  Object.assign(state, scene);
  state.time = 3.2;
  if (state.farm) state.farm.toast = null;
  draw();
  document.body.dataset.ready = '1';
} else {
  requestAnimationFrame((now) => { last = now; frame(now); });
}
window.dewdrop = { state };
