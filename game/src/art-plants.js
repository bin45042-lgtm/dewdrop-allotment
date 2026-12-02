// Every crop drawn in code at its five stages (seed, sprout, leafy, flowering, ripe) and withered,
// each with its own silhouette so a bed reads at a glance: radish bulbs, pea pods on a cane, tall
// corn, red peppers, a pale moon melon on its vine, a velvet pumpkin and frilled frost kale.

import { CROPS } from './config.js';

const TAU = Math.PI * 2;

function leaf(ctx, x, y, len, width, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(width, -len * 0.5, 0, -len);
  ctx.quadraticCurveTo(-width, -len * 0.5, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,60,20,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -len * 0.85);
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x, y, h, color, w = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
}

function blob(ctx, x, y, rx, ry, fill, stroke = 'rgba(45,36,24,0.55)') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function sprout(ctx, x, y, color, sway) {
  stem(ctx, x, y, 10, color, 2.5);
  leaf(ctx, x, y - 8, 12, 6, -0.9 + sway, color);
  leaf(ctx, x, y - 8, 12, 6, 0.9 + sway, color);
}

function leafy(ctx, x, y, color, sway, size = 1) {
  for (let i = 0; i < 6; i += 1) {
    const a = -1.2 + (i / 5) * 2.4 + sway;
    leaf(ctx, x, y, 22 * size, 9 * size, a, color);
  }
}

function flowers(ctx, x, y, count, color, spread) {
  for (let i = 0; i < count; i += 1) {
    const fx = x + Math.cos(i * 2.4) * spread;
    const fy = y + Math.sin(i * 2.4) * spread * 0.6;
    ctx.fillStyle = color;
    for (let p = 0; p < 5; p += 1) {
      ctx.beginPath();
      ctx.arc(fx + Math.cos((p / 5) * TAU) * 3, fy + Math.sin((p / 5) * TAU) * 3, 2.6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(fx, fy, 1.8, 0, TAU);
    ctx.fill();
  }
}

const RIPE = {
  radish(ctx, x, y, c, s) {
    leafy(ctx, x, y - 8, c.leaf, s, 0.9);
    blob(ctx, x, y - 2, 13, 11, c.color);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(x - 4, y - 5, 4, 3, -0.4, 0, TAU);
    ctx.fill();
  },
  pea(ctx, x, y, c, s) {
    stem(ctx, x - 14, y + 4, 54, '#a07a4a', 3);
    stem(ctx, x + 14, y + 4, 54, '#a07a4a', 3);
    leafy(ctx, x, y - 10, c.leaf, s, 1.1);
    for (let i = 0; i < 5; i += 1) {
      ctx.save();
      ctx.translate(x - 14 + i * 7, y - 34 + (i % 2) * 14);
      ctx.rotate(0.3 - i * 0.15);
      blob(ctx, 0, 0, 4, 11, c.color);
      ctx.restore();
    }
  },
  corn(ctx, x, y, c, s) {
    stem(ctx, x, y, 70, c.leaf, 6);
    for (let i = 0; i < 4; i += 1) leaf(ctx, x, y - 14 - i * 14, 30, 7, (i % 2 ? 1 : -1) * (1 + s * 0.3), c.leaf);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(x + side * 9, y - 40);
      ctx.rotate(side * 0.35);
      blob(ctx, 0, 0, 7, 16, c.color);
      leaf(ctx, 0, 14, 22, 6, side * 0.25, '#9fd36a');
      ctx.restore();
    }
    ctx.fillStyle = '#f0d58a';
    ctx.fillRect(x - 2, y - 78, 4, 10);
  },
  pepper(ctx, x, y, c, s) {
    stem(ctx, x, y, 40, c.leaf, 4);
    leafy(ctx, x, y - 22, c.leaf, s, 1);
    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.translate(x + (i - 1.5) * 12, y - 18 - (i % 2) * 12);
      ctx.rotate((i - 1.5) * 0.2);
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.quadraticCurveTo(-6, 14, 0, 20);
      ctx.quadraticCurveTo(6, 14, 5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(45,36,24,0.5)';
      ctx.stroke();
      ctx.fillStyle = '#3f8a2e';
      ctx.fillRect(-2, -4, 4, 5);
      ctx.restore();
    }
  },
  melon(ctx, x, y, c, s) {
    ctx.strokeStyle = c.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 40, y + 6);
    ctx.bezierCurveTo(x - 20, y - 20, x + 10, y + 20, x + 40, y - 8);
    ctx.stroke();
    for (let i = 0; i < 5; i += 1) leaf(ctx, x - 36 + i * 18, y + 2 - (i % 2) * 8, 18, 10, (i % 2 ? 0.7 : -0.7) + s, c.leaf);
    blob(ctx, x + 4, y - 6, 26, 20, c.color);
    ctx.strokeStyle = 'rgba(80,130,170,0.6)';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + 4, y - 6, Math.abs(i) * 6 + 1, 20, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 16, 7, 4, -0.5, 0, TAU);
    ctx.fill();
  },
  pumpkin(ctx, x, y, c, s) {
    for (let i = 0; i < 4; i += 1) leaf(ctx, x - 30 + i * 20, y - 4, 22, 12, (i - 1.5) * 0.5 + s, c.leaf);
    for (let i = -1; i <= 1; i += 1) blob(ctx, x + i * 11, y - 8, 15, 20, c.color, 'rgba(120,50,10,0.5)');
    ctx.fillStyle = '#6b8a3a';
    ctx.fillRect(x - 3, y - 34, 6, 9);
  },
  kale(ctx, x, y, c, s) {
    for (let i = 0; i < 9; i += 1) {
      const a = -1.4 + (i / 8) * 2.8 + s * 0.5;
      leaf(ctx, x, y, 34, 15, a, i % 2 ? c.color : c.leaf);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(x + Math.cos(i) * 14, y - 18 + Math.sin(i * 2) * 8, 2, 0, TAU);
      ctx.fill();
    }
  },
};

