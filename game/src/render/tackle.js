
import { BOAT, CAST } from '../config.js';
import { clamp } from '../math.js';
import { castReach, currentLure, currentRod } from '../gear.js';
import { PHASE } from '../fishing.js';
import { fishLength, speciesById } from '../fish.js';
import { drawFishRecord } from './fish.js';
import { rodTip } from './boat.js';

export function createTacklePainter() {
  function draw(ctx, world, light, time) {
    const state = world.fishing;
    if (state.phase === PHASE.CHARGING) drawAimPreview(ctx, world, state);
    if (state.phase === PHASE.IDLE) {
      drawLine(ctx, rodTip(world), BOAT.floatRest, 34, 0.4, light);
      drawFloat(ctx, BOAT.floatRest.x, BOAT.floatRest.y, false, light);
      return;
    }
    if (state.phase === PHASE.CASTING || state.phase === PHASE.WAITING || state.phase === PHASE.NIBBLE || state.phase === PHASE.BITE) {
      const sag = state.phase === PHASE.CASTING ? 34 : state.phase === PHASE.BITE ? 2 : 15;
      drawLine(ctx, rodTip(world), state.float, sag, state.phase === PHASE.BITE ? 0.95 : 0.58, light);
      drawFloat(ctx, state.float.x, state.float.y, state.phase === PHASE.BITE, light);
      drawBait(ctx, state, light, time);
      return;
    }
    if (state.phase === PHASE.FIGHT) {
      drawFight(ctx, world, light, time);
      return;
    }
    if (state.phase === PHASE.LANDED) {
      const fish = state.lastResult;
      const x = 714;
      const y = 602;
      const length = fish ? Math.min(236, fishLength(fish.kg, speciesById(fish.speciesId))) : 120;
      drawLine(ctx, rodTip(world), { x: x + length * 0.38, y: y - 6 }, 10, 0.7, light);
      if (fish) drawFishRecord(ctx, fish, x, y, { length, angle: 0.16, alpha: 0.98 });
      drawFloat(ctx, state.target.x, state.target.y, false, light);
      return;
    }
    drawLine(ctx, rodTip(world), state.target, 42, 0.35, light);
    drawFloat(ctx, state.target.x, state.target.y + 5, false, light);
  }

  function drawAimPreview(ctx, world, state) {
    const rod = currentRod(world);
    const lure = currentLure(world);
    const power = Math.max(CAST.minimumPower, state.charge);
    const reach = castReach(rod, lure, power);
    const targetX = clamp(state.aimX, 230, 1050);
    const targetY = clamp(602 - (0.16 + reach * 0.84) * 224, 384, 566);
    const tip = rodTip(world);
    const control = { x: (tip.x + targetX) / 2, y: Math.min(tip.y, targetY) - 80 };
    ctx.save();
    ctx.setLineDash([5, 7]);
    ctx.strokeStyle = `rgba(238, 218, 165, ${0.26 + state.charge * 0.46})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(control.x, control.y, targetX, targetY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(244, 225, 177, 0.64)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(targetX, targetY, 14 + state.charge * 10, 4 + state.charge * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(244, 225, 177, 0.08)';
    ctx.beginPath();
    ctx.ellipse(targetX, targetY, 20 + state.charge * 14, 6 + state.charge * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLine(ctx, tip, end, sag, alpha, light) {
    const midX = (tip.x + end.x) / 2;
    const midY = (tip.y + end.y) / 2 + sag;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(4, 19, 20, ${alpha * 0.48})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY, end.x, end.y);
    ctx.stroke();
    ctx.strokeStyle = `rgba(247, 237, 206, ${Math.max(alpha, 0.72)})`;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY, end.x, end.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawFloat(ctx, x, y, under, light) {
    ctx.save();
    const bob = under ? 0 : Math.sin(performance.now() * 0.001 + x) * 1.2;
    const py = y + bob;
    ctx.globalAlpha = under ? 0.35 : 0.94;
    ctx.strokeStyle = '#ead9b4';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, py - 10);
    ctx.lineTo(x, py - 2);
    ctx.stroke();
    ctx.fillStyle = '#c85e47';
    ctx.beginPath();
    ctx.ellipse(x, py, 6, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eee1c2';
    ctx.beginPath();
    ctx.ellipse(x, py + 2.5, 5, 2.6, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(26, 38, 31, 0.5)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(x, py + 0.2, 6, 4.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = under ? 0.1 : 0.2;
    ctx.fillStyle = light.waterGlow;
    ctx.beginPath();
    ctx.ellipse(x, py + 8, 9, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBait(ctx, state, light, time) {
    if (!state.pending) return;
    const depthPixels = 10 + state.depth * 4.2;
    const x = state.target.x + Math.sin(time * 1.8) * 2;
    const y = state.target.y + depthPixels;
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = light.sun;
    ctx.beginPath();
    ctx.arc(x, y, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = light.sun;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 6 + Math.sin(time * 2.3) * 1.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFight(ctx, world, light, time) {
    const state = world.fishing;
    const fish = state.fish;
    if (!fish) return;
    const species = speciesById(fish.speciesId);
    const length = Math.min(250, fishLength(fish.kg, species) * 1.15);
    const mouth = {
      x: state.fishX + Math.cos(state.fishAngle) * length * 0.42,
      y: state.fishY + Math.sin(state.fishAngle) * length * 0.42,
    };
    const sag = 3 + (1 - state.tension) * 22;
    drawLine(ctx, rodTip(world), mouth, sag, 0.86, light);
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#f8edc9';
    ctx.lineWidth = 1;
    for (let index = 0; index < 3; index += 1) {
      const radius = 20 + index * 16 + Math.sin(time * 4 + index) * 4;
      ctx.beginPath();
      ctx.ellipse(state.target.x, state.target.y + 6, radius, radius * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#04191b';
    ctx.beginPath();
    ctx.ellipse(state.fishX + 2, state.fishY + 7, length * 0.48, length * 0.2, state.fishAngle, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawFishRecord(ctx, fish, state.fishX, state.fishY, {
      length,
      angle: state.fishAngle,
      alpha: 0.99,
    });
    if (state.runMode) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = 'rgba(241, 220, 172, 0.8)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(state.fishX - 12, state.target.y + 18);
      ctx.lineTo(state.fishX + 18, state.target.y + 4);
      ctx.stroke();
      ctx.restore();
    }
  }

  return { draw };
}