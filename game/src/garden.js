// The allotment's rules: beds you till, sow, water and harvest, and what one night does to them.
// Moisture (0 dry .. 3 soaked) and fertility (0..3) carry from day to day: a crop grows one day
// overnight only when the bed holds the water it needs; two dry nights in a row wither it; every
// harvest takes a point of fertility and a bed left fallow for a night gets one back.

import { CROPS, DAYS_PER_SEASON, GRID, SEASONS } from './config.js';
import { createRng } from './rng.js';

export function createGarden(seed) {
  const rng = createRng(seed);
  const plots = [];
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      plots.push({ col, row, tilled: false, moisture: 0, fertility: 2, crop: null, growth: 0, dry: 0, withered: false, fruitAge: 0, born: 0 });
    }
  }
  const garden = { plots, day: 1, rng, weather: 'sun', forecast: 'sun' };
  garden.weather = rollWeather(garden, 1);
  garden.forecast = rollWeather(garden, 2);
  return garden;
}

export const seasonOf = (day) => Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
export const dayInSeason = (day) => ((day - 1) % DAYS_PER_SEASON) + 1;
export const yearOver = (day) => day > SEASONS.length * DAYS_PER_SEASON;

function rollWeather(garden, day) {
  const w = SEASONS[seasonOf(day)].weather;
  const r = garden.rng.next();
  return r < w.rain ? 'rain' : r < w.rain + w.heat ? 'heat' : 'sun';
}

export const plotAt = (garden, col, row) => garden.plots.find((p) => p.col === col && p.row === row) ?? null;

/** Growth stage 0..4 for drawing: seed, sprout, leafy, flowering, ripe. */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.growth >= crop.days) return 4;
  return Math.min(3, Math.floor((plot.growth / crop.days) * 4));
}

export const isRipe = (plot) => Boolean(plot.crop) && !plot.withered && plot.growth >= CROPS[plot.crop].days;

export function till(plot) {
  if (plot.crop && !plot.withered) return false;
  if (plot.withered) {
    plot.crop = null;
    plot.withered = false;
    return 'cleared';
  }
  if (plot.tilled) return false;
  plot.tilled = true;
  return 'tilled';
}

export function sow(garden, plot, cropId) {
  if (!plot.tilled || plot.crop) return 'not-ready';
  if (!CROPS[cropId].seasons.includes(seasonOf(garden.day))) return 'out-of-season';
  plot.crop = cropId;
  plot.growth = 0;
  plot.dry = 0;
  plot.born = garden.day;
  return 'sown';
}

export function water(plot) {
  if (!plot.tilled) return false;
  plot.moisture = 3;
  return true;
}

/** Picks a ripe crop; returns the crop id and the quality it was grown at (fertility 0..3). */
export function harvest(plot) {
  if (!isRipe(plot)) return null;
  const crop = CROPS[plot.crop];
  const result = { crop: plot.crop, quality: plot.fertility };
  plot.fertility = Math.max(0, plot.fertility - 1);
  if (crop.regrow) {
    plot.growth = crop.days - crop.regrow;
  } else {
    plot.crop = null;
    plot.growth = 0;
  }
  return result;
}

/** One night: growth, drying, withering, fallow recovery, the season turning; returns a report. */
export function passNight(garden) {
  const report = { grew: 0, withered: 0, ripened: 0, rained: false, seasonChanged: false };
  const today = garden.weather;
  const nextDay = garden.day + 1;
  const turning = seasonOf(nextDay) !== seasonOf(garden.day) && !yearOver(nextDay);
  for (const plot of garden.plots) {
    if (plot.crop && !plot.withered) {
      const crop = CROPS[plot.crop];
      const inSeason = crop.seasons.includes(seasonOf(garden.day));
      if (inSeason && plot.moisture >= Math.max(1, crop.thirst)) {
        const wasRipe = isRipe(plot);
        plot.growth = Math.min(crop.days, plot.growth + 1);
        plot.dry = 0;
        report.grew += 1;
        if (!wasRipe && isRipe(plot)) report.ripened += 1;
      } else if (crop.thirst > 0 && plot.moisture === 0) {
        plot.dry += 1;
        if (plot.dry >= 2) {
          plot.withered = true;
          report.withered += 1;
        }
      }
      if (turning && !crop.seasons.includes(seasonOf(nextDay))) {
        plot.withered = true;
        report.withered += 1;
      }
    } else if (plot.tilled && !plot.crop) {
      plot.fertility = Math.min(3, plot.fertility + 1);
    }
    if (plot.tilled) plot.moisture = Math.max(0, plot.moisture - (today === 'heat' ? 2 : 1));
  }
  garden.day = nextDay;
  garden.weather = garden.forecast;
  garden.forecast = rollWeather(garden, nextDay + 1);
  if (garden.weather === 'rain') {
    report.rained = true;
    for (const plot of garden.plots) if (plot.tilled) plot.moisture = 3;
  }
  report.seasonChanged = turning;
  return report;
}
