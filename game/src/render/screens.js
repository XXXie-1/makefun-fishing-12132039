
import { FIELD, FONT, INK } from '../config.js';
import { bandAt, formatClock } from '../clock.js';
import { formatMoney, formatWeight } from '../math.js';
import { upgradeLabel, ownsUpgrade, UPGRADES } from '../shop.js';
import { currentSpot, SPOTS } from '../spots.js';
import { JOURNAL, MAP, TITLE } from '../layout.js';
import { drawFishIcon, drawFishRecord } from './fish.js';
import {
  drawCoin,
  drawText,
  fillRound,
  paperGrain,
  rule,
  shadowedRound,
  spacedText,
  strokeRound,
  vignette,
  wrapText,
} from './paint.js';

export function drawTitle(ctx, world, input, light, time) {
  const wash = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  wash.addColorStop(0, 'rgba(5, 17, 20, 0.18)');
  wash.addColorStop(0.55, 'rgba(5, 17, 20, 0.38)');
  wash.addColorStop(1, 'rgba(5, 17, 20, 0.7)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  vignette(ctx, FIELD.width, FIELD.height, 0.55);

  ctx.save();
  ctx.strokeStyle = 'rgba(226, 198, 135, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(31.5, 31.5, FIELD.width - 63, FIELD.height - 63);
  ctx.strokeStyle = 'rgba(226, 198, 135, 0.12)';
  ctx.strokeRect(38.5, 38.5, FIELD.width - 77, FIELD.height - 77);
  ctx.restore();

  spacedText(ctx, 'A QUIET FISHING JOURNAL', 640, 206, {
    size: 12,
    colour: 'rgba(235, 210, 155, 0.82)',
    align: 'center',
    gap: 4.2,
  });
  drawText(ctx, 'WILLOWMERE', 640, 307, {
    size: 97,
    family: FONT.serif,
    colour: '#f4e8cb',
    align: 'center',
    shadow: 'rgba(2, 10, 12, 0.55)',
  });
  drawText(ctx, 'Three waters. Eight fish. One day.', 640, 345, {
    size: 20,
    family: FONT.serif,
    colour: 'rgba(239, 226, 197, 0.8)',
    align: 'center',
  });
  const line = ctx.createLinearGradient(420, 0, 860, 0);
  line.addColorStop(0, 'rgba(214, 180, 104, 0)');
  line.addColorStop(0.5, 'rgba(214, 180, 104, 0.75)');
  line.addColorStop(1, 'rgba(214, 180, 104, 0)');
  ctx.fillStyle = line;
  ctx.fillRect(420, 369, 440, 1);

  const hover = input.x >= TITLE.start.x && input.x <= TITLE.start.x + TITLE.start.w
    && input.y >= TITLE.start.y && input.y <= TITLE.start.y + TITLE.start.h;
  ctx.save();
  ctx.shadowColor = 'rgba(5, 14, 15, 0.35)';
  ctx.shadowBlur = hover ? 24 : 12;
  fillRound(ctx, TITLE.start.x, TITLE.start.y, TITLE.start.w, TITLE.start.h, 4, hover ? 'rgba(236, 213, 161, 0.98)' : 'rgba(234, 222, 193, 0.92)');
  ctx.restore();
  drawText(ctx, 'BEGIN THE DAY', 640, 559, {
    size: 13,
    colour: INK.ink,
    align: 'center',
    weight: '700',
  });
  drawText(ctx, hover ? 'click, or press Space' : 'a day lasts about six minutes', 640, 601, {
    size: 10,
    colour: 'rgba(237, 222, 185, 0.55)',
    align: 'center',
  });
  drawText(ctx, 'READ THE FLOAT  ·  NOT THE CLOCK', 78, 664, {
    size: 9,
    colour: 'rgba(231, 216, 182, 0.6)',
    weight: '600',
  });
  drawText(ctx, 'MOUSE AND KEYBOARD', 1202, 664, {
    size: 9,
    colour: 'rgba(231, 216, 182, 0.6)',
    align: 'right',
    weight: '600',
  });
  void world;
  void light;
  void time;
}

export function drawSpotMap(ctx, world, input, light, time) {
  const overlay = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  overlay.addColorStop(0, 'rgba(4, 15, 17, 0.76)');
  overlay.addColorStop(0.7, 'rgba(4, 15, 17, 0.64)');
  overlay.addColorStop(1, 'rgba(4, 15, 17, 0.82)');
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  vignette(ctx, FIELD.width, FIELD.height, 0.4);

  spacedText(ctx, 'THE WATER MAP', 72, 65, { size: 10, colour: '#d6b776', gap: 3.6 });
  drawText(ctx, 'Where to row', 70, 112, {
    size: 47,
    family: FONT.serif,
    colour: '#f2e6cc',
  });
  drawText(ctx, 'The hour and the depth change what is feeding. Pick the water, then read the float.', 72, 137, {
    size: 12,
    colour: 'rgba(233, 219, 190, 0.6)',
  });
  drawText(ctx, formatClock(world.timeMin), 1208, 91, {
    size: 28,
    family: FONT.serif,
    colour: '#f0dfba',
    align: 'right',
  });
  spacedText(ctx, bandAt(world.timeMin).label.toUpperCase(), 1208, 111, {
    size: 9,
    colour: 'rgba(226, 206, 166, 0.58)',
    align: 'right',
    gap: 2.2,
  });

  for (let index = 0; index < SPOTS.length; index += 1) {
    const spot = SPOTS[index];
    const box = MAP.cards[index];
    const hover = insideBox(box, input.x, input.y);
    const current = world.spotIndex === index;
    drawMapCard(ctx, world, spot, box, index, hover, current, light, time);
  }

  drawText(ctx, 'Click a water to row there  ·  M or Esc to stay', 640, 614, {
    size: 11,
    colour: 'rgba(236, 221, 190, 0.6)',
    align: 'center',
    family: FONT.serif,
  });
  const closeHover = insideBox(MAP.close, input.x, input.y);
  fillRound(ctx, MAP.close.x, MAP.close.y, MAP.close.w, MAP.close.h, 3, closeHover ? 'rgba(213, 178, 103, 0.24)' : 'rgba(5, 18, 20, 0.3)');
  drawText(ctx, 'CLOSE  [M]', MAP.close.x + MAP.close.w / 2, MAP.close.y + 20, {
    size: 8.5,
    colour: closeHover ? '#f1d79b' : 'rgba(234, 218, 184, 0.58)',
    align: 'center',
    weight: '600',
  });
}

function drawMapCard(ctx, world, spot, box, index, hover, current, light, time) {
  ctx.save();
  ctx.shadowColor = 'rgba(2, 11, 13, 0.35)';
  ctx.shadowBlur = hover ? 24 : 12;
  ctx.shadowOffsetY = 8;
  fillRound(ctx, box.x, box.y, box.w, box.h, 7, 'rgba(9, 29, 31, 0.84)');
  ctx.restore();
  strokeRound(ctx, box.x, box.y, box.w, box.h, 7, current ? 'rgba(225, 189, 110, 0.9)' : hover ? 'rgba(228, 205, 157, 0.58)' : 'rgba(220, 204, 169, 0.2)', current ? 2 : 1);

  const art = { x: box.x + 14, y: box.y + 14, w: box.w - 28, h: 154 };
  ctx.save();
  ctx.beginPath();
  ctx.rect(art.x, art.y, art.w, art.h);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, art.y, 0, art.y + art.h);
  const spotTint = spot.id === 'reeds' ? '#d7b978' : spot.id === 'jetty' ? '#d78f68' : '#79858d';
  sky.addColorStop(0, spot.id === 'alder' ? '#293f4c' : '#607d8c');
  sky.addColorStop(0.62, spotTint);
  sky.addColorStop(1, '#426b6a');
  ctx.fillStyle = sky;
  ctx.fillRect(art.x, art.y, art.w, art.h);
  ctx.fillStyle = 'rgba(37, 63, 59, 0.82)';
  ctx.beginPath();
  ctx.moveTo(art.x, art.y + 90);
  ctx.quadraticCurveTo(art.x + 80, art.y + 58, art.x + 160, art.y + 86);
  ctx.quadraticCurveTo(art.x + 250, art.y + 54, art.x + art.w, art.y + 92);
  ctx.lineTo(art.x + art.w, art.y + art.h);
  ctx.lineTo(art.x, art.y + art.h);
  ctx.closePath();
  ctx.fill();
  const water = ctx.createLinearGradient(0, art.y + 92, 0, art.y + art.h);
  water.addColorStop(0, spot.id === 'alder' ? 'rgba(35, 66, 70, 0.76)' : 'rgba(76, 126, 120, 0.7)');
  water.addColorStop(1, 'rgba(12, 44, 45, 0.94)');
  ctx.fillStyle = water;
  ctx.fillRect(art.x, art.y + 92, art.w, art.h - 92);
  if (spot.id === 'reeds') drawMiniReeds(ctx, art, time);
  else if (spot.id === 'jetty') drawMiniJetty(ctx, art);
  else drawMiniAlders(ctx, art);
  ctx.strokeStyle = 'rgba(241, 227, 195, 0.22)';
  ctx.lineWidth = 0.8;
  for (let row = 0; row < 5; row += 1) {
    const y = art.y + 104 + row * 9;
    ctx.beginPath();
    ctx.moveTo(art.x + 16, y);
    ctx.quadraticCurveTo(art.x + art.w / 2, y - 3, art.x + art.w - 16, y + 1);
    ctx.stroke();
  }
  ctx.restore();

  fillRound(ctx, box.x + 24, box.y + 26, 24, 24, 3, 'rgba(7, 22, 23, 0.68)');
  drawText(ctx, spot.key, box.x + 36, box.y + 43, {
    size: 12,
    colour: '#f1d89b',
    align: 'center',
    family: FONT.serif,
  });
  if (current) {
    fillRound(ctx, box.x + box.w - 106, box.y + 26, 82, 21, 3, 'rgba(201, 164, 92, 0.9)');
    drawText(ctx, 'YOU ARE HERE', box.x + box.w - 65, box.y + 40, {
      size: 7.2,
      colour: '#20302c',
      align: 'center',
      weight: '700',
    });
  }

  drawText(ctx, spot.name, box.x + 24, box.y + 208, {
    size: 28,
    family: FONT.serif,
    colour: '#f2e5c9',
  });
  drawText(ctx, `${spot.depth.toFixed(1)} M DEEP  ·  ${spot.weather.toUpperCase()}`, box.x + 24, box.y + 228, {
    size: 8.5,
    colour: 'rgba(228, 211, 176, 0.58)',
    weight: '600',
  });
  wrapText(ctx, spot.note, box.x + 24, box.y + 254, box.w - 48, 17, {
    size: 11,
    colour: 'rgba(235, 222, 194, 0.7)',
    family: FONT.serif,
  });

  rule(ctx, box.x + 24, box.y + 303, box.x + box.w - 24, box.y + 303, 'rgba(218, 198, 157, 0.2)', 1);
  spacedText(ctx, 'BEST  ' + spot.bestWhen.toUpperCase(), box.x + 24, box.y + 324, {
    size: 8,
    colour: 'rgba(224, 202, 158, 0.55)',
    gap: 1.2,
  });
  for (let fishIndex = 0; fishIndex < spot.best.length; fishIndex += 1) {
    const speciesId = spot.best[fishIndex];
    const fishX = box.x + 36 + fishIndex * 94;
    const fishY = box.y + 357;
    drawFishIcon(ctx, speciesId, fishX + 24, fishY, 42);
    drawText(ctx, speciesName(speciesId), fishX + 50, fishY + 3, {
      size: 8.5,
      colour: 'rgba(235, 220, 188, 0.62)',
    });
    drawText(ctx, speciesDepth(speciesId), fishX + 50, fishY + 14, {
      size: 7.5,
      colour: 'rgba(226, 207, 168, 0.42)',
    });
  }
  drawText(ctx, 'the water remembers', box.x + 24, box.y + box.h - 22, {
    size: 9,
    family: FONT.serif,
    colour: 'rgba(223, 206, 171, 0.34)',
  });
  void world;
  void light;
}

