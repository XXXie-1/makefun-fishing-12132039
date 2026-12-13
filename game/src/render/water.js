
import { FIELD } from '../config.js';
import { createRandom } from '../random.js';
import { range } from '../math.js';
import { drawFishSilhouette } from './fish.js';
import { PHASE } from '../fishing.js';

export function createWaterPainter(seed) {
  const rng = createRandom(seed ^ 0x7a7e2);
  const lines = [];
  for (let index = 0; index < 54; index += 1) {
    lines.push({
      x: range(rng, -20, 1300),
      y: range(rng, 346, 704),
      width: range(rng, 12, 116),
      phase: range(rng, 0, 6.3),
      speed: range(rng, 0.22, 0.72),
      alpha: range(rng, 0.06, 0.2),
    });
  }
  const glints = [];
  for (let index = 0; index < 30; index += 1) {
    glints.push({ x: range(rng, 20, 1260), y: range(rng, 350, 690), size: range(rng, 1, 4.2), phase: range(rng, 0, 9) });
  }
  const shoreBands = [];
  for (let index = 0; index < 16; index += 1) {
    shoreBands.push({ y: 346 + index * 6.4, h: range(rng, 1.2, 4), alpha: range(rng, 0.03, 0.1), offset: range(rng, -12, 12) });
  }

  function draw(ctx, world, light, time) {
    const surface = ctx.createLinearGradient(0, FIELD.waterTop, 0, FIELD.height);
    surface.addColorStop(0, light.waterTop);
    surface.addColorStop(0.32, light.waterDeep);
    surface.addColorStop(1, light.foreground);
    ctx.fillStyle = surface;
    ctx.fillRect(0, FIELD.waterTop, FIELD.width, FIELD.height - FIELD.waterTop);

    drawShoreReflection(ctx, light, time);
    drawSunPath(ctx, light, time);
    drawRippleLines(ctx, light, time, lines);
    drawGlints(ctx, light, time, glints);
    drawMist(ctx, light, time);
    drawFishShadow(ctx, world, light, time);
    drawBaitTrace(ctx, world, light, time);
  }

  function drawShoreReflection(ctx, light, time) {
    ctx.save();
    for (const band of shoreBands) {
      const wobble = Math.sin(time * 0.5 + band.y) * 5 + band.offset;
      ctx.fillStyle = `rgba(12, 38, 38, ${band.alpha})`;
      ctx.fillRect(wobble, band.y, FIELD.width, band.h);
    }
    const reflection = ctx.createLinearGradient(0, 342, 0, 510);
    reflection.addColorStop(0, 'rgba(232, 219, 180, 0.17)');
    reflection.addColorStop(0.5, 'rgba(132, 150, 132, 0.05)');
    reflection.addColorStop(1, 'rgba(25, 52, 52, 0)');
    ctx.fillStyle = reflection;
    ctx.fillRect(0, 342, FIELD.width, 170);
    ctx.restore();
  }

  function drawSunPath(ctx, light, time) {
    if (!light.sunVisible || light.sunY > 374) return;
    ctx.save();
    ctx.globalAlpha = 0.65;
    const centre = light.reflectionX;
    for (let index = 0; index < 28; index += 1) {
      const y = 350 + index * 9.2;
      const spread = 12 + index * 2.2;
      const x = centre + Math.sin(time * 0.55 + index * 0.7) * (8 + index * 0.8);
      const width = spread * (0.55 + Math.sin(time * 0.7 + index) * 0.2);
      ctx.fillStyle = `rgba(252, 222, 163, ${0.018 + (1 - index / 30) * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(x, y, width, 1.2 + (index % 3) * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRippleLines(ctx, light, time, list) {
    ctx.save();
    for (const line of list) {
      const drift = Math.sin(time * line.speed + line.phase) * 10;
      ctx.strokeStyle = `rgba(241, 230, 194, ${line.alpha * (0.5 + light.sunGlow * 0.35)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(line.x + drift, line.y);
      ctx.quadraticCurveTo(line.x + line.width * 0.5 + drift, line.y - 1.3, line.x + line.width + drift, line.y + 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGlints(ctx, light, time, list) {
    if (light.stars > 0.55) return;
    ctx.save();
    for (const glint of list) {
      const alpha = 0.05 + (Math.sin(time * 1.2 + glint.phase) + 1) * 0.035;
      ctx.fillStyle = `rgba(250, 239, 198, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(glint.x, glint.y, glint.size * 2.8, 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMist(ctx, light, time) {
    const mist = ctx.createLinearGradient(0, 340, 0, 430);
    mist.addColorStop(0, `rgba(238, 233, 207, ${0.06 + light.stars * 0.03})`);
    mist.addColorStop(1, 'rgba(238, 233, 207, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 340, FIELD.width, 100);
    if (light.dusk) {
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = light.waterGlow;
      ctx.beginPath();
      ctx.ellipse(light.reflectionX, 352, 180, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFishShadow(ctx, world, light, time) {
    const state = world.fishing;
    if (!state.pending || !(state.phase === PHASE.WAITING || state.phase === PHASE.NIBBLE || state.phase === PHASE.BITE)) return;
    const species = state.pending;
    const approach = state.phase === PHASE.WAITING
      ? 92 + Math.sin(time * 0.7) * 12
      : state.phase === PHASE.NIBBLE ? 46 : 9;
    const side = Math.sin(time * 0.42 + state.target.x) * 42;
    const x = state.target.x + side;
    const y = state.target.y + 50 + approach * 0.62;
    const length = Math.min(110, 40 + state.pending.kg * 11);
    ctx.save();
    ctx.globalAlpha = state.phase === PHASE.BITE ? 0.75 : 0.62;
    drawFishSilhouette(ctx, species.speciesId, x, y, length, 0.26);
    ctx.restore();
  }

  function drawBaitTrace(ctx, world, light, time) {
    const state = world.fishing;
    if (!state.pending || !(state.phase === PHASE.WAITING || state.phase === PHASE.NIBBLE || state.phase === PHASE.BITE || state.phase === PHASE.FIGHT)) return;
    const y = state.target.y + 12;
    const depthPixels = 10 + state.depth * 4.2;
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 226, 194, 0.16)';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.moveTo(state.target.x, y);
    ctx.lineTo(state.target.x + Math.sin(time * 1.8) * 2, y + depthPixels);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(235, 213, 148, 0.54)';
    ctx.beginPath();
    ctx.arc(state.target.x + Math.sin(time * 1.8) * 2, y + depthPixels, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return { draw };
}