const FLOWER = { radish: '#ffffff', pea: '#f7c6ff', corn: '#f0d58a', pepper: '#ffffff', melon: '#ffe14a', pumpkin: '#ffd23f', kale: '#fff6a0' };

/** Draws the crop in a bed whose plant base sits at (x, y). */
export function drawCrop(ctx, plot, stage, x, y, time) {
  const c = CROPS[plot.crop];
  const sway = Math.sin(time * 1.6 + plot.col * 1.3 + plot.row) * 0.08;
  if (plot.withered) {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 8, y);
      ctx.quadraticCurveTo(x + i * 10, y - 24, x + i * 22, y - 10);
      ctx.stroke();
    }
    blob(ctx, x, y + 2, 14, 5, '#7a5a32');
    return;
  }
  if (stage === 0) {
    blob(ctx, x, y, 12, 6, '#6b4626');
    ctx.fillStyle = '#e8c88a';
    ctx.beginPath();
    ctx.arc(x - 3, y - 1, 2, 0, TAU);
    ctx.arc(x + 4, y + 1, 2, 0, TAU);
    ctx.fill();
  } else if (stage === 1) {
    sprout(ctx, x, y, c.leaf, sway);
  } else if (stage === 2) {
    leafy(ctx, x, y, c.leaf, sway, plot.crop === 'corn' ? 1.3 : 1);
  } else if (stage === 3) {
    if (plot.crop === 'corn') {
      stem(ctx, x, y, 50, c.leaf, 5);
      for (let i = 0; i < 3; i += 1) leaf(ctx, x, y - 10 - i * 14, 26, 7, (i % 2 ? 1 : -1) * (1 + sway), c.leaf);
    } else {
      leafy(ctx, x, y, c.leaf, sway, 1.2);
    }
    flowers(ctx, x, y - 22, 4, FLOWER[plot.crop], 12);
  } else {
    RIPE[plot.crop](ctx, x, y, c, sway);
  }
}

/** A seed packet icon for the inventory: the crop's colour and its ripe silhouette in miniature. */
export function drawSeedPacket(ctx, id, x, y, w, h, time) {
  const c = CROPS[id];
  ctx.fillStyle = '#f5e6c4';
  ctx.strokeStyle = '#5a4128';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 4, y + 4, w - 8, 8);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 2, y + 12, w - 4, h - 14);
  ctx.clip();
  ctx.translate(x + w / 2, y + h - 6);
  ctx.scale(0.42, 0.42);
  RIPE[id](ctx, 0, 0, c, Math.sin(time) * 0.05);
  ctx.restore();
}

export function drawProduceIcon(ctx, id, x, y, scale = 0.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  RIPE[id](ctx, 0, 0, CROPS[id], 0);
  ctx.restore();
}
