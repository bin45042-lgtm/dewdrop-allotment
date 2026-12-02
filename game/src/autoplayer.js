// A steady gardener who plays by the same rules as you: each morning it picks what is ripe, clears
// what withered, tills a few more beds, buys seeds the season can still ripen, sows, and waters
// everything that is not rained on. The screenshot scenes use it to play real days forward.

import { CROPS, DAYS_PER_SEASON, DAY_END, WELL } from './config.js';
import { dayInSeason, isRipe, seasonOf } from './garden.js';
import { buySeed, endDay, goTo, selectSeed, selectTool, useTool } from './farm.js';

const PLANS = [
  ['radish', 'pea', 'radish', 'pea'],
  ['corn', 'pepper', 'melon', 'corn'],
  ['pumpkin', 'kale', 'radish', 'kale'],
];

const timeLeft = (farm) => DAY_END - farm.minutes;

/** One action at a time, so a scene can stop mid-morning; returns false once the day's work is done. */
export function* gardenerDay(farm, maxBeds = 24) {
  const garden = farm.garden;
  const s = seasonOf(garden.day);
  const left = DAYS_PER_SEASON - dayInSeason(garden.day) + 1;
  for (const plot of garden.plots) {
    if (isRipe(plot) && timeLeft(farm) > 20) {
      goTo(farm, plot.col, plot.row);
      selectTool(farm, 'basket');
      useTool(farm);
      yield 'harvest';
    }
  }
  for (const plot of garden.plots) {
    if (plot.withered && timeLeft(farm) > 30) {
      goTo(farm, plot.col, plot.row);
      selectTool(farm, 'hoe');
      useTool(farm);
      yield 'clear';
    }
  }
  const beds = garden.plots.slice(0, maxBeds);
  let tilledToday = 0;
  for (const plot of beds) {
    if (!plot.tilled && timeLeft(farm) > 200 && tilledToday++ < 5) {
      goTo(farm, plot.col, plot.row);
      selectTool(farm, 'hoe');
      useTool(farm);
      yield 'till';
    }
  }
  let k = garden.day;
  for (const plot of beds) {
    if (!plot.tilled || plot.crop || plot.fertility < 1 || timeLeft(farm) < 60) continue;
    const id = PLANS[s][k++ % 4];
    if (CROPS[id].days > left - 1) continue;
    if (farm.seeds[id] <= 0 && !buySeed(farm, id)) continue;
    goTo(farm, plot.col, plot.row);
    selectSeed(farm, id);
    useTool(farm);
    yield 'plant';
  }
  // keep a couple of packets of this season's plan in the pouch
  for (const id of new Set(PLANS[s])) while (farm.seeds[id] < 2 && farm.coins > 300 && buySeed(farm, id));
  if (garden.weather !== 'rain') {
    for (const plot of garden.plots) {
      if (!plot.crop || plot.withered || plot.moisture >= 2 || timeLeft(farm) < 10) continue;
      if (farm.can <= 0) {
        goTo(farm, WELL.col, WELL.row);
        useTool(farm);
        yield 'refill';
      }
      goTo(farm, plot.col, plot.row);
      selectTool(farm, 'can');
      useTool(farm);
      yield 'water';
    }
  }
}

/** Plays whole days until `stopDay` begins (or the year ends). */
export function playDays(farm, stopDay, maxBeds) {
  while (!farm.over && farm.garden.day < stopDay) {
    for (const _ of gardenerDay(farm, maxBeds)) { /* every action is already applied */ }
    endDay(farm);
  }
}
