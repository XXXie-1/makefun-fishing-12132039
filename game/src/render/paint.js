
import { FONT, INK } from '../config.js';
import { clamp } from '../math.js';

export function roundedPath(ctx, x, y, w, h, radius) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, radius, fill) {
  roundedPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRound(ctx, x, y, w, h, radius, stroke, width = 1) {
  roundedPath(ctx, x, y, w, h, radius);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function shadowedRound(ctx, x, y, w, h, radius, fill, shadow = 'rgba(4, 14, 16, 0.28)', blur = 22) {
  ctx.save();
  ctx.shadowColor = shadow;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = 8;
  fillRound(ctx, x, y, w, h, radius, fill);
  ctx.restore();
}

export function drawText(ctx, value, x, y, options = {}) {
  const {
    size = 18,
    family = FONT.sans,
    weight = '400',
    colour = INK.cream,
    align = 'left',
    baseline = 'alphabetic',
    alpha = 1,
    shadow = null,
  } = options;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(value, x + 1.5, y + 2);
  }
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
  ctx.restore();
}

export function spacedText(ctx, value, x, y, options = {}) {
  const {
    size = 11,
    family = FONT.sans,
    weight = '600',
    colour = INK.cream,
    align = 'left',
    gap = 2.4,
    alpha = 1,
  } = options;
  const letters = [...value];
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = colour;
  const widths = letters.map((letter) => ctx.measureText(letter).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, letters.length - 1) * gap;
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  for (let index = 0; index < letters.length; index += 1) {
    ctx.fillText(letters[index], cursor, y);
    cursor += widths[index] + gap;
  }
  ctx.restore();
}

export function wrapText(ctx, value, x, y, maxWidth, lineHeight, options = {}) {
  const words = value.split(/\s+/);
  let line = '';
  let cursor = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    ctx.font = `${options.weight ?? '400'} ${options.size ?? 16}px ${options.family ?? FONT.sans}`;
    if (ctx.measureText(next).width > maxWidth && line) {
      drawText(ctx, line, x, cursor, options);
      cursor += lineHeight;
      line = word;
    } else {
      line = next;
    }
  }
  if (line) drawText(ctx, line, x, cursor, options);
  return cursor + lineHeight;
}

export function rule(ctx, x1, y1, x2, y2, colour = 'rgba(56, 73, 63, 0.24)', width = 1) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawKeycap(ctx, x, y, label, active = false) {
  const width = Math.max(24, ctx.measureText(label).width + 18);
  fillRound(ctx, x, y, width, 22, 4, active ? 'rgba(204, 164, 94, 0.9)' : 'rgba(10, 27, 29, 0.55)');
  strokeRound(ctx, x, y, width, 22, 4, active ? '#f2dfad' : 'rgba(234, 224, 196, 0.28)', 1);
  drawText(ctx, label, x + width / 2, y + 15, {
    size: 11,
    weight: '600',
    colour: active ? '#1f302b' : '#eadfc7',
    align: 'center',
  });
  return width;
}

export function drawCompass(ctx, x, y, radius, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * radius * 0.4, Math.sin(angle) * radius * 0.4);
    ctx.lineTo(Math.cos(angle) * radius * 0.94, Math.sin(angle) * radius * 0.94);
    ctx.stroke();
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.78);
  ctx.lineTo(radius * 0.17, 0);
  ctx.lineTo(0, radius * 0.16);
  ctx.lineTo(-radius * 0.17, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function vignette(ctx, width, height, strength = 0.45) {
  const gradient = ctx.createRadialGradient(width / 2, height * 0.52, height * 0.28, width / 2, height * 0.52, width * 0.72);
  gradient.addColorStop(0, 'rgba(3, 11, 13, 0)');
  gradient.addColorStop(1, `rgba(3, 11, 13, ${clamp(strength, 0, 0.8)})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function paperGrain(ctx, x, y, w, h) {
  ctx.save();
  ctx.globalAlpha = 0.055;
  ctx.strokeStyle = '#574a36';
  ctx.lineWidth = 0.55;
  for (let index = 0; index < 120; index += 1) {
    const px = x + hash(index * 3.1) * w;
    const py = y + hash(index * 7.7 + 4) * h;
    const length = 3 + hash(index * 1.7) * 17;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + length, py + (hash(index * 9.3) - 0.5) * 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function hash(value) {
  const x = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawCoin(ctx, x, y, radius, colour = '#c49d57') {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.4;
  ctx.fillStyle = 'rgba(196, 157, 87, 0.14)';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}