
import { BOAT } from '../config.js';
import { currentRod } from '../gear.js';
import { PHASE } from '../fishing.js';

export function rodPose(world) {
  const state = world.fishing;
  let tip = { ...BOAT.rodRestTip };
  let bend = 0;
  if (state.phase === PHASE.CHARGING) {
    tip.x += state.charge * 28;
    tip.y -= state.charge * 22;
    bend = -state.charge * 30;
  } else if (state.phase === PHASE.FIGHT) {
    tip.x -= 10 + state.tension * 16;
    tip.y += 6 + state.tension * 16;
    bend = 30 + state.tension * 42;
  } else if (state.phase === PHASE.CASTING) {
    tip.y += 12;
    bend = 10;
  } else if (state.phase === PHASE.BITE) {
    tip.y += 5;
    bend = 12;
  }
  return { grip: BOAT.rodGrip, tip, bend };
}

export function rodTip(world) {
  return rodPose(world).tip;
}

export function createBoatPainter() {
  function draw(ctx, world, light, time) {
    drawWake(ctx, light, time);
    drawHull(ctx, light, time);
    drawInterior(ctx, light, time);
    drawKit(ctx, light, time);
    drawLantern(ctx, light, time);
    drawHandsAndRod(ctx, world, light, time);
  }

  function drawWake(ctx, light, time) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = light.waterGlow;
    ctx.lineWidth = 1;
    for (let index = 0; index < 4; index += 1) {
      const y = 646 + index * 7;
      ctx.beginPath();
      ctx.ellipse(640, y, 390 + index * 12 + Math.sin(time * 0.4 + index) * 6, 5 + index, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHull(ctx, light, time) {
    ctx.save();
    const hull = ctx.createLinearGradient(0, 620, 0, 720);
    hull.addColorStop(0, '#24433e');
    hull.addColorStop(0.45, '#152e2c');
    hull.addColorStop(1, '#0c2021');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(82, 668);
    ctx.quadraticCurveTo(640, 606, 1198, 668);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    const rim = ctx.createLinearGradient(0, 646, 0, 676);
    rim.addColorStop(0, '#6f5b3b');
    rim.addColorStop(0.42, '#3e382a');
    rim.addColorStop(1, '#1d2b28');
    ctx.strokeStyle = rim;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(92, 668);
    ctx.quadraticCurveTo(640, 610, 1188, 668);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(213, 186, 131, 0.25)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(100, 661);
    ctx.quadraticCurveTo(640, 604, 1182, 661);
    ctx.stroke();
    ctx.restore();
  }

  function drawInterior(ctx, light, time) {
    ctx.save();
    const inner = ctx.createLinearGradient(0, 642, 0, 720);
    inner.addColorStop(0, '#3f3b2b');
    inner.addColorStop(0.4, '#2b3128');
    inner.addColorStop(1, '#172625');
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo(152, 674);
    ctx.quadraticCurveTo(640, 616, 1128, 674);
    ctx.lineTo(1080, 720);
    ctx.lineTo(198, 720);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(174, 144, 98, 0.16)';
    ctx.lineWidth = 1;
    for (let index = 0; index < 6; index += 1) {
      const y = 682 + index * 7;
      ctx.beginPath();
      ctx.moveTo(200 + index * 8, y);
      ctx.quadraticCurveTo(640, y - 20 - index * 2, 1080 - index * 8, y);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(258, 694);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#59472f';
    ctx.fillRect(-8, -4, 260, 8);
    ctx.beginPath();
    ctx.ellipse(248, 0, 15, 18, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 202, 153, 0.2)';
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(236, -2);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(177, 152, 109, 0.52)';
    ctx.lineWidth = 2;
    for (let index = 0; index < 4; index += 1) {
      ctx.beginPath();
      ctx.ellipse(558, 678, 20 + index * 3, 5 + index, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawKit(ctx, light, time) {
    ctx.save();
    ctx.fillStyle = '#4b4a35';
    ctx.fillRect(760, 648, 88, 35);
    ctx.fillStyle = '#252e27';
    ctx.fillRect(764, 654, 80, 3);
    ctx.strokeStyle = 'rgba(208, 181, 128, 0.25)';
    ctx.strokeRect(760.5, 648.5, 87, 34);
    ctx.beginPath();
    ctx.arc(804, 650, 5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#58645c';
    ctx.fillRect(872, 641, 18, 40);
    ctx.fillStyle = '#b09b6b';
    ctx.fillRect(872, 636, 18, 8);
    ctx.strokeStyle = 'rgba(20, 35, 29, 0.4)';
    ctx.beginPath();
    ctx.moveTo(874, 650);
    ctx.lineTo(888, 650);
    ctx.stroke();
    ctx.strokeStyle = '#6f5536';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(208, 700);
    ctx.lineTo(258, 648);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(204, 193, 162, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(267, 641, 22, 13, -0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(205, 198, 168, 0.25)';
    ctx.lineWidth = 0.7;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      ctx.moveTo(252 + index * 6, 632);
      ctx.lineTo(248 + index * 8, 651);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLantern(ctx, light, time) {
    ctx.save();
    const x = 958;
    const y = 622;
    if (light.dusk || light.stars > 0.2) {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 120);
      glow.addColorStop(0, 'rgba(255, 203, 108, 0.34)');
      glow.addColorStop(0.35, 'rgba(255, 178, 83, 0.1)');
      glow.addColorStop(1, 'rgba(255, 168, 72, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 120, y - 120, 240, 240);
    }
    ctx.fillStyle = '#3b3d2f';
    ctx.fillRect(x - 8, y, 16, 26);
    ctx.fillStyle = light.dusk ? '#ffcf7c' : '#c2a16f';
    ctx.fillRect(x - 6, y + 4, 12, 16);
    ctx.strokeStyle = 'rgba(20, 31, 27, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 8.5, y + 0.5, 17, 25);
    ctx.beginPath();
    ctx.arc(x, y, 9, Math.PI, 0);
    ctx.stroke();
    if (light.dusk) {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#ffd58a';
      ctx.beginPath();
      ctx.ellipse(x, y + 13, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHandsAndRod(ctx, world, light, time) {
    const rod = currentRod(world);
    const pose = rodPose(world);
    const handX = pose.grip.x - 22;
    const handY = pose.grip.y - 3;

    ctx.save();
    ctx.fillStyle = '#3b574d';
    ctx.beginPath();
    ctx.moveTo(1250, 720);
    ctx.quadraticCurveTo(1184, 682, handX + 22, handY + 8);
    ctx.lineTo(handX + 12, handY + 30);
    ctx.quadraticCurveTo(1186, 706, 1268, 720);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9d7256';
    ctx.beginPath();
    ctx.ellipse(handX, handY, 13, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b98462';
    ctx.beginPath();
    ctx.ellipse(handX - 4, handY - 1, 6, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7d6740';
    ctx.beginPath();
    ctx.arc(pose.grip.x - 42, pose.grip.y - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 208, 151, 0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(pose.grip.x - 42, pose.grip.y - 8, 5, 0, Math.PI * 2);
    ctx.stroke();

    const control = {
      x: (pose.grip.x + pose.tip.x) / 2 - 18,
      y: (pose.grip.y + pose.tip.y) / 2 - 58 + pose.bend,
    };
    ctx.lineCap = 'round';
    let previous = { ...pose.grip };
    for (let index = 1; index <= 18; index += 1) {
      const t = index / 18;
      const point = quadratic(pose.grip, control, pose.tip, t);
      ctx.strokeStyle = rod.colour;
      ctx.lineWidth = 4.6 - t * 3.4;
      ctx.beginPath();
      ctx.moveTo(previous.x, previous.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      if (index % 4 === 0) {
        ctx.strokeStyle = rod.wrap;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      previous = point;
    }
    ctx.strokeStyle = '#d6c38d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(pose.tip.x, pose.tip.y, 2.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  return { draw };
}

function quadratic(a, b, c, t) {
  const inv = 1 - t;
  return {
    x: inv * inv * a.x + 2 * inv * t * b.x + t * t * c.x,
    y: inv * inv * a.y + 2 * inv * t * b.y + t * t * c.y,
  };
}