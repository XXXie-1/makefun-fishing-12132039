
import { FIELD } from '../config.js';
import { createRandom } from '../random.js';
import { range } from '../math.js';

export function createTerrainPainter(seed) {
  const rng = createRandom(seed ^ 0xa1de7);
  const reeds = [];
  for (let index = 0; index < 72; index += 1) {
    const side = index % 3 === 0 ? 'right' : 'left';
    reeds.push({
      x: side === 'left' ? range(rng, -10, 235) : range(rng, 1045, 1290),
      base: range(rng, 360, 690),
      height: range(rng, 32, 150),
      lean: range(rng, -5, 5),
      head: rng() > 0.64,
      phase: range(rng, 0, 6.3),
      width: range(rng, 0.8, 1.8),
    });
  }
  const pads = [];
  for (let index = 0; index < 24; index += 1) {
    pads.push({
      x: range(rng, 80, 430),
      y: range(rng, 430, 590),
      size: range(rng, 7, 22),
      notch: range(rng, 0.18, 0.42),
      tone: range(rng, 0.65, 1),
    });
  }
  const alders = [
    { x: 128, base: 344, h: 162, lean: -10, branch: 0.55 },
    { x: 183, base: 342, h: 118, lean: 13, branch: 0.38 },
    { x: 1112, base: 344, h: 142, lean: 8, branch: 0.5 },
    { x: 1180, base: 341, h: 104, lean: -7, branch: 0.42 },
    { x: 1050, base: 343, h: 88, lean: -14, branch: 0.33 },
  ];
  const posts = [
    { x: 1010, h: 62, lean: 3 },
    { x: 1070, h: 44, lean: -4 },
    { x: 1134, h: 58, lean: 5 },
    { x: 1196, h: 38, lean: -2 },
    { x: 1252, h: 48, lean: 4 },
  ];

  function draw(ctx, world, light, time) {
    const spot = world.spots[world.spotIndex];
    drawShoreBand(ctx, spot.id, light, time);
    if (spot.id === 'reeds') drawReedBank(ctx, light, time, reeds);
    else if (spot.id === 'jetty') drawJetty(ctx, light, time, posts);
    else drawAlders(ctx, light, time, alders);
    drawNearBank(ctx, light, time);
    if (spot.id === 'reeds') drawLilies(ctx, light, time, pads);
  }

  function drawShoreBand(ctx, spotId, light, time) {
    const gradient = ctx.createLinearGradient(0, 334, 0, 380);
    gradient.addColorStop(0, light.mountainNear);
    gradient.addColorStop(1, 'rgba(19, 48, 47, 0.9)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, 348);
    for (let x = 0; x <= FIELD.width; x += 24) {
      const y = 348 - Math.sin(x * 0.019 + 1.3) * 3 - (spotId === 'alder' ? Math.sin(x * 0.07) * 2 : 0);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(FIELD.width, 365);
    ctx.lineTo(0, 365);
    ctx.closePath();
    ctx.fill();
  }

  function drawReedBank(ctx, light, time, stalks) {
    ctx.save();
    for (const reed of stalks) {
      const sway = Math.sin(time * 0.65 + reed.phase) * 2.2 + reed.lean;
      ctx.strokeStyle = reed.base < 520 ? 'rgba(60, 80, 54, 0.52)' : 'rgba(42, 67, 51, 0.82)';
      ctx.lineWidth = reed.width;
      ctx.beginPath();
      ctx.moveTo(reed.x, reed.base);
      ctx.quadraticCurveTo(reed.x + sway * 0.4, reed.base - reed.height * 0.55, reed.x + sway, reed.base - reed.height);
      ctx.stroke();
      if (reed.head) {
        ctx.fillStyle = 'rgba(92, 66, 48, 0.72)';
        ctx.beginPath();
        ctx.ellipse(reed.x + sway, reed.base - reed.height + 7, 2.1, 8, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawJetty(ctx, light, time, pilings) {
    ctx.save();
    ctx.fillStyle = 'rgba(46, 55, 51, 0.92)';
    ctx.beginPath();
    ctx.moveTo(956, 342);
    ctx.lineTo(1280, 330);
    ctx.lineTo(1280, 354);
    ctx.lineTo(956, 356);
    ctx.closePath();
    ctx.fill();
    for (const post of pilings) {
      const wobble = Math.sin(time * 0.38 + post.x) * 0.8;
      ctx.strokeStyle = 'rgba(45, 51, 44, 0.92)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(post.x, 350);
      ctx.lineTo(post.x + post.lean + wobble, 350 + post.h);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(122, 113, 86, 0.26)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(post.x - 1, 352);
      ctx.lineTo(post.x + post.lean + wobble - 1, 350 + post.h);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(38, 48, 43, 0.9)';
    ctx.fillRect(1182, 286, 98, 54);
    ctx.beginPath();
    ctx.moveTo(1172, 286);
    ctx.lineTo(1231, 257);
    ctx.lineTo(1290, 286);
    ctx.closePath();
    ctx.fill();
    if (light.dusk) {
      ctx.fillStyle = 'rgba(242, 186, 100, 0.72)';
      ctx.fillRect(1211, 305, 12, 15);
    }
    ctx.restore();
  }

  function drawAlders(ctx, light, time, trees) {
    ctx.save();
    for (const tree of trees) {
      const sway = Math.sin(time * 0.22 + tree.x) * 1.2 + tree.lean;
      ctx.strokeStyle = 'rgba(30, 47, 44, 0.92)';
      ctx.lineWidth = tree.x % 2 ? 3 : 4.4;
      ctx.beginPath();
      ctx.moveTo(tree.x, tree.base);
      ctx.quadraticCurveTo(tree.x - 4, tree.base - tree.h * 0.5, tree.x + sway, tree.base - tree.h);
      ctx.stroke();
      drawBranch(ctx, tree.x, tree.base - tree.h * tree.branch, -1, 44, tree.base - tree.h * 0.78, sway);
      drawBranch(ctx, tree.x, tree.base - tree.h * (tree.branch + 0.16), 1, 34, tree.base - tree.h * 0.62, sway);
    }
    ctx.restore();
  }

  function drawBranch(ctx, x, y, direction, length, tipY, sway) {
    ctx.strokeStyle = 'rgba(34, 51, 46, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + sway, y);
    ctx.quadraticCurveTo(x + direction * length * 0.55, y - 12, x + direction * length, tipY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + direction * length * 0.6, y - 10);
    ctx.lineTo(x + direction * length * 0.8, y - 19);
    ctx.stroke();
  }

  function drawNearBank(ctx, light, time) {
    const left = ctx.createLinearGradient(0, 620, 0, 720);
    left.addColorStop(0, 'rgba(16, 39, 35, 0)');
    left.addColorStop(1, 'rgba(11, 30, 28, 0.72)');
    ctx.fillStyle = left;
    ctx.beginPath();
    ctx.moveTo(0, 610);
    ctx.quadraticCurveTo(92, 622, 150, 690);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
    const right = ctx.createLinearGradient(0, 620, 0, 720);
    right.addColorStop(0, 'rgba(16, 39, 35, 0)');
    right.addColorStop(1, 'rgba(11, 30, 28, 0.6)');
    ctx.fillStyle = right;
    ctx.beginPath();
    ctx.moveTo(1280, 600);
    ctx.quadraticCurveTo(1190, 640, 1140, 720);
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fill();
  }

  function drawLilies(ctx, light, time, lilyPads) {
    ctx.save();
    for (const pad of lilyPads) {
      const bob = Math.sin(time * 0.8 + pad.x) * 2;
      ctx.fillStyle = `rgba(${Math.round(50 + pad.tone * 24)}, ${Math.round(80 + pad.tone * 22)}, ${Math.round(52 + pad.tone * 12)}, 0.72)`;
      ctx.beginPath();
      ctx.ellipse(pad.x, pad.y + bob, pad.size, pad.size * 0.35, -0.12, pad.notch, Math.PI * 2 - pad.notch);
      ctx.lineTo(pad.x, pad.y + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(210, 213, 170, 0.22)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(pad.x, pad.y + bob, pad.size * 0.82, pad.size * 0.28, -0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  return { draw };
}