export function drawJournal(ctx, world, input, light, time) {
  ctx.save();
  const dim = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  dim.addColorStop(0, 'rgba(4, 13, 15, 0.74)');
  dim.addColorStop(0.6, 'rgba(4, 13, 15, 0.6)');
  dim.addColorStop(1, 'rgba(4, 13, 15, 0.82)');
  ctx.fillStyle = dim;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  vignette(ctx, FIELD.width, FIELD.height, 0.46);

  const paper = JOURNAL.paper;
  shadowedRound(ctx, paper.x, paper.y, paper.w, paper.h, 5, 'rgba(242, 233, 211, 0.98)', 'rgba(0, 7, 8, 0.55)', 34);
  paperGrain(ctx, paper.x, paper.y, paper.w, paper.h);
  ctx.strokeStyle = 'rgba(132, 105, 68, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(paper.x + 8.5, paper.y + 8.5, paper.w - 17, paper.h - 17);

  const spine = ctx.createLinearGradient(JOURNAL.spine - 45, 0, JOURNAL.spine + 45, 0);
  spine.addColorStop(0, 'rgba(89, 68, 42, 0)');
  spine.addColorStop(0.42, 'rgba(89, 68, 42, 0.1)');
  spine.addColorStop(0.5, 'rgba(63, 48, 30, 0.28)');
  spine.addColorStop(0.58, 'rgba(89, 68, 42, 0.1)');
  spine.addColorStop(1, 'rgba(89, 68, 42, 0)');
  ctx.fillStyle = spine;
  ctx.fillRect(JOURNAL.spine - 45, paper.y + 12, 90, paper.h - 24);

  drawLeftPage(ctx, world, input, light);
  drawRightPage(ctx, world, input, light);

  const closeHover = insideBox(JOURNAL.close, input.x, input.y);
  if (!world.dayOver) {
    drawText(ctx, '×', JOURNAL.close.x + 18, JOURNAL.close.y + 25, {
      size: 25,
      family: FONT.serif,
      colour: closeHover ? '#9d5639' : 'rgba(76, 94, 80, 0.58)',
      align: 'center',
    });
  }
  ctx.restore();
  void time;
}

