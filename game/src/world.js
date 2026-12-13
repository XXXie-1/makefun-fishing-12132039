
import { DAY, PURSE } from './config.js';
import { createRandom } from './random.js';
import { LURES, RODS } from './gear.js';
import { createFishingState, PHASE, resetFishing } from './fishing.js';
import { SPOTS } from './spots.js';
import { createEffects, clearEffects } from './effects.js';

export function createWorld(seed = 1) {
  return {
    seed,
    rng: createRandom(seed),
    mode: 'title',
    clock: 0,
    day: 1,
    timeMin: DAY.startMinute,
    coins: PURSE,
    spotIndex: 0,
    rodIndex: 0,
    lureIndex: 0,
    spots: SPOTS,
    rods: RODS,
    lures: LURES,
    catches: [],
    dayValue: 0,
    totalCatches: 0,
    sold: false,
    dayOver: false,
    frozen: false,
    upgrades: { line: 0, reel: 0, lantern: 0 },
    fishing: createFishingState(),
    fx: createEffects(),
    soundQueue: [],
    message: null,
    lastCatch: null,
    stats: { casts: 0, strikes: 0, landed: 0, lost: 0 },
  };
}

export function startDay(world, options = {}) {
  world.mode = 'play';
  world.dayOver = false;
  world.sold = false;
  world.timeMin = options.timeMin ?? DAY.startMinute;
  world.catches = [];
  world.dayValue = 0;
  world.totalCatches = 0;
  world.lastCatch = null;
  world.frozen = false;
  world.stats = { casts: 0, strikes: 0, landed: 0, lost: 0 };
  world.message = {
    text: 'A new day on Willowmere',
    sub: 'Hold the mouse or Space to charge a cast.',
    life: 5,
  };
  resetFishing(world.fishing);
  clearEffects(world.fx);
  world.soundQueue.push('dawn');
}

export function nextDay(world) {
  world.day += 1;
  startDay(world);
}

export function setSpot(world, index) {
  if (index < 0 || index >= world.spots.length) return false;
  if (world.mode !== 'play' && world.mode !== 'map') return false;
  if (world.fishing.phase !== PHASE.IDLE && world.fishing.phase !== PHASE.LANDED) return false;
  world.spotIndex = index;
  resetFishing(world.fishing);
  world.soundQueue.push('row');
  world.message = {
    text: `Rowed to ${world.spots[index].name}`,
    sub: world.spots[index].note,
    life: 4,
  };
  return true;
}

export function sellCatch(world) {
  if (!world.dayOver) return { ok: false, reason: 'The market opens at dusk.' };
  if (world.sold) return { ok: false, reason: 'The day has already been settled.' };
  const total = world.dayValue;
  world.coins += total;
  world.sold = true;
  world.soundQueue.push('coins');
  return {
    ok: true,
    total,
    message: total > 0 ? `Sold the day's catch for $${total}.` : 'No fish, no coin — but tomorrow is another day.',
  };
}

export function openJournal(world, dayOver = false) {
  if (world.mode === 'journal') return;
  world.mode = 'journal';
  if (dayOver) {
    world.dayOver = true;
    world.timeMin = Math.min(world.timeMin, 21 * 60);
  }
}

export function closeJournal(world) {
  if (world.mode !== 'journal' || world.dayOver) return false;
  world.mode = 'play';
  return true;
}

export function openMap(world) {
  if (world.mode !== 'play') return false;
  world.mode = 'map';
  return true;
}

export function closeMap(world) {
  if (world.mode !== 'map') return false;
  world.mode = 'play';
  return true;
}

export function rememberMessage(world, dt) {
  if (!world.message) return;
  world.message.life -= dt;
  if (world.message.life <= 0) world.message = null;
}

export function shouldCloseDay(world) {
  if (world.mode !== 'play' || world.dayOver) return false;
  if (world.timeMin < DAY.endMinute + (world.upgrades.lantern > 0 ? DAY.lanternBonus : 0)) return false;
  return world.fishing.phase === PHASE.IDLE;
}