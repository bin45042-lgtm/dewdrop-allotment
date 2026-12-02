// Full-screen cards: the title with how to play, the night card between days, and the Harvest
// Fair at the end of the year with the final score and its ribbon.

import { COLORS, CROPS, CROP_ORDER, FAIR_RIBBONS, SEASONS, VIEW } from './config.js';
import { drawProduceIcon } from './art-plants.js';
import { drawGardener } from './art-scene.js';
import { panel, text } from './hud.js';

export function drawTitle(ctx, time, best) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#bfe6ff');
  sky.addColorStop(0.55, '#e9f7d8');
  sky.addColorStop(1, '#7cc46a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // rolling hills and a row of crops
  ctx.fillStyle = '#8fd16a';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= VIEW.width; x += 40) ctx.lineTo(x, 450 + Math.sin(x / 140) * 26);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.fill();
  ctx.fillStyle = '#8a5d38';
  ctx.fillRect(0, 560, VIEW.width, 90);
  CROP_ORDER.forEach((id, i) => drawProduceIcon(ctx, id, 110 + i * 175, 610 + Math.sin(time * 2 + i) * 2, 0.9));
  drawGardener(ctx, { col: 3.6, row: 3.25, facing: 'right', tool: 'can', hop: Math.abs(Math.sin(time * 2)) * 0.3 }, time, 0.8);
  // logo
  ctx.save();
  ctx.translate(VIEW.width / 2, 150);
  ctx.rotate(-0.02);
  text(ctx, 'Dewdrop', 0, 0, '#2f6b3a', 96, 900, 'center');
  text(ctx, 'Allotment', 0, 92, '#c0462f', 88, 900, 'center');
  ctx.restore();
  text(ctx, 'Three seasons. Twenty-four beds. One Harvest Fair.', VIEW.width / 2, 290, COLORS.ink, 24, 800, 'center');
  panel(ctx, VIEW.width / 2 - 330, 316, 660, 124, COLORS.cream);
  const tips = [
    'Move: arrows / WASD, or click a bed     Use tool: Space or click',
    'Tools: 1 hoe  2 watering can  3 seeds  4 basket     B: buy seeds',
    'Water carries overnight; two dry nights wither a crop. Rest a bed to restore its soil.',
    'Enter: sleep and ship the basket. Earn the most by the Harvest Fair on day 30.',
  ];
  tips.forEach((t, i) => text(ctx, t, VIEW.width / 2, 344 + i * 26, COLORS.ink, 16, 700, 'center'));
  const k = 0.6 + 0.4 * Math.abs(Math.sin(time * 3));
  ctx.save();
  ctx.globalAlpha = k;
  text(ctx, 'Press Enter or click to start the spring', VIEW.width / 2, 520, '#2f6b3a', 30, 900, 'center');
  ctx.restore();
  if (best) text(ctx, `Best fair score: ${best}`, 24, 36, COLORS.ink, 18, 800);
}

/** The night card: what shipped, what grew, the weather that's coming. */
export function drawNightCard(ctx, summary, farm, time) {
  ctx.fillStyle = 'rgba(20,24,60,0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 60; i += 1) {
    ctx.fillStyle = `rgba(255,255,230,${0.3 + 0.7 * Math.abs(Math.sin(time + i))})`;
    ctx.fillRect((i * 211) % VIEW.width, (i * 97) % 300, 2, 2);
  }
  panel(ctx, VIEW.width / 2 - 300, 150, 600, 380, COLORS.cream);
  text(ctx, `Night falls on day ${summary.day}`, VIEW.width / 2, 200, COLORS.ink, 32, 900, 'center');
  text(ctx, `Shipped: +${summary.shipped} coins`, VIEW.width / 2, 250, '#2f8a2f', 26, 900, 'center');
  let n = 0;
  for (const id of CROP_ORDER) {
    if (!summary.basket[id]) continue;
    drawProduceIcon(ctx, id, VIEW.width / 2 - 200 + n * 80, 310, 0.5);
    text(ctx, `x${summary.basket[id]}`, VIEW.width / 2 - 186 + n * 80, 318, COLORS.ink, 16, 900);
    n += 1;
  }
  const r = summary.report;
  const lines = [
    `${r.grew} beds grew overnight, ${r.ripened} ripened`,
    r.withered ? `${r.withered} crops withered` : 'No crops lost',
    r.rained ? 'Rain is watering every bed this morning' : 'No rain: the can will be busy',
  ];
  if (r.seasonChanged) lines.push(`${SEASONS[summary.season + 1].name} begins!`);
  lines.forEach((t, i) => text(ctx, t, VIEW.width / 2, 372 + i * 30, i === 1 && r.withered ? COLORS.danger : COLORS.ink, 19, 800, 'center'));
  text(ctx, 'Enter / click for the morning', VIEW.width / 2, 508, COLORS.muted, 16, 800, 'center');
}

/** The Harvest Fair: the year's earnings are the final score. */
export function drawFair(ctx, farm, best, time) {
  ctx.fillStyle = '#f6e2cf';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 16; i += 1) {
    ctx.fillStyle = ['#c0462f', '#ffcf3a', '#2f6b3a', '#3d5a8a'][i % 4];
    ctx.beginPath();
    ctx.moveTo(i * 84, 0);
    ctx.lineTo(i * 84 + 84, 0);
    ctx.lineTo(i * 84 + 42, 46 + Math.sin(time * 2 + i) * 3);
    ctx.fill();
  }
  const score = farm.earned;
  const ribbon = FAIR_RIBBONS.find((r) => score >= r.score);
  text(ctx, 'THE HARVEST FAIR', VIEW.width / 2, 120, '#c0462f', 56, 900, 'center');
  text(ctx, 'FINAL SCORE', VIEW.width / 2, 176, COLORS.muted, 20, 800, 'center');
  text(ctx, `${score} coins earned`, VIEW.width / 2, 246, COLORS.ink, 64, 900, 'center');
  // ribbon rosette
  ctx.fillStyle = ribbon.color;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + time * 0.3;
    ctx.beginPath();
    ctx.arc(VIEW.width / 2 + Math.cos(a) * 34, 340 + Math.sin(a) * 34, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.cream;
  ctx.beginPath();
  ctx.arc(VIEW.width / 2, 340, 30, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, ribbon.name, VIEW.width / 2, 420, COLORS.ink, 30, 900, 'center');
  // the prize table: every crop of the year with how many were picked
  ctx.fillStyle = '#a0723a';
  ctx.fillRect(80, 540, VIEW.width - 160, 18);
  ctx.fillStyle = '#7a5530';
  ctx.fillRect(110, 558, 14, 70);
  ctx.fillRect(VIEW.width - 124, 558, 14, 70);
  CROP_ORDER.forEach((id, i) => {
    const x = 170 + i * 157;
    drawProduceIcon(ctx, id, x, 534, 0.75);
    text(ctx, `${farm.harvestBy[id]}`, x, 590, COLORS.ink, 26, 900, 'center');
    text(ctx, CROPS[id].name, x, 612, COLORS.muted, 13, 800, 'center');
  });
  text(ctx, `${farm.harvested} crops picked  ·  ${farm.coins} coins in the purse  ·  ${score >= best ? 'a new best fair score!' : `best ${best}`}`, VIEW.width / 2, 466, '#2f6b3a', 20, 800, 'center');
  text(ctx, 'Enter / click to plant a new year', VIEW.width / 2, 680, COLORS.muted, 22, 800, 'center');
}

export const cropName = (id) => CROPS[id].name;