function drawLeftPage(ctx, world, input, light) {
  const x = 128;
  const right = 586;
  spacedText(ctx, `WILLOWMERE  ·  DAY ${world.day}`, x, 88, {
    size: 9,
    colour: 'rgba(77, 97, 81, 0.66)',
    gap: 2.2,
  });
  drawText(ctx, "The day's catch", x, 127, {
    size: 38,
    family: FONT.serif,
    colour: INK.ink,
  });
  drawText(ctx, `${formatClock(world.timeMin)}  ·  ${currentSpot(world).name}  ·  ${bandAt(world.timeMin).label}`, x, 150, {
    size: 10.5,
    family: FONT.serif,
    colour: 'rgba(81, 101, 86, 0.7)',
  });
  rule(ctx, x, 163, right, 163, 'rgba(70, 91, 74, 0.27)', 1);
  drawText(ctx, 'SPECIES', x, 181, { size: 8, colour: 'rgba(78, 100, 83, 0.56)', weight: '600' });
  drawText(ctx, 'WEIGHT', x + 316, 181, { size: 8, colour: 'rgba(78, 100, 83, 0.56)', weight: '600', align: 'right' });
  drawText(ctx, 'VALUE', right, 181, { size: 8, colour: 'rgba(78, 100, 83, 0.56)', weight: '600', align: 'right' });

  const list = world.catches.slice(0, 8);
  if (list.length === 0) {
    drawText(ctx, 'No fish yet.', x, 226, { size: 22, family: FONT.serif, colour: 'rgba(52, 72, 60, 0.68)' });
    drawText(ctx, 'The float has been honest; the lake has been quiet.', x, 248, {
      size: 11,
      family: FONT.serif,
      colour: 'rgba(72, 93, 78, 0.56)',
    });
  } else {
    for (let index = 0; index < list.length; index += 1) {
      const fish = list[index];
      const y = 207 + index * 34;
      drawFishRecord(ctx, fish, x + 20, y - 4, { length: 33, angle: -0.08, alpha: 0.9 });
      drawText(ctx, fish.name, x + 44, y, { size: 13, family: FONT.serif, colour: INK.ink });
      drawText(ctx, `${fish.depth.toFixed(1)} m`, x + 44, y + 12, { size: 8, colour: 'rgba(76, 96, 81, 0.5)' });
      drawText(ctx, formatWeight(fish.kg), x + 316, y, { size: 11, colour: INK.inkSoft, align: 'right' });
      drawText(ctx, `$${fish.value}`, right, y, { size: 12, family: FONT.serif, colour: INK.green, align: 'right' });
      rule(ctx, x, y + 19, right, y + 19, 'rgba(87, 100, 78, 0.12)', 1);
    }
    if (world.catches.length > 8) {
      drawText(ctx, `and ${world.catches.length - 8} more in the basket`, x + 44, 207 + 8 * 34, {
        size: 10,
        family: FONT.serif,
        colour: 'rgba(72, 92, 77, 0.55)',
      });
    }
  }

  const totalY = 492;
  rule(ctx, x, totalY - 17, right, totalY - 17, 'rgba(70, 91, 74, 0.35)', 1);
  drawText(ctx, "DAY'S WORTH", x, totalY, {
    size: 10,
    colour: 'rgba(78, 100, 83, 0.6)',
    weight: '600',
  });
  drawText(ctx, formatMoney(world.dayValue), right, totalY + 10, {
    size: 42,
    family: FONT.serif,
    colour: world.sold ? INK.green : INK.rust,
    align: 'right',
  });
  drawText(ctx, `purse  ${formatMoney(world.coins)}`, right, totalY + 30, {
    size: 10,
    colour: 'rgba(78, 100, 83, 0.66)',
    align: 'right',
  });

  drawJournalAction(ctx, world, input);
  drawText(ctx, '“A slow day is still a day on the water.”', x, 641, {
    size: 10.5,
    family: FONT.serif,
    colour: 'rgba(80, 100, 84, 0.54)',
  });
  void light;
}

