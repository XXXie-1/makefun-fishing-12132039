
import { FIELD } from '../config.js';
import { range } from '../math.js';
import { createRandom } from '../random.js';

export function createSkyPainter(seed) {
  const rng = createRandom(seed ^ 0x51f15e);
  const clouds = [];
  for (let index = 0; index < 9; index += 1) {
    clouds.push({
      x: range(rng, -80, 1280),
      y: range(rng, 58, 245),
      w: range(rng, 90, 260),
      h: range(rng, 10, 34),
      speed: range(rng, 1.1, 3.8),
      alpha: range(rng, 0.08, 0.25),
      puffs: Array.from({ length: 4 }, () => ({ dx: range(rng, -0.4, 0.4), dy: range(rng, -0.4, 0.2), r: range(rng, 0.3, 0.8) })),
    });
  }
  const stars = [];
  for (let index = 0; index < 88; index += 1) {
    stars.push({ x: range(rng, 20, 1260), y: range(rng, 18, 272), r: range(rng, 0.35, 1.3), twinkle: range(rng, 0.4, 2.2), phase: range(rng, 0, 8) });
  }
  const farRidge = ridge(rng, 337, 84, 9);
  const nearRidge = ridge(rng, 347, 48, 13);
  const pines = [];
  for (let x = -12; x < 1300; x += 13) {
    pines.push({ x, h: range(rng, 7, 28), w: range(rng, 4, 9), drift: range(rng, 0, 2) });
  }
  const birds = [
    { x: 220, y: 150, size: 8, speed: 3.2 },
    { x: 250, y: 138, size: 6, speed: 3.8 },
    { x: 282, y: 160, size: 5, speed: 3.5 },
  ];

  function draw(ctx, light, time, spotId) {
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.horizon + 26);
    sky.addColorStop(0, light.skyTop);
    sky.addColorStop(0.58, light.skyMid);
    sky.addColorStop(1, light.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.horizon + 26);

    drawStars(ctx, light, time);
    drawSun(ctx, light, time);
    drawClouds(ctx, light, time);
    drawBirds(ctx, light, time);
    drawRidge(ctx, farRidge, light.mountainFar, light, 0.5);
    drawRidge(ctx, nearRidge, light.mountainNear, light, 0.75);
    drawPines(ctx, pines, light, time);
    drawHaze(ctx, light, time, spotId);
  }

  function drawStars(ctx, light, time) {
    if (light.stars < 0.03) return;
    ctx.save();
    for (const star of stars) {
      const twinkle = 0.55 + Math.sin(time * star.twinkle + star.phase) * 0.3;
      ctx.globalAlpha = light.stars * twinkle;
      ctx.fillStyle = star.y < 100 ? '#f2e8cc' : '#dfd8c1';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSun(ctx, light, time) {
    if (!light.sunVisible) return;
    const x = light.sunX;
    const y = light.sunY;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 210);
    glow.addColorStop(0, `rgba(255, 224, 160, ${0.38 + light.sunGlow * 0.28})`);
    glow.addColorStop(0.28, `rgba(252, 197, 123, ${0.14 + light.sunGlow * 0.1})`);
    glow.addColorStop(1, 'rgba(252, 183, 104, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 220, y - 220, 440, 440);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = light.sun;
    ctx.beginPath();
    ctx.arc(x, y, light.dusk ? 17 : 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = light.sun;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y, 29 + Math.sin(time * 0.7) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawClouds(ctx, light, time) {
    ctx.save();
    for (const cloud of clouds) {
      const drift = ((cloud.x + time * cloud.speed * 0.8) % 1500) - 100;
      ctx.globalAlpha = cloud.alpha * (0.55 + light.stars * 0.25 + 0.15);
      ctx.fillStyle = light.haze;
      for (const puff of cloud.puffs) {
        ctx.beginPath();
        ctx.ellipse(drift + puff.dx * cloud.w, cloud.y + puff.dy * cloud.h, cloud.w * 0.3 * puff.r, cloud.h * 0.45 * puff.r, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha *= 0.45;
      ctx.fillStyle = light.skyBottom;
      ctx.beginPath();
      ctx.ellipse(drift + cloud.w * 0.06, cloud.y + cloud.h * 0.16, cloud.w * 0.48, cloud.h * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBirds(ctx, light, time) {
    if (light.stars > 0.4) return;
    ctx.save();
    ctx.strokeStyle = light.mountainNear;
    ctx.lineWidth = 1.35;
    ctx.globalAlpha = 0.55;
    for (const bird of birds) {
      const x = ((bird.x + time * bird.speed) % 1500) - 80;
      const y = bird.y + Math.sin(time * 1.3 + bird.x) * 4;
      ctx.beginPath();
      ctx.moveTo(x - bird.size, y);
      ctx.quadraticCurveTo(x - bird.size * 0.4, y - bird.size * 0.45, x, y);
      ctx.quadraticCurveTo(x + bird.size * 0.4, y - bird.size * 0.45, x + bird.size, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRidge(ctx, points, colour, light, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.horizon + 16);
    for (const point of points) ctx.lineTo(point.x, point.y);
    ctx.lineTo(FIELD.width, FIELD.horizon + 16);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = light.haze;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    let started = false;
    for (const point of points) {
      if (!started) {
        ctx.moveTo(point.x, point.y + 1.3);
        started = true;
      } else ctx.lineTo(point.x, point.y + 1.3);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPines(ctx, trees, light, time) {
    ctx.save();
    ctx.fillStyle = light.mountainNear;
    ctx.globalAlpha = 0.95;
    for (const tree of trees) {
      const sway = Math.sin(time * 0.34 + tree.drift) * 1.4;
      ctx.beginPath();
      ctx.moveTo(tree.x + sway, 338 - tree.h);
      ctx.lineTo(tree.x + tree.w, 342);
      ctx.lineTo(tree.x - tree.w, 342);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = light.haze;
    ctx.fillRect(0, 334, FIELD.width, 12);
    ctx.restore();
  }

  function drawHaze(ctx, light, time, spotId) {
    const haze = ctx.createLinearGradient(0, 280, 0, 354);
    haze.addColorStop(0, 'rgba(255, 244, 217, 0)');
    haze.addColorStop(0.72, `rgba(255, 241, 210, ${spotId === 'alder' ? 0.14 : 0.07})`);
    haze.addColorStop(1, `rgba(255, 241, 210, ${spotId === 'alder' ? 0.28 : 0.12})`);
    ctx.fillStyle = haze;
    ctx.fillRect(0, 280, FIELD.width, 74);
    if (spotId === 'alder') {
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = light.haze;
      for (let index = 0; index < 4; index += 1) {
        const y = 292 + index * 12 + Math.sin(time * 0.2 + index) * 3;
        ctx.beginPath();
        ctx.ellipse(640 + Math.sin(time * 0.08 + index) * 120, y, 300 - index * 24, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  return { draw };
}

function ridge(rng, base, amplitude, step) {
  const points = [];
  let phase = range(rng, 0, Math.PI * 2);
  for (let x = 0; x <= FIELD.width + step; x += step) {
    phase += range(rng, 0.23, 0.51);
    const broad = Math.sin(phase) * 0.55 + Math.sin(phase * 0.42 + 1.8) * 0.32 + Math.sin(phase * 1.9) * 0.13;
    points.push({ x, y: base - amplitude * (0.36 + broad * 0.62) - range(rng, 0, 5) });
  }
  return points;
}
