
import { FIELD } from '../config.js';
import { lightingAt } from '../lighting.js';
import { createRandom } from '../random.js';
import { clamp } from '../math.js';
import { drawGlints, drawSplash } from '../effects.js';
import { createSkyPainter } from './sky.js';
import { createWaterPainter } from './water.js';
import { createTerrainPainter } from './terrain.js';
import { createBoatPainter } from './boat.js';
import { createTacklePainter } from './tackle.js';
import { drawPlayHud } from './hud.js';
import { drawJournal, drawSpotMap, drawTitle } from './screens.js';
import { vignette } from './paint.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const sky = createSkyPainter(0x51a7);
  const water = createWaterPainter(0x51a7);
  const terrain = createTerrainPainter(0x51a7);
  const boat = createBoatPainter();
  const tackle = createTacklePainter();
  const fireflies = createRandom(0xf1ef1e);

  const motes = Array.from({ length: 18 }, () => ({
    x: 70 + fireflies() * 1140,
    y: 380 + fireflies() * 230,
    phase: fireflies() * 8,
    speed: 0.4 + fireflies() * 1.2,
    drift: 20 + fireflies() * 60,
  }));

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  window.addEventListener('resize', resize);
  resize();

  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);
    return {
      x: (x - view.x) / view.scale,
      y: (y - view.y) / view.scale,
    };
  }

  function draw(world, input, now) {
    const time = now / 1000;
    const light = lightingAt(world.timeMin);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#071719';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, FIELD.width, FIELD.height);
    ctx.clip();

    drawLake(world, light, time);
    vignette(ctx, FIELD.width, FIELD.height, 0.34);

    if (world.mode === 'play') {
      drawPlayHud(ctx, world, input, light, time);
    } else if (world.mode === 'journal') {
      drawJournal(ctx, world, input, light, time);
    } else if (world.mode === 'map') {
      drawSpotMap(ctx, world, input, light, time);
    } else if (world.mode === 'title') {
      drawTitle(ctx, world, input, light, time);
    }

    ctx.strokeStyle = 'rgba(220, 197, 145, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, FIELD.width - 1, FIELD.height - 1);
    ctx.restore();
  }

  function drawLake(world, light, time) {
    sky.draw(ctx, light, time, world.spots[world.spotIndex].id);
    water.draw(ctx, world, light, time);
    terrain.draw(ctx, world, light, time);
    drawMotes(ctx, light, time);
    boat.draw(ctx, world, light, time);
    tackle.draw(ctx, world, light, time);
    drawSplash(ctx, world.fx);
    drawGlints(ctx, world.fx, time);
  }

  function drawMotes(ctx, light, time) {
    if (light.stars < 0.18) return;
    ctx.save();
    for (const mote of motes) {
      const x = mote.x + Math.sin(time * 0.23 + mote.phase) * mote.drift;
      const y = mote.y + Math.sin(time * 0.41 + mote.phase * 1.7) * 12;
      const pulse = (Math.sin(time * mote.speed + mote.phase) + 1) * 0.5;
      ctx.globalAlpha = clamp(light.stars * (0.16 + pulse * 0.7), 0, 0.8);
      ctx.fillStyle = '#ffda8a';
      ctx.beginPath();
      ctx.arc(x, y, 1.1 + pulse * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return { draw, resize, toField, view };
}