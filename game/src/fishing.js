
import { BOAT, CAST, FIGHT } from './config.js';
import { bandAt } from './clock.js';
import { clamp, easeOutCubic, range, rangeInt } from './math.js';
import { castReach, currentLure, currentRod, lureDepth, reelRate, snapTolerance, tensionBand } from './gear.js';
import { makeFishRecord, pickSpecies } from './fish.js';
import { spawnRing, spawnSplash } from './effects.js';

export const PHASE = {
  IDLE: 'idle',
  CHARGING: 'charging',
  CASTING: 'casting',
  WAITING: 'waiting',
  NIBBLE: 'nibble',
  BITE: 'bite',
  FIGHT: 'fight',
  LANDED: 'landed',
  MISSED: 'missed',
  SPOOKED: 'spooked',
  SNAPPED: 'snapped',
  SLIPPED: 'slipped',
};

export const RESULT_PHASES = new Set([PHASE.MISSED, PHASE.SPOOKED, PHASE.SNAPPED, PHASE.SLIPPED]);
export function createFishingState() {
  return {
    phase: PHASE.IDLE,
    charge: 0,
    aimX: 560,
    target: { x: BOAT.floatRest.x, y: BOAT.floatRest.y },
    castFrom: { x: BOAT.rodRestTip.x, y: BOAT.rodRestTip.y },
    castT: 0,
    depth: 0,
    pending: null,
    fish: null,
    float: { x: BOAT.floatRest.x, y: BOAT.floatRest.y, bob: 0, sink: 0 },
    tension: FIGHT.startTension,
    stamina: 1,
    runMode: false,
    runTimer: 2,
    timer: 0,
    nibbleTimer: 0,
    nibbleCount: 0,
    strikeWindow: 0,
    redTime: 0,
    slackTime: 0,
    fightTime: 0,
    fishX: 540,
    fishY: 470,
    fishAngle: 0,
    lastResult: null,
    resultDetail: '',
  };
}

export function resetFishing(state) {
  state.phase = PHASE.IDLE;
  state.charge = 0;
  state.target = { x: BOAT.floatRest.x, y: BOAT.floatRest.y };
  state.castFrom = { x: BOAT.rodRestTip.x, y: BOAT.rodRestTip.y };
  state.castT = 0;
  state.depth = 0;
  state.pending = null;
  state.fish = null;
  state.float.x = BOAT.floatRest.x;
  state.float.y = BOAT.floatRest.y;
  state.float.bob = 0;
  state.float.sink = 0;
  state.tension = FIGHT.startTension;
  state.stamina = 1;
  state.runMode = false;
  state.runTimer = 2;
  state.timer = 0;
  state.nibbleTimer = 0;
  state.nibbleCount = 0;
  state.strikeWindow = 0;
  state.redTime = 0;
  state.slackTime = 0;
  state.fightTime = 0;
  state.lastResult = null;
  state.resultDetail = '';
}

export function beginCharge(world, state, aimX) {
  if (state.phase !== PHASE.IDLE) return false;
  state.phase = PHASE.CHARGING;
  state.charge = 0;
  state.aimX = clamp(aimX, 240, 1040);
  world.soundQueue.push('pickup');
  return true;
}

export function aimWhileCharging(state, aimX) {
  if (state.phase === PHASE.CHARGING) state.aimX = clamp(aimX, 240, 1040);
}

export function releaseCast(world, state) {
  if (state.phase !== PHASE.CHARGING) return false;
  const rod = currentRod(world);
  const lure = currentLure(world);
  const spot = world.spots[world.spotIndex];
  const power = Math.max(CAST.minimumPower, state.charge);
  const reach = castReach(rod, lure, power);
  const targetX = clamp(state.aimX, 230, 1050);
  const travel = 0.16 + reach * 0.84;
  const targetY = clamp(602 - travel * 224, 384, 566);
  state.target = { x: targetX, y: targetY };
  state.castFrom = { x: BOAT.rodRestTip.x, y: BOAT.rodRestTip.y };
  state.castT = 0;
  state.depth = lureDepth(spot, lure, power);
  const species = pickSpecies(world, state.depth, lure);
  state.pending = makeFishRecord(world, species, state.depth);
  const band = bandAt(world.timeMin).id;
  const hourBias = band === 'golden' || band === 'dusk' ? 0.9 : band === 'afternoon' ? 1.08 : 1;
  state.biteAt = clamp((2.5 + world.rng() * 3.4) * lure.bite * hourBias, 1.15, 6.8);
  state.nibbleAt = Math.max(0.7, state.biteAt - CAST.nibbleLeadSeconds);
  state.timer = 0;
  state.phase = PHASE.CASTING;
  world.stats.casts += 1;
  world.soundQueue.push('cast');
  world.message = { text: 'Line out', sub: 'Watch the float — wait for the plunge.', life: 2.4 };
  return true;
}

