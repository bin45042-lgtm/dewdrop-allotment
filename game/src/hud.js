// The interface around the beds: the top bar (day, clock, weather, coins, can), the season calendar
// with tomorrow's forecast, the seed and harvest inventory, the toolbar, the Sleep button, the bed
// tooltip and the toasts. Hit-boxes are returned so main.js can route mouse clicks to them.

import { CAN_CAPACITY, COLORS, CROPS, CROP_ORDER, DAYS_PER_SEASON, DAY_END, PANEL_X, SEASONS, TOOLS, VIEW } from './config.js';
import { dayInSeason, isRipe, seasonOf } from './garden.js';
import { drawProduceIcon, drawSeedPacket } from './art-plants.js';
import { drawDrop, drawToolInHand } from './art-scene.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const font = (w, s) => `${w} ${s}px ${FONT}`;

export function text(ctx, str, x, y, color, size, weight = 700, align = 'left') {
  ctx.font = font(weight, size);
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function panel(ctx, x, y, w, h, fill = COLORS.panel) {
  ctx.fillStyle = 'rgba(45,36,24,0.25)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 4, w, h, 12);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

export const clockText = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60 / 10) * 10;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export function weatherIcon(ctx, kind, x, y, r) {
  if (kind === 'rain') {
    ctx.fillStyle = '#c9d6e3';
    ctx.beginPath();
    ctx.arc(x - r * 0.4, y, r * 0.55, 0, Math.PI * 2);
    ctx.arc(x + r * 0.3, y - r * 0.2, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    for (let i = -1; i <= 1; i += 1) drawDrop(ctx, x + i * r * 0.5, y + r * 0.8, r * 0.18, COLORS.water);
  } else {
    ctx.fillStyle = kind === 'heat' ? '#ff7a2a' : '#ffc93a';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
  }
}

const WEATHER_NAME = { sun: 'Sunny', rain: 'Rain', heat: 'Heatwave' };

export function drawTopBar(ctx, farm) {
  const g = farm.garden;
  const season = SEASONS[seasonOf(g.day)];
  panel(ctx, 14, 10, PANEL_X - 30, 66, COLORS.cream);
  text(ctx, `${season.name}, Day ${dayInSeason(g.day)}`, 32, 40, COLORS.ink, 24, 900);
  text(ctx, `Year day ${g.day} of ${DAYS_PER_SEASON * SEASONS.length}`, 32, 62, COLORS.muted, 13, 700);
  // clock with a dial showing how much of the day is left
  const left = 1 - (farm.minutes - 360) / (DAY_END - 360);
  ctx.fillStyle = '#f1e2bf';
  ctx.beginPath();
  ctx.arc(330, 43, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = left < 0.2 ? COLORS.danger : '#f2b632';
  ctx.beginPath();
  ctx.moveTo(330, 43);
  ctx.arc(330, 43, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, left));
  ctx.fill();
  text(ctx, clockText(farm.minutes), 362, 50, COLORS.ink, 22, 900);
  weatherIcon(ctx, g.weather, 520, 43, 18);
  text(ctx, WEATHER_NAME[g.weather], 546, 50, COLORS.ink, 18, 800);
  // coins
  ctx.fillStyle = COLORS.coin;
  ctx.beginPath();
  ctx.arc(690, 43, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a77714';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `${farm.coins}`, 712, 51, COLORS.ink, 24, 900);
  // watering can level
  drawToolInHand(ctx, 'can', 812, 46, 0, farm.can / CAN_CAPACITY);
  text(ctx, `${farm.can}/${CAN_CAPACITY}`, 856, 52, COLORS.ink, 18, 800);
}

export function drawCalendar(ctx, farm, time) {
  const g = farm.garden;
  const s = seasonOf(g.day);
  const x = PANEL_X;
  panel(ctx, x, 10, 276, 196);
  text(ctx, 'CALENDAR', x + 14, 32, COLORS.muted, 12, 800);
  SEASONS.forEach((season, i) => {
    ctx.fillStyle = i === s ? season.color : 'rgba(45,36,24,0.12)';
    ctx.beginPath();
    ctx.roundRect(x + 14 + i * 84, 40, 78, 24, 8);
    ctx.fill();
    text(ctx, season.name, x + 53 + i * 84, 57, i === s ? COLORS.ink : COLORS.muted, 13, 800, 'center');
  });
  const today = dayInSeason(g.day);
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    const cx = x + 14 + ((d - 1) % 5) * 50;
    const cy = 72 + Math.floor((d - 1) / 5) * 46;
    ctx.fillStyle = d === today ? SEASONS[s].color : d < today ? '#eadbb8' : COLORS.cream;
    ctx.strokeStyle = d === today ? COLORS.ink : 'rgba(45,36,24,0.3)';
    ctx.lineWidth = d === today ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, 44, 40, 6);
    ctx.fill();
    ctx.stroke();
    text(ctx, `${d}`, cx + 6, cy + 16, COLORS.ink, 13, 800);
    if (d < today) {
      ctx.strokeStyle = 'rgba(45,36,24,0.35)';
      ctx.beginPath();
      ctx.moveTo(cx + 8, cy + 32);
      ctx.lineTo(cx + 36, cy + 8);
      ctx.stroke();
    }
    if (d === today) weatherIcon(ctx, g.weather, cx + 30, cy + 26, 9);
    if (d === today + 1) weatherIcon(ctx, g.forecast, cx + 30, cy + 26, 9);
  }
  text(ctx, `Tomorrow: ${WEATHER_NAME[g.forecast]}`, x + 14, 196, COLORS.ink, 13, 800);
  if (dayInSeason(g.day) >= DAYS_PER_SEASON - 1 && s < 2) {
    text(ctx, `${SEASONS[s + 1].name} soon!`, x + 262, 196, COLORS.danger, 13, 900, 'right');
  }
}

/** Seed packets (click to pick, B or right click to buy one) and today's basket. */
export function drawInventory(ctx, farm, time, boxes) {
  const x = PANEL_X;
  const season = seasonOf(farm.garden.day);
  panel(ctx, x, 214, 276, 238);
  text(ctx, 'SEEDS', x + 14, 236, COLORS.muted, 12, 800);
  text(ctx, 'click: pick   B: buy', x + 262, 236, COLORS.muted, 11, 700, 'right');
  CROP_ORDER.forEach((id, i) => {
    const px = x + 12 + (i % 4) * 64;
    const py = 244 + Math.floor(i / 4) * 102;
    const inSeason = CROPS[id].seasons.includes(season);
    ctx.save();
    if (!inSeason) ctx.globalAlpha = 0.38;
    drawSeedPacket(ctx, id, px, py, 58, 70, time);
    ctx.restore();
    if (farm.gardener.tool === 'seeds' && farm.gardener.seed === id) {
      ctx.strokeStyle = COLORS.highlight;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(px - 3, py - 3, 64, 76, 8);
      ctx.stroke();
    }
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.roundRect(px + 34, py + 52, 26, 18, 6);
    ctx.fill();
    text(ctx, `${farm.seeds[id]}`, px + 47, py + 66, '#fff', 13, 900, 'center');
    const c = CROPS[id];
    text(ctx, `${c.cost}c · ${c.days}d${c.regrow ? '+' : ''}`, px + 29, py + 86, inSeason ? COLORS.ink : COLORS.muted, 11, 800, 'center');
    boxes.push({ kind: 'seed', id, x: px, y: py, w: 58, h: 88 });
  });
  // the basket: today's harvest, shipped tonight
  panel(ctx, x, 460, 276, 92);
  text(ctx, 'BASKET (ships tonight)', x + 14, 482, COLORS.muted, 12, 800);
  text(ctx, `+${farm.basketValue}c`, x + 262, 482, COLORS.ink, 14, 900, 'right');
  let shown = 0;
  for (const id of CROP_ORDER) {
    if (!farm.basket[id]) continue;
    const bx = x + 34 + shown * 58;
    drawProduceIcon(ctx, id, bx, 538, 0.42);
    text(ctx, `x${farm.basket[id]}`, bx + 14, 546, COLORS.ink, 14, 900);
    shown += 1;
    if (shown >= 4) break;
  }
  if (!shown) text(ctx, 'Harvest ripe crops with any tool', x + 138, 525, COLORS.muted, 12, 700, 'center');
}

export function drawToolbar(ctx, farm, time, boxes) {
  const x = PANEL_X;
  panel(ctx, x, 560, 276, 82);
  TOOLS.forEach((tool, i) => {
    const tx = x + 10 + i * 66;
    const on = farm.gardener.tool === tool.id;
    ctx.fillStyle = on ? '#fff3b0' : COLORS.cream;
    ctx.strokeStyle = on ? COLORS.ink : 'rgba(45,36,24,0.35)';
    ctx.lineWidth = on ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(tx, 568, 60, 66, 8);
    ctx.fill();
    ctx.stroke();
    drawToolInHand(ctx, tool.id, tx + 16, 600, time, farm.can / CAN_CAPACITY);
    text(ctx, tool.key, tx + 6, 582, COLORS.muted, 12, 900);
    text(ctx, tool.name.split(' ').pop(), tx + 30, 628, COLORS.ink, 11, 800, 'center');
    boxes.push({ kind: 'tool', id: tool.id, x: tx, y: 568, w: 60, h: 66 });
  });
  // Sleep button
  ctx.fillStyle = '#3d5a8a';
  ctx.beginPath();
  ctx.roundRect(x, 652, 276, 56, 12);
  ctx.fill();
  text(ctx, 'SLEEP  ·  end the day', x + 138, 680, '#fff', 18, 900, 'center');
  text(ctx, 'Enter', x + 138, 699, 'rgba(255,255,255,0.7)', 12, 700, 'center');
  boxes.push({ kind: 'sleep', x, y: 652, w: 276, h: 56 });
}

/** The card over a hovered bed: what grows there, how far along, water and soil. */
export function drawBedTooltip(ctx, plot, mx, my, farm) {
  const lines = [];
  if (!plot.tilled) lines.push(['Untilled bed', COLORS.ink], ['Use the hoe (1)', COLORS.muted]);
  else if (!plot.crop) lines.push(['Tilled, empty', COLORS.ink], ['Pick a seed and sow (3)', COLORS.muted]);
  else {
    const c = CROPS[plot.crop];
    lines.push([c.name, COLORS.ink]);
    if (plot.withered) lines.push(['Withered: hoe to clear', COLORS.danger]);
    else if (isRipe(plot)) lines.push(['Ripe! Click to harvest', '#2f8a2f']);
    else lines.push([`Day ${plot.growth}/${c.days}, ripe in ${c.days - plot.growth}`, COLORS.ink]);
    if (!plot.withered && plot.moisture < Math.max(1, c.thirst)) lines.push([c.thirst > 1 ? 'Thirsty: needs a soak' : 'Dry: water today', COLORS.danger]);
  }
  if (plot.tilled) lines.push([`Water ${plot.moisture}/3   Soil ${plot.fertility}/3`, COLORS.muted]);
  const w = 210;
  const h = 18 + lines.length * 20;
  const x = Math.min(mx + 18, PANEL_X - w - 8);
  const y = Math.max(90, Math.min(my + 18, VIEW.height - h - 8));
  panel(ctx, x, y, w, h, COLORS.cream);
  lines.forEach(([str, color], i) => text(ctx, str, x + 12, y + 24 + i * 20, color, i === 0 ? 16 : 13, i === 0 ? 900 : 700));
}

export function drawToast(ctx, toast) {
  if (!toast) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, toast.t * 2);
  const color = toast.tone === 'bad' ? COLORS.danger : toast.tone === 'good' ? '#2f8a2f' : COLORS.ink;
  ctx.font = font(800, 18);
  const w = ctx.measureText(toast.text).width + 36;
  panel(ctx, (PANEL_X - w) / 2, 92, w, 36, COLORS.cream);
  text(ctx, toast.text, PANEL_X / 2, 116, color, 18, 800, 'center');
  ctx.restore();
}
