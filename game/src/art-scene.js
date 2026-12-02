// The allotment scene: lawn and paths, the beds (soil darkens with moisture, pips show fertility),
// the well and the shipping crate, the gardener holding the tool in use, the weather and the light
// of the hour. The beds are drawn largest and brightest: they are the hero of every screen.

import { COLORS, CRATE, GRID, PANEL_X, VIEW, WELL } from './config.js';
import { isRipe, stageOf } from './garden.js';
import { drawCrop } from './art-plants.js';

const TAU = Math.PI * 2;
export const tileX = (col) => GRID.x + col * (GRID.cell + GRID.gap);
export const tileY = (row) => GRID.y + row * (GRID.cell + GRID.gap);

/** The tile under a playfield point, or null. */
export function tileFromPoint(x, y) {
  const step = GRID.cell + GRID.gap;
  const col = Math.floor((x - GRID.x) / step);
  const row = Math.floor((y - GRID.y) / step);
  if (x - tileX(col) > GRID.cell || y - tileY(row) > GRID.cell) return null;
  return { col, row };
}

export function drawLawn(ctx, time) {
  ctx.fillStyle = COLORS.grass0;
  ctx.fillRect(0, 0, PANEL_X, VIEW.height);
  for (let i = 0; i < 260; i += 1) {
    const x = (i * 97) % PANEL_X;
    const y = (i * 53) % VIEW.height;
    ctx.fillStyle = i % 3 ? COLORS.grass1 : '#8fd27a';
    ctx.fillRect(x, y, 3, 7);
  }
  // little wildflowers along the edges
  for (let i = 0; i < 26; i += 1) {
    const x = 20 + ((i * 151) % (PANEL_X - 40));
    const y = i % 2 ? 92 : VIEW.height - 14;
    ctx.fillStyle = ['#ffffff', '#ffd23f', '#f7a6d8'][i % 3];
    ctx.beginPath();
    ctx.arc(x, y + Math.sin(time + i) * 1.5, 3.5, 0, TAU);
    ctx.fill();
  }
  // the path: the row below the beds and the walk to the well and the crate
  ctx.fillStyle = COLORS.path;
  ctx.fillRect(tileX(-1) - 4, tileY(4) - 4, tileX(7) - tileX(-1), GRID.cell + 8);
  ctx.fillRect(tileX(-1) - 4, tileY(1) - 4, GRID.cell + 8, tileY(4) - tileY(1) + 8);
  ctx.fillRect(tileX(6) - 4, tileY(3) - 4, GRID.cell + 8, tileY(4) - tileY(3) + 8);
  ctx.fillStyle = COLORS.pathEdge;
  for (let i = 0; i < 40; i += 1) {
    ctx.beginPath();
    ctx.arc(tileX(-1) + ((i * 37) % (tileX(7) - tileX(-1))), tileY(4) + 10 + ((i * 29) % 90), 2.5, 0, TAU);
    ctx.fill();
  }
}