export function strike(world, state) {
  if (state.phase === PHASE.WAITING) {
    fail(world, state, PHASE.SPOOKED, 'Too soon', 'The float was only settling. The fish drifted off.');
    return 'early';
  }
  if (state.phase === PHASE.NIBBLE) {
    fail(world, state, PHASE.SPOOKED, 'Too early', 'Those taps were the fish testing the bait. It felt the hook.');
    return 'early';
  }
  if (state.phase !== PHASE.BITE) return 'none';
  hook(world, state);
  return 'hooked';
}

function hook(world, state) {
  state.fish = state.pending;
  state.phase = PHASE.FIGHT;
  state.tension = FIGHT.startTension;
  state.stamina = clamp(0.64 + state.fish.strength * 0.55 + state.fish.kg / 26, 0.74, 1.36);
  state.runMode = true;
  state.runTimer = 0.7 + world.rng() * 0.6;
  state.fightTime = 0;
  state.timer = 0;
  state.redTime = 0;
  state.slackTime = 0;
  state.fishX = state.target.x;
  state.fishY = state.target.y + 8;
  spawnSplash(world.fx, state.target.x, state.target.y, 1.8);
  world.soundQueue.push('hook');
  world.stats.strikes += 1;
  world.message = { text: 'Fish on', sub: 'Hold to reel. Release when it runs.', life: 2.2 };
}

function fail(world, state, phase, text, detail) {
  state.phase = phase;
  state.timer = 0;
  state.lastResult = null;
  state.resultDetail = detail;
  state.pending = null;
  state.fish = null;
  spawnRing(world.fx, state.target.x, state.target.y, 0.8);
  world.soundQueue.push(phase === PHASE.SPOOKED ? 'spook' : 'miss');
  world.stats.lost += 1;
  world.message = { text, sub: detail, life: 2.7 };
}

function recordCatch(world, state) {
  const record = state.pending;
  state.phase = PHASE.LANDED;
  state.lastResult = record;
  state.timer = 0;
  state.stamina = 0;
  world.catches.push(record);
  world.dayValue += record.value;
  world.totalCatches += 1;
  world.lastCatch = record;
  world.soundQueue.push('catch');
  spawnSplash(world.fx, state.fishX, state.fishY + 36, 2.3);
  spawnRing(world.fx, state.target.x, state.target.y, 1.8);
  world.stats.landed += 1;
  world.message = {
    text: `${record.name} — ${record.kg.toFixed(2)} kg`,
    sub: `Worth $${record.value}. Added to the creel.`,
    life: 4.5,
  };
}

function snap(world, state, phase) {
  state.phase = phase;
  state.timer = 0;
  state.pending = null;
  state.fish = null;
  state.resultDetail = phase === PHASE.SNAPPED
    ? 'The line parted at the knot. That fish was too strong for the drag.'
    : 'The line went slack and the hook pulled free. Keep a little tension on.';
  world.soundQueue.push(phase === PHASE.SNAPPED ? 'snap' : 'slip');
  world.stats.lost += 1;
  world.message = {
    text: phase === PHASE.SNAPPED ? 'The line snapped' : 'The hook pulled free',
    sub: state.resultDetail,
    life: 3.2,
  };
}

export function dismissResult(world, state) {
  if (!RESULT_PHASES.has(state.phase) && state.phase !== PHASE.LANDED) return false;
  if (state.timer < 0.35) return false;
  resetFishing(state);
  return true;
}

