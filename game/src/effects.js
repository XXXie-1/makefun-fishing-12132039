
import { clamp } from './math.js';

const MAX_DROPS = 90;
const MAX_RINGS = 28;

export function createEffects() {
  return { drops: [], rings: [], glints: [], nextGlint: 1.5 };
}

export function clearEffects(fx) {
  fx.drops.length = 0;
  fx.rings.length = 0;
  fx.glints.length = 0;
}

export function spawnSplash(fx, x, y, power = 1) {
  const count = Math.round(7 + power * 12);
  for (let index = 0; index < count; index += 1) {
    if (fx.drops.length >= MAX_DROPS) break;
    const angle = -Math.PI * (0.18 + Math.random() * 0.64);
    const speed = (38 + Math.random() * 122) * power;
    fx.drops.push({
      x: x + (Math.random() - 0.5) * 20,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.4 + Math.random() * 0.65,
      maxLife: 1.05,
      size: 1.5 + Math.random() * 3.2,
    });
  }
  spawnRing(fx, x, y, 0.7 + power * 0.9);
  if (power > 1.6) spawnRing(fx, x, y + 2, 1.3);
}

export function spawnRing(fx, x, y, power = 1) {
  if (fx.rings.length >= MAX_RINGS) fx.rings.shift();
  fx.rings.push({ x, y, age: 0, life: 1.6 + power * 0.7, power });
}

export function updateEffects(fx, dt) {
  for (const drop of fx.drops) {
    drop.life -= dt;
    drop.vy += 260 * dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
  }
  for (const ring of fx.rings) ring.age += dt;
  fx.drops = fx.drops.filter((drop) => drop.life > 0);
  fx.rings = fx.rings.filter((ring) => ring.age < ring.life);

  fx.nextGlint -= dt;
  if (fx.nextGlint <= 0) {
    fx.nextGlint = 1.4 + Math.random() * 2.8;
    if (fx.glints.length > 24) fx.glints.shift();
    fx.glints.push({
      x: 250 + Math.random() * 760,
      y: 360 + Math.random() * 220,
      life: 1.4 + Math.random() * 1.8,
      maxLife: 3.2,
      size: 2 + Math.random() * 5,
    });
  }
  for (const glint of fx.glints) glint.life -= dt;
  fx.glints = fx.glints.filter((glint) => glint.life > 0);
}

export function drawSplash(ctx, fx) {
  for (const ring of fx.rings) {
    const t = clamp(ring.age / ring.life, 0, 1);
    const radius = 8 + t * (44 + ring.power * 38);
    ctx.strokeStyle = `rgba(238, 231, 204, ${(1 - t) * 0.45})`;
    ctx.lineWidth = 1.3 - t * 0.7;
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, radius, radius * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const drop of fx.drops) {
    const alpha = clamp(drop.life / 0.8, 0, 1);
    ctx.fillStyle = `rgba(238, 240, 226, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, drop.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGlints(ctx, fx, time) {
  for (const glint of fx.glints) {
    const alpha = clamp(glint.life / glint.maxLife, 0, 1) * 0.34;
    ctx.fillStyle = `rgba(247, 232, 190, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(glint.x + Math.sin(time + glint.y) * 4, glint.y, glint.size * 3.2, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}