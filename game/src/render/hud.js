
import { FIELD, FONT, INK } from '../config.js';
import { bandAt, closeMinute, formatClock } from '../clock.js';
import { clamp, formatMoney, formatWeight } from '../math.js';
import { currentLure, currentRod, lureDepth, tensionBand } from '../gear.js';
import { FIGHT } from '../config.js';
import { currentSpot } from '../spots.js';
import { PHASE, tensionWord } from '../fishing.js';
import { HUD } from '../layout.js';
import {
  drawCompass,
  drawKeycap,
  drawText,
  fillRound,
  rule,
  shadowedRound,
  spacedText,
  strokeRound,
} from './paint.js';
import { drawFishRecord } from './fish.js';

export function drawPlayHud(ctx, world, input, light, time) {
  drawTopScrim(ctx);
  drawSpotHead(ctx, world, input, light);
  drawClock(ctx, world, light);
  drawCatchBadge(ctx, world, input, light);
  drawCreel(ctx, world, input, light);
  drawTabs(ctx, world, input);
  drawDayMeter(ctx, world, light);
  drawGearLine(ctx, world, light);
  drawControls(ctx, world, input);
  drawMessage(ctx, world, time);
  drawAimCursor(ctx, world, input);
  if (world.fishing.phase === PHASE.CHARGING) drawCastMeter(ctx, world, time);
  if (world.fishing.phase === PHASE.FIGHT) drawFightMeter(ctx, world, time);
  drawTakePrompt(ctx, world, time);
  if (world.fishing.phase === PHASE.LANDED) drawCatchCard(ctx, world, time);
}