export function updateFishing(world, dt, input) {
  const state = world.fishing;
  switch (state.phase) {
    case PHASE.CHARGING:
      state.charge = clamp(state.charge + dt * CAST.chargePerSecond, 0, 1);
      aimWhileCharging(state, input.x);
      state.float.bob = Math.sin(world.clock * 5) * 1.5;
      return;

    case PHASE.CASTING: {
      state.castT += dt;
      const t = clamp(state.castT / CAST.castFlightSeconds, 0, 1);
      const eased = easeOutCubic(t);
      state.float.x = state.castFrom.x + (state.target.x - state.castFrom.x) * eased;
      state.float.y = state.castFrom.y + (state.target.y - state.castFrom.y) * eased;
      if (t >= 1) {
        state.phase = PHASE.WAITING;
        state.timer = 0;
        state.float.x = state.target.x;
        state.float.y = state.target.y;
        spawnSplash(world.fx, state.target.x, state.target.y, 0.5);
        world.soundQueue.push('plop');
      }
      return;
    }

    case PHASE.WAITING:
      state.timer += dt;
      state.float.x = state.target.x;
      state.float.y = state.target.y + Math.sin(world.clock * 2.1) * 2;
      state.float.bob = Math.sin(world.clock * 2.5);
      if (state.timer >= state.nibbleAt) {
        state.phase = PHASE.NIBBLE;
        state.timer = 0;
        state.nibbleTimer = 0;
        state.nibbleCount = rangeInt(world.rng, 2, 3);
        world.soundQueue.push('nibble');
        spawnRing(world.fx, state.target.x, state.target.y, 0.35);
      }
      return;

    case PHASE.NIBBLE:
      state.timer += dt;
      state.nibbleTimer += dt;
      if (state.nibbleTimer >= 0.27 && state.nibbleCount > 0) {
        state.nibbleTimer = 0;
        state.nibbleCount -= 1;
        state.float.bob = -1;
        spawnRing(world.fx, state.target.x, state.target.y, 0.28);
        world.soundQueue.push('tick');
      }
      state.float.x = state.target.x;
      state.float.y = state.target.y + state.float.bob * 3.5;
      state.float.bob *= 0.86;
      if (state.timer >= 0.72) {
        state.phase = PHASE.BITE;
        state.timer = 0;
        state.strikeWindow = CAST.biteWindowSeconds;
        state.float.sink = 0;
        spawnSplash(world.fx, state.target.x, state.target.y, 1.1);
        world.soundQueue.push('take');
      }
      return;

    case PHASE.BITE:
      state.timer += dt;
      state.float.sink = Math.min(18, state.float.sink + dt * 48);
      state.float.x = state.target.x;
      state.float.y = state.target.y + state.float.sink;
      if (state.timer >= state.strikeWindow) {
        fail(world, state, PHASE.MISSED, 'Missed the take', 'The float came back up. Strike while it is under.');
      }
      return;

    case PHASE.FIGHT:
      updateFight(world, state, dt, input.down);
      return;

    case PHASE.LANDED:
    case PHASE.MISSED:
    case PHASE.SPOOKED:
    case PHASE.SNAPPED:
    case PHASE.SLIPPED:
      state.timer += dt;
      if (state.timer > 4.8) resetFishing(state);
      return;

    default:
      return;
  }
}

function updateFight(world, state, dt, reeling) {
  const fish = state.fish;
  if (!fish) {
    resetFishing(state);
    return;
  }
  state.fightTime += dt;
  state.runTimer -= dt;
  if (state.runTimer <= 0) {
    state.runMode = !state.runMode;
    state.runTimer = state.runMode
      ? range(world.rng, FIGHT.runMinSeconds, FIGHT.runMaxSeconds)
      : range(world.rng, FIGHT.calmMinSeconds, FIGHT.calmMaxSeconds);
    if (state.runMode) {
      spawnSplash(world.fx, state.target.x, state.target.y, 1.25);
      world.soundQueue.push('run');
    }
  }

  const strength = fish.strength;
  if (reeling) {
    state.tension += (0.1 + strength * 0.075 + (state.runMode ? 0.31 : 0.018)) * dt;
    state.stamina -= reelRate(world) * (state.runMode ? 0.016 : 0.064) * (1.15 - strength * 0.22) * dt;
  } else {
    state.tension -= (0.2 + (state.runMode ? 0.045 : 0.06)) * dt;
    state.stamina -= 0.003 * dt;
  }
  state.tension = clamp(state.tension, 0, 1.04);
  state.stamina = clamp(state.stamina, 0, 1.4);

  if (state.tension > FIGHT.danger) state.redTime += dt;
  else state.redTime = Math.max(0, state.redTime - dt * 2.4);
  if (state.tension < FIGHT.slack) state.slackTime += dt;
  else state.slackTime = Math.max(0, state.slackTime - dt * 1.8);

  if (state.redTime > snapTolerance(world)) {
    snap(world, state, PHASE.SNAPPED);
    return;
  }
  if (state.slackTime > FIGHT.slipHoldSeconds) {
    snap(world, state, PHASE.SLIPPED);
    return;
  }
  if (state.stamina <= 0) {
    recordCatch(world, state);
    return;
  }

  const struggle = state.runMode ? 1 : 0.38;
  state.fishX = state.target.x + Math.sin(state.fightTime * (state.runMode ? 7.2 : 3.6)) * (26 + struggle * 62);
  state.fishY = state.target.y - 26 - Math.abs(Math.sin(state.fightTime * 3.1)) * (8 + struggle * 30);
  state.fishAngle = Math.sin(state.fightTime * 5.4) * 0.17 + (state.runMode ? -0.08 : 0.04);
  state.float.x = state.target.x + Math.sin(state.fightTime * 4) * 8;
  state.float.y = state.target.y + 2;
}

export function tensionWord(world, state) {
  const [low, high] = tensionBand(world);
  if (state.tension < low) return 'SLACK';
  if (state.tension > high) return state.tension > FIGHT.danger ? 'DANGER' : 'STRAINING';
  return 'SAFE';
}