function drawJournalAction(ctx, world, input) {
  let label;
  if (world.dayOver && !world.sold) label = 'SELL THE DAY\'S CATCH';
  else if (world.dayOver && world.sold) label = 'SLEEP TO NEXT DAY';
  else label = 'BACK TO THE WATER';
  const enabled = !world.dayOver || world.sold || world.catches.length >= 0;
  const hover = insideBox(JOURNAL.action, input.x, input.y);
  fillRound(ctx, JOURNAL.action.x, JOURNAL.action.y, JOURNAL.action.w, JOURNAL.action.h, 3, hover && enabled ? '#3e594a' : '#30483d');
  strokeRound(ctx, JOURNAL.action.x, JOURNAL.action.y, JOURNAL.action.w, JOURNAL.action.h, 3, 'rgba(193, 160, 96, 0.55)', 1);
  drawText(ctx, label, JOURNAL.action.x + JOURNAL.action.w / 2, JOURNAL.action.y + 32, {
    size: 10.5,
    colour: '#f1e4c5',
    align: 'center',
    weight: '600',
  });
  if (!world.dayOver) {
    drawText(ctx, 'the market opens at dusk', JOURNAL.action.x + JOURNAL.action.w + 16, JOURNAL.action.y + 31, {
      size: 9,
      family: FONT.serif,
      colour: 'rgba(77, 98, 82, 0.56)',
    });
  } else if (!world.sold) {
    drawText(ctx, 'the till is open', JOURNAL.action.x + JOURNAL.action.w + 16, JOURNAL.action.y + 31, {
      size: 9,
      family: FONT.serif,
      colour: 'rgba(77, 98, 82, 0.56)',
    });
  }
}

