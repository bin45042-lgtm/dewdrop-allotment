// The whole run: the garden plus the gardener, the clock, coins, seeds and the day's basket.
// Every player action goes through useTool / step / buySeed / endDay here, so the screen code only
// reads state, and the screenshot autoplayer drives exactly the same rules a player does.

import { ACTION_MINUTES, CAN_CAPACITY, CRATE, CROPS, CROP_ORDER, DAY_END, DAY_START, GRID, START_COINS, START_SEEDS, WELL } from './config.js';
import { createGarden, harvest, isRipe, passNight, plotAt, seasonOf, sow, till, water, yearOver } from './garden.js';

export function createFarm(seed) {
  return {
    garden: createGarden(seed),
    gardener: { col: 2, row: 4, facing: 'up', tool: 'hoe', seed: 'radish', hop: 0 },
    can: CAN_CAPACITY,
    minutes: DAY_START,
    coins: START_COINS,
    seeds: Object.fromEntries(CROP_ORDER.map((id) => [id, START_SEEDS[id] ?? 0])),
    basket: Object.fromEntries(CROP_ORDER.map((id) => [id, 0])),
    basketValue: 0,
    harvestBy: Object.fromEntries(CROP_ORDER.map((id) => [id, 0])),
    earned: 0,
    harvested: 0,
    toast: null,
    events: [],
    summary: null,
    over: false,
  };
}

/** The bed, the well or the crate at a tile (row 4 is the path below the beds). */
export function tileAt(farm, col, row) {
  if (col === WELL.col && row === WELL.row) return { kind: 'well' };
  if (col === CRATE.col && row === CRATE.row) return { kind: 'crate' };
  const plot = plotAt(farm.garden, col, row);
  return plot ? { kind: 'plot', plot } : null;
}

const inBounds = (col, row) => col >= -1 && col <= GRID.cols && row >= 0 && row <= GRID.rows;

function say(farm, text, tone = 'info') {
  farm.toast = { text, tone, t: 2.2 };
}

function spend(farm, minutes) {
  farm.minutes = Math.min(DAY_END, farm.minutes + minutes);
}

export function step(farm, dc, dr) {
  const g = farm.gardener;
  g.facing = dc < 0 ? 'left' : dc > 0 ? 'right' : dr < 0 ? 'up' : 'down';
  if (inBounds(g.col + dc, g.row + dr)) {
    g.col += dc;
    g.row += dr;
    g.hop = 1;
  }
}

/** Moves the gardener straight onto a tile (a mouse click); returns false when it is off the allotment. */
export function goTo(farm, col, row) {
  if (!inBounds(col, row)) return false;
  const g = farm.gardener;
  if (col !== g.col || row !== g.row) {
    g.facing = col < g.col ? 'left' : col > g.col ? 'right' : row < g.row ? 'up' : 'down';
    g.col = col;
    g.row = row;
    g.hop = 1;
  }
  return true;
}

export function selectTool(farm, tool) {
  farm.gardener.tool = tool;
}

export function selectSeed(farm, id) {
  farm.gardener.seed = id;
  farm.gardener.tool = 'seeds';
}

export function buySeed(farm, id) {
  const crop = CROPS[id];
  if (farm.coins < crop.cost) {
    say(farm, `Not enough coins for ${crop.name} seeds`, 'bad');
    return false;
  }
  farm.coins -= crop.cost;
  farm.seeds[id] += 1;
  farm.events.push('coin');
  return true;
}

/** Uses the tool in hand on the gardener's tile; the well refills the can and the crate ships. */
export function useTool(farm) {
  if (farm.over || farm.minutes >= DAY_END) return;
  const g = farm.gardener;
  const tile = tileAt(farm, g.col, g.row);
  if (!tile) return;
  if (tile.kind === 'well') {
    farm.can = CAN_CAPACITY;
    spend(farm, ACTION_MINUTES.refill);
    farm.events.push('splash');
    say(farm, 'Watering can filled');
    return;
  }
  if (tile.kind === 'crate') {
    say(farm, farm.basketValue ? `${farm.basketValue} coins of produce ships tonight` : 'The crate ships your basket at night');
    return;
  }
  const plot = tile.plot;
  if (isRipe(plot) && g.tool !== 'can') return pick(farm, plot);
  if (g.tool === 'hoe') {
    const done = till(plot);
    if (!done) return say(farm, plot.crop ? 'Something is growing here' : 'Already tilled', 'bad');
    spend(farm, done === 'cleared' ? ACTION_MINUTES.clear : ACTION_MINUTES.till);
    farm.events.push('hoe');
  } else if (g.tool === 'can') {
    if (farm.can <= 0) return say(farm, 'The can is empty: refill it at the well', 'bad');
    if (!water(plot)) return say(farm, 'Till the bed before watering', 'bad');
    farm.can -= 1;
    spend(farm, ACTION_MINUTES.water);
    farm.events.push('water');
  } else if (g.tool === 'seeds') {
    const id = g.seed;
    if (farm.seeds[id] <= 0) return say(farm, `No ${CROPS[id].name} seeds: buy some at the stall`, 'bad');
    const result = sow(farm.garden, plot, id);
    if (result === 'not-ready') return say(farm, plot.crop ? 'This bed is planted' : 'Till the bed first', 'bad');
    if (result === 'out-of-season') return say(farm, `${CROPS[id].name} will not grow this season`, 'bad');
    farm.seeds[id] -= 1;
    spend(farm, ACTION_MINUTES.plant);
    farm.events.push('plant');
  } else if (g.tool === 'basket') {
    say(farm, 'Nothing ripe here yet', 'bad');
  }
}

function pick(farm, plot) {
  const got = harvest(plot);
  const value = Math.round(CROPS[got.crop].price * (1 + got.quality * 0.2));
  farm.basket[got.crop] += 1;
  farm.harvestBy[got.crop] += 1;
  farm.basketValue += value;
  farm.harvested += 1;
  spend(farm, ACTION_MINUTES.harvest);
  farm.events.push('harvest');
  say(farm, `${CROPS[got.crop].name} picked: +${value} at the crate`, 'good');
}

/** Ships the basket, sleeps, and runs the night; fills farm.summary for the day card. */
export function endDay(farm) {
  if (farm.over) return;
  const shipped = farm.basketValue;
  const season = seasonOf(farm.garden.day);
  farm.coins += shipped;
  farm.earned += shipped;
  const report = passNight(farm.garden);
  farm.summary = { day: farm.garden.day - 1, shipped, basket: { ...farm.basket }, report, season };
  for (const id of CROP_ORDER) farm.basket[id] = 0;
  farm.basketValue = 0;
  farm.minutes = DAY_START;
  farm.can = Math.max(farm.can, 0);
  farm.gardener.col = 2;
  farm.gardener.row = 4;
  if (yearOver(farm.garden.day)) farm.over = true;
  farm.events.push('night');
}

/** Real time also moves the clock a little: one in-game minute every 0.4 s. */
export function tickClock(farm, dt) {
  if (farm.over) return;
  farm.minutes = Math.min(DAY_END, farm.minutes + dt * 2.5);
  if (farm.toast) {
    farm.toast.t -= dt;
    if (farm.toast.t <= 0) farm.toast = null;
  }
  farm.gardener.hop = Math.max(0, farm.gardener.hop - dt * 6);
}

export const finalScore = (farm) => farm.earned;
