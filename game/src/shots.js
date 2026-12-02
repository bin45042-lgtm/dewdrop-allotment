// Screenshot scenes behind ?shot=<name>&seed=<n>: each plays real days with the autoplayer and stops
// at a moment worth showing; the same seed always gives the same frame.

import { gardenerDay, playDays } from './autoplayer.js';
import { createFarm, selectTool } from './farm.js';
import { GRID } from './config.js';
import { isRipe, stageOf } from './garden.js';
import { tileX, tileY } from './art-scene.js';

/** The first day from `days` that dawns sunny with the most ripe beds and the most mixed growth. */
function bestDay(seed, days) {
  let best = days[0];
  let bestScore = -1;
  for (const day of days) {
    const farm = createFarm(seed);
    playDays(farm, day, 24);
    const plots = farm.garden.plots;
    const stages = new Set(plots.filter((p) => p.crop && !p.withered).map(stageOf));
    const ripe = plots.filter(isRipe).length;
    const score = (farm.garden.weather === 'rain' ? 0 : 100) + stages.size * 10 + Math.min(ripe, 8);
    if (score > bestScore) {
      bestScore = score;
      best = day;
    }
  }
  return best;
}

/** Plays into day `day` and stops after `actions` of the morning's work, with the given tool in hand. */
function midDay(seed, day, actions, tool, hover) {
  const farm = createFarm(seed);
  playDays(farm, Array.isArray(day) ? bestDay(seed, day) : day, 24);
  farm.summary = null;
  let n = 0;
  for (const _ of gardenerDay(farm, 24)) if (++n >= actions) break;
  if (tool) selectTool(farm, tool);
  const mouse = hover ? { x: tileX(hover[0]) + GRID.cell * 0.7, y: tileY(hover[1]) + GRID.cell * 0.4 } : null;
  return { farm, mouse };
}

export function buildShotScene(name, seed) {
  if (name === 'summer') return { screen: 'play', ...midDay(seed, [14, 15, 16, 17, 18, 19], 1, 'can', [3, 1]) };
  if (name === 'spring') return { screen: 'play', ...midDay(seed, [4, 5, 6, 7], 3, 'seeds', [1, 2]) };
  if (name === 'autumn') return { screen: 'play', ...midDay(seed, [29, 30], 1, 'basket', [4, 0]) };
  if (name === 'nextday') {
    // the cover's garden one morning later: the same beds, grown a day
    const farm = createFarm(seed);
    playDays(farm, bestDay(seed, [14, 15, 16, 17, 18, 19]) + 1, 24);
    farm.summary = null;
    let n = 0;
    for (const _ of gardenerDay(farm, 24)) if (++n >= 2) break;
    selectTool(farm, 'seeds');
    return { screen: 'play', farm, mouse: { x: tileX(1) + GRID.cell * 0.7, y: tileY(2) + GRID.cell * 0.4 } };
  }
  if (name === 'night') {
    // the end of a full autumn day: basket shipped, the night card over the garden
    const farm = createFarm(seed);
    playDays(farm, 27, 24);
    playDays(farm, 28, 24);
    return { screen: 'night', farm, mouse: null };
  }
  if (name === 'fair') {
    const farm = createFarm(seed);
    playDays(farm, 99, 24);
    return { screen: 'fair', farm, mouse: null };
  }
  return { screen: 'title', farm: null, mouse: null };
}