function drawRightPage(ctx, world, input, light) {
  const x = 684;
  const right = 1162;
  spacedText(ctx, 'THE TACKLE SHED', x, 88, {
    size: 9,
    colour: 'rgba(77, 97, 81, 0.66)',
    gap: 2.2,
  });
  drawText(ctx, 'Spend the day', x, 127, {
    size: 34,
    family: FONT.serif,
    colour: INK.ink,
  });
  drawText(ctx, 'Small changes to the rod, the line and the light.', x, 149, {
    size: 10.5,
    family: FONT.serif,
    colour: 'rgba(81, 101, 86, 0.7)',
  });
  drawCoin(ctx, right - 74, 119, 9);
  drawText(ctx, formatMoney(world.coins), right, 126, {
    size: 25,
    family: FONT.serif,
    colour: INK.green,
    align: 'right',
  });
  drawText(ctx, 'PURSE', right, 142, {
    size: 8,
    colour: 'rgba(78, 100, 83, 0.56)',
    align: 'right',
    weight: '600',
  });

  for (let index = 0; index < UPGRADES.length; index += 1) {
    const upgrade = UPGRADES[index];
    const box = JOURNAL.upgrades[index];
    const owned = ownsUpgrade(world, upgrade.id);
    const hover = insideBox(box, input.x, input.y) && !owned;
    fillRound(ctx, box.x, box.y, box.w, box.h, 5, owned ? 'rgba(104, 128, 99, 0.13)' : hover ? 'rgba(196, 161, 91, 0.14)' : 'rgba(91, 108, 87, 0.06)');
    strokeRound(ctx, box.x, box.y, box.w, box.h, 5, owned ? 'rgba(74, 104, 77, 0.38)' : hover ? 'rgba(159, 120, 54, 0.52)' : 'rgba(92, 110, 88, 0.2)', 1);
    drawUpgradeIcon(ctx, upgrade.id, box.x + 36, box.y + 43, owned);
    drawText(ctx, upgrade.name, box.x + 70, box.y + 34, {
      size: 18,
      family: FONT.serif,
      colour: INK.ink,
    });
    drawText(ctx, upgrade.tagline, box.x + 70, box.y + 49, {
      size: 9.5,
      colour: 'rgba(78, 99, 83, 0.62)',
    });
    wrapText(ctx, upgrade.detail, box.x + 70, box.y + 67, box.w - 200, 13, {
      size: 9.5,
      family: FONT.serif,
      colour: 'rgba(74, 94, 79, 0.6)',
    });
    const price = upgradeLabel(world, upgrade);
    const canBuy = !owned && world.coins >= upgrade.price && (!world.dayOver || world.sold);
    const pillW = 104;
    const pillX = box.x + box.w - pillW - 12;
    fillRound(ctx, pillX, box.y + 34, pillW, 28, 3, owned ? 'rgba(74, 104, 77, 0.18)' : canBuy ? 'rgba(52, 84, 66, 0.9)' : 'rgba(104, 91, 70, 0.1)');
    drawText(ctx, price, pillX + pillW / 2, box.y + 53, {
      size: 9,
      colour: owned ? INK.green : canBuy ? '#eedfba' : 'rgba(94, 90, 72, 0.58)',
      align: 'center',
      weight: '600',
    });
    if (owned) {
      drawText(ctx, '✓', box.x + box.w - 22, box.y + 24, { size: 16, colour: INK.green, align: 'right' });
    }
  }

  drawText(ctx, 'The shed keeps what the lake pays for. Nothing here is a shortcut.', x, 546, {
    size: 10,
    family: FONT.serif,
    colour: 'rgba(80, 100, 84, 0.6)',
  });
  rule(ctx, x, 562, right, 562, 'rgba(70, 91, 74, 0.22)', 1);
  drawText(ctx, '“A sharp hook and a slow hand.”', x, 589, {
    size: 14,
    family: FONT.serif,
    colour: 'rgba(63, 83, 68, 0.72)',
  });
  drawText(ctx, `next rod  ·  ${world.rods[(world.rodIndex + 1) % world.rods.length].name}`, x, 635, {
    size: 9,
    colour: 'rgba(77, 98, 82, 0.5)',
  });
  void light;
}