/** Garden furniture: a picket fence along the bottom and a scarecrow keeping watch by the well. */
export function drawFurniture(ctx, time) {
  ctx.fillStyle = '#f4ecd8';
  ctx.strokeStyle = '#b9a57e';
  ctx.lineWidth = 1.5;
  for (let x = 8; x < PANEL_X - 20; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 716);
    ctx.lineTo(x, 702);
    ctx.lineTo(x + 6, 696);
    ctx.lineTo(x + 12, 702);
    ctx.lineTo(x + 12, 716);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillRect(0, 706, PANEL_X - 14, 4);
  const x = tileX(-1) + GRID.cell / 2;
  const y = tileY(0) + GRID.cell / 2 + 10;
  const sway = Math.sin(time * 1.2) * 0.05;
  ctx.save();
  ctx.translate(x, y + 40);
  ctx.rotate(sway);
  ctx.strokeStyle = '#8a5a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -80);
  ctx.moveTo(-30, -56);
  ctx.lineTo(30, -56);
  ctx.stroke();
  ctx.fillStyle = '#d9534f';
  ctx.beginPath();
  ctx.moveTo(-18, -60);
  ctx.lineTo(18, -60);
  ctx.lineTo(14, -24);
  ctx.lineTo(-14, -24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f1d58a';
  ctx.beginPath();
  ctx.arc(0, -72, 12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#7a5530';
  ctx.beginPath();
  ctx.ellipse(0, -82, 20, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(-9, -94, 18, 12);
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(-6, -75, 3, 3);
  ctx.fillRect(3, -75, 3, 3);
  ctx.restore();
}

export function drawBed(ctx, plot, time, hovered) {
  const x = tileX(plot.col);
  const y = tileY(plot.row);
  const s = GRID.cell;
  // timber edging
  ctx.fillStyle = COLORS.bedEdge;
  ctx.beginPath();
  ctx.roundRect(x - 3, y - 3, s + 6, s + 6, 10);
  ctx.fill();
  if (!plot.tilled) {
    ctx.fillStyle = COLORS.untilled;
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(60,120,40,0.35)';
    for (let i = 0; i < 9; i += 1) ctx.fillRect(x + 12 + ((i * 31) % (s - 24)), y + 12 + ((i * 47) % (s - 24)), 3, 8);
  } else {
    ctx.fillStyle = [COLORS.soilDry, COLORS.soilDamp, COLORS.soilWet, COLORS.soilWet][plot.moisture];
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, 8);
    ctx.fill();
    // furrows
    ctx.strokeStyle = 'rgba(45,30,15,0.28)';
    ctx.lineWidth = 3;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 10, y + (i * s) / 4);
      ctx.lineTo(x + s - 10, y + (i * s) / 4);
      ctx.stroke();
    }
    if (plot.moisture >= 3) {
      ctx.fillStyle = 'rgba(120,190,255,0.25)';
      ctx.beginPath();
      ctx.roundRect(x, y, s, s, 8);
      ctx.fill();
    }
    // fertility pips (top-left) and moisture drops (top-right)
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < plot.fertility ? '#8ee06a' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(x + 12 + i * 11, y + 12, 4, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 3; i += 1) drawDrop(ctx, x + s - 12 - i * 11, y + 12, 4, i < plot.moisture ? COLORS.water : 'rgba(255,255,255,0.18)');
  }
  if (plot.crop) {
    drawCrop(ctx, plot, stageOf(plot), x + s / 2, y + s - 22, time);
    if (isRipe(plot)) {
      const k = 0.5 + 0.5 * Math.sin(time * 4 + plot.col);
      ctx.fillStyle = `rgba(255,243,107,${0.5 + 0.5 * k})`;
      star(ctx, x + s - 16, y + s - 16, 7 + k * 2);
    }
    if (plot.dry > 0 && !plot.withered) {
      ctx.fillStyle = COLORS.danger;
      ctx.font = '900 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x + s / 2, y + 22);
    }
  }
  if (hovered) {
    ctx.strokeStyle = COLORS.highlight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 4, s + 8, s + 8, 12);
    ctx.stroke();
  }
}

export function drawDrop(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.6);
  ctx.quadraticCurveTo(x + r * 1.2, y, x, y + r);
  ctx.quadraticCurveTo(x - r * 1.2, y, x, y - r * 1.6);
  ctx.fill();
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * TAU - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawWell(ctx, time) {
  const x = tileX(WELL.col) + GRID.cell / 2;
  const y = tileY(WELL.row) + GRID.cell / 2;
  ctx.fillStyle = '#9aa3ad';
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 38, 22, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2b6fa8';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 28, 14, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(x - 10 + Math.sin(time * 2) * 6, y + 12, 12, 2);
  ctx.strokeStyle = '#7a5530';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 14);
  ctx.lineTo(x - 34, y - 34);
  ctx.lineTo(x + 34, y - 34);
  ctx.lineTo(x + 34, y + 14);
  ctx.stroke();
  ctx.fillStyle = '#c0462f';
  ctx.beginPath();
  ctx.moveTo(x - 46, y - 32);
  ctx.lineTo(x, y - 58);
  ctx.lineTo(x + 46, y - 32);
  ctx.fill();
  label(ctx, 'WELL', x, y + 52);
}

export function drawCrate(ctx, basketValue) {
  const x = tileX(CRATE.col) + GRID.cell / 2;
  const y = tileY(CRATE.row) + GRID.cell / 2;
  ctx.fillStyle = '#b07a3c';
  ctx.fillRect(x - 36, y - 20, 72, 46);
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 36, y - 20, 72, 46);
  for (let i = 1; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 20 + i * 15);
    ctx.lineTo(x + 36, y - 20 + i * 15);
    ctx.stroke();
  }
  if (basketValue > 0) {
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath();
    ctx.arc(x - 14, y - 22, 10, 0, TAU);
    ctx.arc(x + 6, y - 24, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ff5d7a';
    ctx.beginPath();
    ctx.arc(x + 20, y - 21, 8, 0, TAU);
    ctx.fill();
  }
  label(ctx, 'SHIPPING CRATE', x, y + 44);
}