function drawTopScrim(ctx) {
  const scrim = ctx.createLinearGradient(0, 0, 0, 142);
  scrim.addColorStop(0, 'rgba(4, 14, 16, 0.52)');
  scrim.addColorStop(0.6, 'rgba(4, 14, 16, 0.2)');
  scrim.addColorStop(1, 'rgba(4, 14, 16, 0)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, FIELD.width, 142);
}

function drawSpotHead(ctx, world, input, light) {
  const spot = currentSpot(world);
  const band = bandAt(world.timeMin);
  const hover = input.x >= HUD.spotPill.x && input.x <= HUD.spotPill.x + HUD.spotPill.w
    && input.y >= HUD.spotPill.y && input.y <= HUD.spotPill.y + HUD.spotPill.h;
  drawCompass(ctx, 54, 51, 17, hover ? '#e3c27d' : 'rgba(235, 222, 189, 0.72)');
  spacedText(ctx, 'WILLOWMERE', 80, 39, { size: 11, colour: '#e3c27d', gap: 2.8 });
  drawText(ctx, spot.name, 80, 66, { size: 27, family: FONT.serif, colour: '#f1e5c9' });
  drawText(ctx, `${band.label.toUpperCase()}  ·  ${spot.short.toUpperCase()}`, 81, 87, {
    size: 10,
    colour: 'rgba(235, 222, 189, 0.68)',
    weight: '600',
  });
  if (hover) {
    rule(ctx, 80, 94, 80 + 214, 94, 'rgba(227, 194, 125, 0.62)', 1);
    drawText(ctx, 'press M to row', 298, 91, { size: 9, colour: 'rgba(227, 194, 125, 0.8)', align: 'right' });
  }
  void light;
}

function drawClock(ctx, world, light) {
  const band = bandAt(world.timeMin);
  drawText(ctx, formatClock(world.timeMin), 640, 49, {
    size: 34,
    family: FONT.serif,
    colour: '#f4e9cf',
    align: 'center',
    shadow: 'rgba(3, 13, 15, 0.5)',
  });
  const suffix = Math.floor(world.timeMin / 60) < 12 ? 'am' : 'pm';
  drawText(ctx, suffix, 683, 48, { size: 11, colour: 'rgba(241, 229, 205, 0.68)' });
  spacedText(ctx, `${band.label.toUpperCase()}  ·  DAY ${world.day}`, 640, 68, {
    size: 9,
    colour: 'rgba(232, 219, 188, 0.7)',
    align: 'center',
    gap: 1.7,
  });
  const left = Math.max(0, closeMinute(world) - world.timeMin);
  drawText(ctx, left < 25 ? 'last cast' : 'the light holds', 640, 84, {
    size: 10,
    colour: left < 25 ? '#e0a36c' : 'rgba(232, 219, 188, 0.48)',
    align: 'center',
    family: FONT.serif,
  });
  void light;
}

function drawCatchBadge(ctx, world, input, light) {
  const hover = input.x >= HUD.catchBadge.x && input.x <= HUD.catchBadge.x + HUD.catchBadge.w && input.y >= HUD.catchBadge.y && input.y <= HUD.catchBadge.y + HUD.catchBadge.h;
  drawText(ctx, 'CATCH', 1216, 38, {
    size: 13,
    colour: 'rgba(234, 220, 188, 0.65)',
    align: 'right',
    weight: '600',
  });
  drawText(ctx, String(world.catches.length).padStart(2, '0'), 1216, 82, {
    size: 48,
    family: FONT.serif,
    colour: hover ? '#e6c37d' : '#f3e7cd',
    align: 'right',
    shadow: 'rgba(3, 13, 15, 0.45)',
  });
  drawText(ctx, `DAY  ${formatMoney(world.dayValue)}`, 1216, 99, {
    size: 12,
    colour: 'rgba(234, 220, 188, 0.66)',
    align: 'right',
    weight: '600',
  });
  rule(ctx, 1046, 106, 1216, 106, 'rgba(218, 195, 146, 0.3)', 1);
  void light;
}

function drawCreel(ctx, world, input, light) {
  const box = HUD.creel;
  const hover = input.x >= box.x && input.x <= box.x + box.w && input.y >= box.y && input.y <= box.y + box.h;
  fillRound(ctx, box.x, box.y, box.w, box.h, 7, 'rgba(7, 24, 26, 0.62)');
  strokeRound(ctx, box.x, box.y, box.w, box.h, 7, hover ? 'rgba(216, 186, 122, 0.62)' : 'rgba(223, 207, 169, 0.2)', 1);
  spacedText(ctx, "TODAY'S CREEL", box.x + 16, box.y + 23, {
    size: 11.5,
    colour: 'rgba(229, 212, 176, 0.82)',
    gap: 1.6,
  });
  drawText(ctx, `${world.catches.length} fish`, box.x + box.w - 16, box.y + 23, {
    size: 11,
    colour: 'rgba(229, 212, 176, 0.58)',
    align: 'right',
  });
  rule(ctx, box.x + 14, box.y + 33, box.x + box.w - 14, box.y + 33, 'rgba(224, 205, 164, 0.18)', 1);
  const recent = world.catches.slice(-5).reverse();
  if (recent.length === 0) {
    drawText(ctx, 'The creel is empty.', box.x + 16, box.y + 64, {
      size: 14,
      family: FONT.serif,
      colour: 'rgba(240, 228, 199, 0.72)',
    });
    drawText(ctx, 'The lake is still.', box.x + 16, box.y + 84, {
      size: 11,
      colour: 'rgba(223, 208, 173, 0.45)',
    });
  } else {
    for (let index = 0; index < recent.length; index += 1) {
      const fish = recent[index];
      const y = box.y + 57 + index * 31;
      drawFishRecord(ctx, fish, box.x + 22, y - 4, { length: 28, angle: -0.1, alpha: 0.78 });
      drawText(ctx, fish.name, box.x + 42, y, {
        size: 14,
        colour: 'rgba(244, 233, 209, 0.94)',
      });
      drawText(ctx, formatWeight(fish.kg), box.x + box.w - 46, y, {
        size: 10.5,
        colour: 'rgba(226, 211, 178, 0.68)',
        align: 'right',
      });
      drawText(ctx, `$${fish.value}`, box.x + box.w - 14, y, {
        size: 11.5,
        colour: '#e2c084',
        align: 'right',
      });
    }
  }
  rule(ctx, box.x + 14, box.y + box.h - 43, box.x + box.w - 14, box.y + box.h - 43, 'rgba(224, 205, 164, 0.2)', 1);
  drawText(ctx, world.sold ? 'SOLD' : "DAY'S WORTH", box.x + 16, box.y + box.h - 20, {
    size: 11,
    colour: 'rgba(223, 208, 173, 0.64)',
    weight: '600',
  });
  drawText(ctx, formatMoney(world.dayValue), box.x + box.w - 14, box.y + box.h - 18, {
    size: 24,
    family: FONT.serif,
    colour: '#f2d793',
    align: 'right',
  });
  void light;
}

function drawTabs(ctx, world, input) {
  const mapHover = input.x >= HUD.mapTab.x && input.x <= HUD.mapTab.x + HUD.mapTab.w && input.y >= HUD.mapTab.y && input.y <= HUD.mapTab.y + HUD.mapTab.h;
  const journalHover = input.x >= HUD.journalTab.x && input.x <= HUD.journalTab.x + HUD.journalTab.w && input.y >= HUD.journalTab.y && input.y <= HUD.journalTab.y + HUD.journalTab.h;
  fillRound(ctx, HUD.mapTab.x, HUD.mapTab.y, HUD.mapTab.w, HUD.mapTab.h, 4, mapHover ? 'rgba(204, 166, 93, 0.24)' : 'rgba(8, 23, 25, 0.4)');
  fillRound(ctx, HUD.journalTab.x, HUD.journalTab.y, HUD.journalTab.w, HUD.journalTab.h, 4, journalHover ? 'rgba(204, 166, 93, 0.24)' : 'rgba(8, 23, 25, 0.4)');
  drawText(ctx, 'MAP  [M]', HUD.mapTab.x + HUD.mapTab.w / 2, HUD.mapTab.y + 19, {
    size: 9,
    colour: mapHover ? '#f0d695' : 'rgba(228, 212, 178, 0.66)',
    align: 'center',
    weight: '600',
  });
  drawText(ctx, 'JOURNAL  [TAB]', HUD.journalTab.x + HUD.journalTab.w / 2, HUD.journalTab.y + 19, {
    size: 9,
    colour: journalHover ? '#f0d695' : 'rgba(228, 212, 178, 0.66)',
    align: 'center',
    weight: '600',
  });
}

function drawDayMeter(ctx, world, light) {
  const x = 36;
  const y = 688;
  const width = 252;
  drawText(ctx, 'FIRST LIGHT', x, y - 8, { size: 8, colour: 'rgba(230, 216, 184, 0.5)', weight: '600' });
  drawText(ctx, 'LAST LIGHT', x + width, y - 8, { size: 8, colour: 'rgba(230, 216, 184, 0.5)', align: 'right', weight: '600' });
  rule(ctx, x, y, x + width, y, 'rgba(225, 210, 174, 0.25)', 1);
  const progress = clamp((world.timeMin - 6 * 60) / (closeMinute(world) - 6 * 60), 0, 1);
  const px = x + progress * width;
  ctx.fillStyle = light.sun;
  ctx.beginPath();
  ctx.arc(px, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = light.sun;
  ctx.beginPath();
  ctx.arc(px, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawGearLine(ctx, world, light) {
  const rod = currentRod(world);
  const lure = currentLure(world);
  const spot = currentSpot(world);
  const depth = lureDepth(spot, lure, 0.65);
  drawText(ctx, `${rod.name.toUpperCase()}  ·  ${lure.name.toUpperCase()}`, 1216, 684, {
    size: 9,
    colour: 'rgba(237, 224, 195, 0.72)',
    align: 'right',
    weight: '600',
  });
  drawText(ctx, `${rod.detail.toUpperCase()}   ${depth.toFixed(1)} M`, 1216, 698, {
    size: 8.5,
    colour: 'rgba(226, 211, 176, 0.46)',
    align: 'right',
  });
  void light;
}

function drawControls(ctx, world, input) {
  const y = 680;
  let x = 400;
  const caps = [
    ['M', 'spots'],
    ['TAB', 'journal'],
    ['R', 'rod'],
    ['F', 'lure'],
  ];
  for (const [key, label] of caps) {
    ctx.font = `600 11px ${FONT.sans}`;
    const width = Math.max(24, ctx.measureText(key).width + 18);
    drawKeycap(ctx, x, y, key);
    drawText(ctx, label, x + width + 6, y + 15, { size: 9, colour: 'rgba(231, 218, 186, 0.52)' });
    x += width + 12 + ctx.measureText(label).width;
  }
  if (world.fishing.phase === PHASE.IDLE) {
    drawText(ctx, 'move to aim  ·  hold to charge  ·  release to cast', 640, 662, {
      size: 11,
      colour: 'rgba(245, 233, 207, 0.76)',
      align: 'center',
      family: FONT.serif,
    });
  }
  void input;
}

function drawMessage(ctx, world, time) {
  const message = world.message;
  if (!message) return;
  const alpha = clamp(message.life, 0, 0.8);
  const width = 320;
  const x = 32;
  const y = 476;
  ctx.save();
  ctx.globalAlpha = alpha;
  fillRound(ctx, x, y, width, 61, 5, 'rgba(7, 24, 26, 0.55)');
  rule(ctx, x + 12, y + 15, x + 16, y + 46, 'rgba(219, 185, 117, 0.62)', 2);
  drawText(ctx, message.text, x + 26, y + 24, {
    size: 16,
    family: FONT.serif,
    colour: '#f0dfba',
  });
  drawText(ctx, message.sub, x + 26, y + 43, {
    size: 9.5,
    colour: 'rgba(230, 215, 181, 0.58)',
  });
  ctx.restore();
  void time;
}

function drawAimCursor(ctx, world, input) {
  const state = world.fishing;
  if (world.frozen || state.phase === PHASE.FIGHT || state.phase === PHASE.LANDED) return;
  if (input.y < 350 || input.y > 630) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 225, 180, 0.46)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(input.x, input.y, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(input.x - 12, input.y);
  ctx.lineTo(input.x - 4, input.y);
  ctx.moveTo(input.x + 4, input.y);
  ctx.lineTo(input.x + 12, input.y);
  ctx.moveTo(input.x, input.y - 12);
  ctx.lineTo(input.x, input.y - 4);
  ctx.moveTo(input.x, input.y + 4);
  ctx.lineTo(input.x, input.y + 12);
  ctx.stroke();
  ctx.restore();
}

function drawCastMeter(ctx, world, time) {
  const state = world.fishing;
  const x = 414;
  const y = 632;
  const width = 452;
  drawText(ctx, 'CAST', x, y - 8, { size: 9, colour: 'rgba(233, 220, 188, 0.66)', weight: '600' });
  drawText(ctx, `${Math.round(state.charge * 100)}%`, x + width, y - 8, {
    size: 10,
    colour: '#e6c27a',
    align: 'right',
    weight: '600',
  });
  fillRound(ctx, x, y, width, 11, 5, 'rgba(7, 21, 23, 0.6)');
  fillRound(ctx, x + 2, y + 2, (width - 4) * state.charge, 7, 3, `rgba(215, 175, 98, ${0.5 + state.charge * 0.4})`);
  const lure = currentLure(world);
  const spot = currentSpot(world);
  const depth = lureDepth(spot, lure, Math.max(0.12, state.charge));
  drawText(ctx, `EXPECTED DEPTH  ${depth.toFixed(1)} M`, x, y + 28, {
    size: 9,
    colour: 'rgba(232, 217, 183, 0.55)',
  });
  drawText(ctx, 'RELEASE TO CAST', x + width, y + 28, {
    size: 9,
    colour: 'rgba(232, 217, 183, 0.55)',
    align: 'right',
  });
  void time;
}

function drawFightMeter(ctx, world, time) {
  const state = world.fishing;
  const [low, high] = tensionBand(world);
  const x = 392;
  const y = 624;
  const width = 496;
  const status = tensionWord(world, state);
  const danger = state.tension > FIGHT.danger || state.tension < 0.08;
  const colour = danger ? '#e49a72' : status === 'SAFE' ? '#e6c47e' : '#d7c9a5';
  drawText(ctx, 'LINE TENSION', x, y - 8, { size: 9, colour: 'rgba(236, 222, 190, 0.72)', weight: '600' });
  drawText(ctx, state.runMode ? 'FISH RUNNING — EASE OFF' : 'HOLD TO REEL', x + width / 2, y - 8, {
    size: 10,
    colour: state.runMode ? '#f1a67f' : 'rgba(236, 222, 190, 0.74)',
    align: 'center',
    weight: '600',
  });
  drawText(ctx, status, x + width, y - 8, { size: 9, colour, align: 'right', weight: '600' });
  fillRound(ctx, x, y, width, 12, 5, 'rgba(7, 20, 22, 0.68)');
  const safeX = x + low * width;
  const safeW = (high - low) * width;
  fillRound(ctx, safeX, y + 2, safeW, 8, 3, 'rgba(116, 159, 116, 0.32)');
  rule(ctx, safeX, y - 1, safeX, y + 13, 'rgba(176, 200, 151, 0.46)', 1);
  rule(ctx, safeX + safeW, y - 1, safeX + safeW, y + 13, 'rgba(176, 200, 151, 0.46)', 1);
  const markerX = x + clamp(state.tension, 0, 1) * width;
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(markerX, y - 2);
  ctx.lineTo(markerX, y + 14);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(markerX, y + 6, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawText(ctx, 'FISH', x, y + 27, { size: 8, colour: 'rgba(232, 217, 183, 0.5)' });
  fillRound(ctx, x + 32, y + 22, 160, 4, 2, 'rgba(7, 20, 22, 0.5)');
  fillRound(ctx, x + 32, y + 22, 160 * clamp(state.stamina, 0, 1), 4, 2, 'rgba(222, 181, 112, 0.65)');
  drawText(ctx, 'let the rod do the work', x + width, y + 27, {
    size: 8,
    colour: 'rgba(232, 217, 183, 0.44)',
    align: 'right',
  });
  void time;
}

function drawTakePrompt(ctx, world, time) {
  const state = world.fishing;
  if (state.phase === PHASE.BITE) {
    const pulse = 0.76 + Math.sin(time * 15) * 0.16;
    ctx.save();
    ctx.globalAlpha = pulse;
    drawText(ctx, 'SET THE HOOK', 640, 557, {
      size: 43,
      family: FONT.serif,
      colour: '#f6df9c',
      align: 'center',
      shadow: 'rgba(12, 23, 20, 0.8)',
    });
    ctx.restore();
    spacedText(ctx, 'THE FLOAT IS UNDER', 640, 578, {
      size: 10,
      colour: 'rgba(238, 222, 183, 0.8)',
      align: 'center',
      gap: 2.4,
    });
  } else if (state.phase === PHASE.NIBBLE) {
    drawText(ctx, 'tap … tap …', 640, 566, {
      size: 24,
      family: FONT.serif,
      colour: 'rgba(240, 222, 180, 0.75)',
      align: 'center',
      shadow: 'rgba(4, 15, 16, 0.6)',
    });
    drawText(ctx, 'let it take', 640, 586, {
      size: 10,
      colour: 'rgba(231, 215, 181, 0.5)',
      align: 'center',
    });
  }
}

function drawCatchCard(ctx, world, time) {
  const state = world.fishing;
  const fish = state.lastResult;
  if (!fish) return;
  const box = { x: 366, y: 306, w: 548, h: 268 };
  const scale = clamp(1 - (state.timer - 0.18) * 1.2, 0.8, 1);
  ctx.save();
  ctx.translate(640, 440);
  ctx.scale(scale, scale);
  ctx.translate(-640, -440);
  shadowedRound(ctx, box.x, box.y, box.w, box.h, 8, 'rgba(243, 233, 211, 0.97)', 'rgba(4, 13, 14, 0.45)', 30);
  paperEdge(ctx, box.x, box.y, box.w, box.h);
  drawText(ctx, 'IN THE CREEL', box.x + 34, box.y + 42, {
    size: 10,
    colour: 'rgba(63, 82, 70, 0.7)',
    weight: '600',
  });
  drawText(ctx, fish.name, box.x + 34, box.y + 77, {
    size: 31,
    family: FONT.serif,
    colour: INK.ink,
  });
  drawText(ctx, fish.latin, box.x + 34, box.y + 97, {
    size: 12,
    family: FONT.serif,
    colour: 'rgba(82, 100, 89, 0.75)',
  });
  drawFishRecord(ctx, fish, box.x + 380, box.y + 84, { length: 190, angle: -0.08, alpha: 0.96 });
  rule(ctx, box.x + 34, box.y + 118, box.x + box.w - 34, box.y + 118, 'rgba(72, 92, 76, 0.22)', 1);
  drawText(ctx, formatWeight(fish.kg), box.x + 34, box.y + 164, {
    size: 34,
    family: FONT.serif,
    colour: INK.rust,
  });
  drawText(ctx, 'WEIGHT', box.x + 34, box.y + 182, {
    size: 9,
    colour: 'rgba(74, 94, 80, 0.58)',
    weight: '600',
  });
  drawText(ctx, `$${fish.value}`, box.x + 206, box.y + 164, {
    size: 34,
    family: FONT.serif,
    colour: INK.green,
  });
  drawText(ctx, 'TO THE TILL', box.x + 206, box.y + 182, {
    size: 9,
    colour: 'rgba(74, 94, 80, 0.58)',
    weight: '600',
  });
  drawText(ctx, `caught at ${formatClock(fish.timeMin)} · ${fish.depth.toFixed(1)} m`, box.x + 34, box.y + 218, {
    size: 11,
    colour: 'rgba(66, 86, 72, 0.66)',
  });
  drawText(ctx, 'click or press Space to cast again', box.x + box.w - 34, box.y + 226, {
    size: 10,
    colour: 'rgba(92, 73, 46, 0.72)',
    align: 'right',
    family: FONT.serif,
  });
  ctx.restore();
  void time;
}

function paperEdge(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = 'rgba(91, 73, 48, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 5.5, y + 5.5, w - 11, h - 11);
  ctx.strokeStyle = 'rgba(176, 148, 91, 0.32)';
  ctx.strokeRect(x + 10.5, y + 10.5, w - 21, h - 21);
  ctx.restore();
}