function drawUpgradeIcon(ctx, id, x, y, owned) {
  ctx.save();
  ctx.globalAlpha = owned ? 0.48 : 0.82;
  ctx.strokeStyle = '#315144';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  if (id === 'line') {
    ctx.moveTo(x - 10, y + 12);
    ctx.bezierCurveTo(x - 14, y - 4, x + 10, y - 10, x + 9, y + 8);
  } else if (id === 'reel') {
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.moveTo(x - 10, y - 8);
    ctx.lineTo(x + 10, y - 8);
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x, y + 8);
  } else {
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x, y + 11);
    ctx.moveTo(x - 8, y - 4);
    ctx.lineTo(x + 8, y - 4);
    ctx.moveTo(x - 7, y + 11);
    ctx.lineTo(x + 7, y + 11);
  }
  ctx.stroke();
  ctx.restore();
}

function drawMiniReeds(ctx, art, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(44, 66, 45, 0.72)';
  ctx.lineWidth = 1.4;
  for (let index = 0; index < 13; index += 1) {
    const x = art.x + 16 + index * 9;
    const h = 18 + (index % 5) * 7;
    const sway = Math.sin(time * 0.6 + index) * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, art.y + 110);
    ctx.lineTo(x + sway, art.y + 110 - h);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(49, 83, 54, 0.8)';
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.ellipse(art.x + 30 + index * 28, art.y + 136 + (index % 2) * 8, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMiniJetty(ctx, art) {
  ctx.save();
  ctx.fillStyle = 'rgba(42, 50, 42, 0.9)';
  ctx.fillRect(art.x + 190, art.y + 88, 150, 6);
  for (let index = 0; index < 4; index += 1) {
    ctx.fillRect(art.x + 202 + index * 31, art.y + 94, 4, 22);
  }
  ctx.restore();
}

function drawMiniAlders(ctx, art) {
  ctx.save();
  ctx.strokeStyle = 'rgba(36, 50, 44, 0.85)';
  ctx.lineWidth = 2;
  for (let index = 0; index < 3; index += 1) {
    const x = art.x + 42 + index * 64;
    ctx.beginPath();
    ctx.moveTo(x, art.y + 110);
    ctx.quadraticCurveTo(x - 7, art.y + 70, x + 8, art.y + 37);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 1, art.y + 83);
    ctx.lineTo(x - 20, art.y + 67);
    ctx.stroke();
  }
  ctx.restore();
}

function speciesName(id) {
  const names = {
    perch: 'Perch', carp: 'Carp', bass: 'Bass', trout: 'Trout',
    pike: 'Pike', catfish: 'Catfish', sturgeon: 'Sturgeon', tench: 'Tench',
  };
  return names[id] ?? id;
}

function speciesDepth(id) {
  const depths = {
    perch: 'shallows', carp: 'shallow mud', bass: 'cover', trout: 'cool mid',
    pike: 'weed edge', catfish: 'bottom', sturgeon: 'deep holes', tench: 'warm weed',
  };
  return depths[id] ?? '';
}

function insideBox(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}