function label(ctx, text, x, y) {
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(45,36,24,0.75)';
  ctx.fillText(text, x, y);
}

/** The gardener: straw hat, green dungarees, and the tool in use held out in the right hand. */
export function drawGardener(ctx, gardener, time, canFill) {
  const x = tileX(gardener.col) + GRID.cell / 2;
  const y = tileY(gardener.row) + GRID.cell / 2 + 16 - Math.sin(gardener.hop * Math.PI) * 10;
  const flip = gardener.facing === 'left' ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 20, 7, 0, 0, TAU);
  ctx.fill();
  ctx.scale(flip, 1);
  // legs and body
  ctx.fillStyle = '#4b6b3a';
  ctx.fillRect(-9, 8, 7, 16);
  ctx.fillRect(2, 8, 7, 16);
  ctx.fillStyle = '#5f9a4a';
  ctx.beginPath();
  ctx.roundRect(-13, -14, 26, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(-13, -14, 26, 8);
  // head and hat
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -24, 11, 0, TAU);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.arc(4, -25, 1.8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e9c45a';
  ctx.beginPath();
  ctx.ellipse(0, -31, 20, 6, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -36, 10, 7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#c0462f';
  ctx.fillRect(-10, -36, 20, 3);
  // arm and tool
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.lineTo(20, 0);
  ctx.stroke();
  drawToolInHand(ctx, gardener.tool, 22, 0, time, canFill);
  ctx.restore();
}

/** The tool icons, used in the gardener's hand and on the toolbar. */
export function drawToolInHand(ctx, tool, x, y, time, canFill = 1) {
  ctx.save();
  ctx.translate(x, y);
  if (tool === 'can') {
    ctx.fillStyle = '#3aa3a0';
    ctx.strokeStyle = '#1f5f5d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(0, -8, 22, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -4);
    ctx.lineTo(34, -14);
    ctx.lineTo(36, -10);
    ctx.lineTo(22, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#1f5f5d';
    ctx.beginPath();
    ctx.arc(10, -10, 7, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = COLORS.water;
    ctx.fillRect(3, 8 - 14 * canFill, 4, 14 * canFill);
  } else if (tool === 'hoe') {
    ctx.strokeStyle = '#8a5a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-2, 10);
    ctx.lineTo(18, -24);
    ctx.stroke();
    ctx.fillStyle = '#9aa3ad';
    ctx.fillRect(14, -30, 14, 7);
  } else if (tool === 'seeds') {
    ctx.fillStyle = '#d9b77a';
    ctx.strokeStyle = '#7a5530';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -6);
    ctx.quadraticCurveTo(-2, 14, 12, 14);
    ctx.quadraticCurveTo(26, 14, 22, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5a3a1a';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(8 + i * 4, -10 - (i % 2) * 3, 3, 3);
  } else {
    ctx.strokeStyle = '#a0723a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(12, -2, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#c99a5a';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(24, -2);
    ctx.lineTo(20, 14);
    ctx.lineTo(4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a5530';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/** Rain streaks, heat shimmer, and the light sliding from morning to dusk. */
export function drawAtmosphere(ctx, weather, minutes, time) {
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 120; i += 1) {
      const x = (i * 83 + time * 260) % PANEL_X;
      const y = (i * 47 + time * 620) % VIEW.height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 16);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(60,80,120,0.12)';
    ctx.fillRect(0, 0, PANEL_X, VIEW.height);
  } else if (weather === 'heat') {
    ctx.fillStyle = 'rgba(255,170,60,0.08)';
    ctx.fillRect(0, 0, PANEL_X, VIEW.height);
  }
  const hour = minutes / 60;
  if (hour > 17) {
    const k = Math.min(1, (hour - 17) / 5);
    ctx.fillStyle = `rgba(255,120,60,${0.18 * Math.min(1, k * 2)})`;
    ctx.fillRect(0, 0, PANEL_X, VIEW.height);
    ctx.fillStyle = `rgba(30,30,90,${0.35 * k})`;
    ctx.fillRect(0, 0, PANEL_X, VIEW.height);
  }
}
