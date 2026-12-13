
import { fishLength, speciesById } from '../fish.js';
import { clamp } from '../math.js';

export function drawFishRecord(ctx, record, x, y, options = {}) {
  const species = speciesById(record.speciesId);
  const length = options.length ?? fishLength(record.kg, species);
  drawFish(ctx, species, x, y, {
    length,
    angle: options.angle ?? 0,
    alpha: options.alpha ?? 1,
    flip: options.flip ?? false,
    silhouette: options.silhouette ?? false,
    shadow: options.shadow ?? false,
  });
}

export function drawFish(ctx, species, x, y, options = {}) {
  const length = options.length ?? 120;
  const angle = options.angle ?? 0;
  const depth = bodyDepth(species.id);
  const height = length * depth;
  ctx.save();
  ctx.globalAlpha *= clamp(options.alpha ?? 1, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (options.flip) ctx.scale(-1, 1);
  if (options.silhouette) {
    drawSilhouette(ctx, species, length, height, options.shadow);
    ctx.restore();
    return;
  }
  drawTail(ctx, species, length, height);
  drawFins(ctx, species, length, height);
  drawBody(ctx, species, length, height);
  drawPattern(ctx, species, length, height);
  drawHead(ctx, species, length, height);
  ctx.restore();
}

export function drawFishSilhouette(ctx, speciesId, x, y, length, alpha = 0.22) {
  drawFish(ctx, speciesById(speciesId), x, y, { length, alpha, silhouette: true, shadow: true });
}

export function drawFishIcon(ctx, speciesId, x, y, length, colour = null) {
  const species = speciesById(speciesId);
  if (colour) {
    ctx.save();
    ctx.globalAlpha = 0.7;
    drawFish(ctx, species, x, y, { length, silhouette: true });
    ctx.restore();
    return;
  }
  drawFish(ctx, species, x, y, { length, angle: -0.08 });
}

function bodyDepth(id) {
  if (id === 'pike' || id === 'sturgeon') return 0.2;
  if (id === 'carp') return 0.39;
  if (id === 'catfish') return 0.34;
  if (id === 'tench') return 0.36;
  return 0.34;
}

function bodyPath(ctx, length, height) {
  const nose = length * 0.48;
  const tail = -length * 0.34;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.bezierCurveTo(length * 0.35, -height * 0.45, length * 0.14, -height * 0.54, tail + length * 0.05, -height * 0.35);
  ctx.bezierCurveTo(tail - length * 0.03, -height * 0.2, tail - length * 0.03, height * 0.2, tail + length * 0.05, height * 0.35);
  ctx.bezierCurveTo(length * 0.14, height * 0.54, length * 0.35, height * 0.45, nose, 0);
  ctx.closePath();
}

function drawBody(ctx, species, length, height) {
  bodyPath(ctx, length, height);
  const gradient = ctx.createLinearGradient(0, -height * 0.58, 0, height * 0.58);
  gradient.addColorStop(0, species.back);
  gradient.addColorStop(0.42, species.body);
  gradient.addColorStop(0.78, species.belly);
  gradient.addColorStop(1, species.belly);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = 'rgba(18, 30, 26, 0.46)';
  ctx.lineWidth = Math.max(0.7, length * 0.008);
  ctx.stroke();

  ctx.save();
  bodyPath(ctx, length, height);
  ctx.clip();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#fff4d2';
  ctx.beginPath();
  ctx.ellipse(length * 0.1, -height * 0.28, length * 0.28, height * 0.09, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTail(ctx, species, length, height) {
  const base = -length * 0.32;
  ctx.fillStyle = species.fin;
  ctx.strokeStyle = 'rgba(23, 34, 29, 0.35)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  if (species.id === 'sturgeon') {
    ctx.moveTo(base, 0);
    ctx.quadraticCurveTo(-length * 0.42, -height * 0.1, -length * 0.54, -height * 0.78);
    ctx.quadraticCurveTo(-length * 0.46, -height * 0.2, base + length * 0.02, height * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(base, 0);
    ctx.quadraticCurveTo(-length * 0.42, height * 0.08, -length * 0.52, height * 0.42);
    ctx.quadraticCurveTo(-length * 0.44, height * 0.12, base, 0);
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (species.id === 'pike') {
    ctx.moveTo(base, 0);
    ctx.quadraticCurveTo(-length * 0.43, -height * 0.2, -length * 0.52, -height * 0.5);
    ctx.quadraticCurveTo(-length * 0.46, -height * 0.08, -length * 0.4, 0);
    ctx.quadraticCurveTo(-length * 0.46, height * 0.08, -length * 0.52, height * 0.5);
    ctx.quadraticCurveTo(-length * 0.43, height * 0.2, base, 0);
    ctx.fill();
    ctx.stroke();
    return;
  }
  ctx.moveTo(base, 0);
  ctx.quadraticCurveTo(-length * 0.44, -height * 0.16, -length * 0.52, -height * 0.58);
  ctx.quadraticCurveTo(-length * 0.44, -height * 0.08, -length * 0.36, 0);
  ctx.quadraticCurveTo(-length * 0.44, height * 0.08, -length * 0.52, height * 0.58);
  ctx.quadraticCurveTo(-length * 0.44, height * 0.16, base, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawFins(ctx, species, length, height) {
  ctx.save();
  ctx.fillStyle = species.fin;
  ctx.globalAlpha *= 0.78;
  ctx.strokeStyle = 'rgba(24, 33, 27, 0.28)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  if (species.id === 'pike') {
    ctx.moveTo(-length * 0.06, -height * 0.5);
    ctx.quadraticCurveTo(-length * 0.17, -height * 0.68, -length * 0.21, -height * 0.4);
  } else if (species.id === 'sturgeon') {
    ctx.moveTo(-length * 0.03, -height * 0.5);
    ctx.lineTo(-length * 0.11, -height * 0.78);
    ctx.lineTo(-length * 0.19, -height * 0.44);
  } else {
    ctx.moveTo(length * 0.08, -height * 0.48);
    ctx.quadraticCurveTo(length * 0.01, -height * 0.74, -length * 0.13, -height * 0.42);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-length * 0.08, height * 0.43);
  ctx.quadraticCurveTo(-length * 0.15, height * 0.64, -length * 0.25, height * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha *= 0.8;
  ctx.beginPath();
  ctx.moveTo(length * 0.22, height * 0.08);
  ctx.quadraticCurveTo(length * 0.12, height * 0.38, length * 0.05, height * 0.24);
  ctx.quadraticCurveTo(length * 0.15, height * 0.16, length * 0.22, height * 0.08);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, species, length, height) {
  ctx.save();
  bodyPath(ctx, length, height);
  ctx.clip();
  if (species.id === 'trout') {
    ctx.strokeStyle = species.accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = height * 0.14;
    ctx.beginPath();
    ctx.moveTo(length * 0.4, 0);
    ctx.quadraticCurveTo(length * 0.08, -height * 0.06, -length * 0.28, height * 0.04);
    ctx.stroke();
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = species.back;
    for (let index = 0; index < 18; index += 1) {
      const px = length * (0.34 - (index % 6) * 0.095);
      const py = -height * 0.34 + Math.floor(index / 6) * height * 0.22 + (index % 2) * 2;
      ctx.beginPath();
      ctx.ellipse(px, py, length * 0.011, height * 0.035, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.id === 'perch') {
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = species.accent;
    for (let index = 0; index < 6; index += 1) {
      const x = length * (0.28 - index * 0.095);
      ctx.beginPath();
      ctx.moveTo(x, -height * 0.48);
      ctx.quadraticCurveTo(x - length * 0.03, 0, x + length * 0.01, height * 0.46);
      ctx.lineTo(x + length * 0.035, height * 0.43);
      ctx.quadraticCurveTo(x + length * 0.02, 0, x + length * 0.035, -height * 0.45);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.id === 'pike') {
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = species.accent;
    for (let row = 0; row < 3; row += 1) {
      for (let index = 0; index < 8; index += 1) {
        const px = length * (0.3 - index * 0.075);
        const py = -height * 0.22 + row * height * 0.2;
        ctx.beginPath();
        ctx.ellipse(px, py, length * 0.008, height * 0.035, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (species.id === 'bass') {
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = species.accent;
    ctx.lineWidth = height * 0.1;
    ctx.beginPath();
    ctx.moveTo(length * 0.36, -height * 0.04);
    ctx.quadraticCurveTo(length * 0.05, -height * 0.22, -length * 0.27, 0);
    ctx.stroke();
  } else if (species.id === 'carp' || species.id === 'tench') {
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = species.accent;
    ctx.lineWidth = 0.6;
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      ctx.arc(length * (0.2 - index * 0.1), 0, height * (0.2 + index * 0.02), -0.7, 0.7);
      ctx.stroke();
    }
  } else if (species.id === 'sturgeon') {
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = species.accent;
    for (let index = 0; index < 8; index += 1) {
      const px = length * (0.3 - index * 0.08);
      ctx.beginPath();
      ctx.moveTo(px - 2, -height * 0.42);
      ctx.lineTo(px + 3, -height * 0.52);
      ctx.lineTo(px + 5, -height * 0.4);
      ctx.fill();
    }
  } else if (species.id === 'catfish') {
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = species.accent;
    for (let index = 0; index < 16; index += 1) {
      const px = length * (0.3 - (index % 8) * 0.08);
      const py = -height * 0.3 + Math.floor(index / 8) * height * 0.24;
      ctx.beginPath();
      ctx.arc(px, py, height * 0.018, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawHead(ctx, species, length, height) {
  ctx.strokeStyle = 'rgba(25, 35, 28, 0.35)';
  ctx.lineWidth = Math.max(0.7, length * 0.007);
  ctx.beginPath();
  ctx.arc(length * 0.4, 0, height * 0.34, -0.86, 0.86);
  ctx.stroke();

  const eyeX = length * 0.37;
  const eyeY = -height * 0.1;
  ctx.fillStyle = '#e5d8ae';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, Math.max(1.8, height * 0.075), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#15211e';
  ctx.beginPath();
  ctx.arc(eyeX + length * 0.006, eyeY, Math.max(1.1, height * 0.046), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 246, 215, 0.72)';
  ctx.beginPath();
  ctx.arc(eyeX + length * 0.013, eyeY - height * 0.015, Math.max(0.5, height * 0.016), 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(26, 34, 28, 0.7)';
  ctx.lineWidth = Math.max(0.7, length * 0.009);
  ctx.beginPath();
  if (species.id === 'bass') {
    ctx.moveTo(length * 0.49, height * 0.01);
    ctx.quadraticCurveTo(length * 0.38, height * 0.1, length * 0.3, height * 0.03);
  } else if (species.id === 'catfish') {
    ctx.moveTo(length * 0.5, height * 0.02);
    ctx.quadraticCurveTo(length * 0.42, height * 0.12, length * 0.35, height * 0.05);
  } else if (species.id === 'sturgeon') {
    ctx.moveTo(length * 0.53, -height * 0.02);
    ctx.quadraticCurveTo(length * 0.44, height * 0.04, length * 0.47, height * 0.11);
  } else {
    ctx.moveTo(length * 0.49, height * 0.01);
    ctx.quadraticCurveTo(length * 0.43, height * 0.04, length * 0.39, height * 0.02);
  }
  ctx.stroke();

  if (species.id === 'catfish') {
    ctx.strokeStyle = 'rgba(36, 38, 31, 0.64)';
    ctx.lineWidth = Math.max(0.6, length * 0.006);
    ctx.beginPath();
    ctx.moveTo(length * 0.47, height * 0.06);
    ctx.quadraticCurveTo(length * 0.55, height * 0.12, length * 0.62, height * 0.2);
    ctx.moveTo(length * 0.46, height * 0.03);
    ctx.quadraticCurveTo(length * 0.57, -height * 0.02, length * 0.64, height * 0.01);
    ctx.stroke();
  }
}

function drawSilhouette(ctx, species, length, height, shadow) {
  ctx.fillStyle = shadow ? 'rgba(8, 39, 42, 0.38)' : 'rgba(26, 50, 45, 0.3)';
  ctx.beginPath();
  ctx.moveTo(-length * 0.32, 0);
  ctx.lineTo(-length * 0.51, -height * 0.5);
  ctx.quadraticCurveTo(-length * 0.42, 0, -length * 0.51, height * 0.5);
  ctx.closePath();
  ctx.fill();
  bodyPath(ctx, length, height);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(length * 0.02, -height * 0.46);
  ctx.quadraticCurveTo(-length * 0.08, -height * 0.7, -length * 0.16, -height * 0.4);
  ctx.fill();
}