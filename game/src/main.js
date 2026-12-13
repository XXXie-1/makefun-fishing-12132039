
import { createWorld, nextDay, startDay, openMap, closeMap, openJournal, closeJournal, sellCatch, rememberMessage, shouldCloseDay } from './world.js';
import { createRenderer } from './render/scene.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { PHASE, beginCharge, dismissResult, releaseCast, resetFishing, strike, updateFishing } from './fishing.js';
import { updateEffects } from './effects.js';
import { buyUpgrade, UPGRADES } from './shop.js';
import { hitJournal, hitMap, hitPlayHud } from './layout.js';
import { advanceClock } from './clock.js';
import { cycleLure, cycleRod, currentLure, currentRod } from './gear.js';
import { setSpot } from './world.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 0x5eeda11;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const input = createInput(canvas, renderer.toField);
const audio = createAudio();

if (shot) stageShot(world, shot);
else {
  world.mode = 'title';
  world.frozen = false;
}

let last = performance.now();
let shotFrames = 0;
let announced = false;

function announce(message) {
  if (!status) return;
  status.textContent = message;
}

function say(text, sub = '', life = 3.4) {
  world.message = { text, sub, life };
}

function startPlay() {
  audio.unlock();
  startDay(world);
  announce('A day on Willowmere begins. Move the mouse to aim, hold to charge a cast, release to cast.');
}

function openTheMap() {
  if (world.mode === 'play') {
    openMap(world);
    announce('Water map. Choose Reed Bank, Old Jetty or Alder Reach.');
  }
}

function toggleJournal() {
  if (world.mode === 'play') {
    openJournal(world, false);
    announce('Journal. The day is paused.');
  } else if (world.mode === 'journal' && !world.dayOver) {
    closeJournal(world);
    announce('Back on the water.');
  } else if (world.mode === 'map') {
    closeMap(world);
  }
}

function rowTo(index) {
  if (world.mode !== 'play' && world.mode !== 'map') return;
  if (setSpot(world, index)) {
    if (world.mode === 'map') closeMap(world);
    announce(`Rowed to ${world.spots[index].name}. ${world.spots[index].note}`);
  }
}

function cycleGear(kind) {
  if (world.mode !== 'play') return;
  if (world.fishing.phase !== PHASE.IDLE && world.fishing.phase !== PHASE.LANDED) return;
  resetFishing(world.fishing);
  if (kind === 'rod') {
    const rod = cycleRod(world);
    say(rod.name, 'A different bend in the rod.', 2.5);
  } else {
    const lure = cycleLure(world);
    say(lure.name, lure.detail, 2.5);
  }
  audio.play('pickup');
}

function handleKeys(keys) {
  for (const code of keys) {
    if (code === 'KeyM') {
      if (world.mode === 'play') openTheMap();
      else if (world.mode === 'map') closeMap(world);
    } else if (code === 'Tab') {
      toggleJournal();
    } else if (code === 'Escape') {
      if (world.mode === 'map') closeMap(world);
      else if (world.mode === 'journal' && !world.dayOver) closeJournal(world);
    } else if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
      rowTo(Number(code.slice(-1)) - 1);
    } else if (code === 'KeyR') {
      cycleGear('rod');
    } else if (code === 'KeyF') {
      cycleGear('lure');
    }
  }
}

function handlePointerDown(point) {
  audio.unlock();
  if (world.mode === 'title') {
    startPlay();
    return;
  }
  if (world.mode === 'map') {
    const hit = hitMap(point.x, point.y);
    if (hit?.action === 'spot') rowTo(hit.index);
    else if (hit?.action === 'close') closeMap(world);
    return;
  }
  if (world.mode === 'journal') {
    handleJournalClick(point);
    return;
  }
  if (world.mode !== 'play') return;

  const hud = hitPlayHud(point.x, point.y);
  if (hud === 'map') {
    openTheMap();
    return;
  }
  if (hud === 'journal') {
    openJournal(world, false);
    announce('Journal. The day is paused.');
    return;
  }

  const state = world.fishing;
  if (state.phase === PHASE.IDLE) {
    if (world.dayOver) return;
    beginCharge(world, state, point.x);
  } else if (state.phase === PHASE.WAITING || state.phase === PHASE.NIBBLE || state.phase === PHASE.BITE) {
    const outcome = strike(world, state);
    if (outcome === 'hooked') announce('Fish on. Hold to reel, release when it runs.');
    else if (outcome === 'early') announce('Too early. The fish let go of the bait.');
  } else if (state.phase === PHASE.LANDED || state.phase === PHASE.MISSED || state.phase === PHASE.SPOOKED || state.phase === PHASE.SNAPPED || state.phase === PHASE.SLIPPED) {
    if (dismissResult(world, state)) announce('Ready for another cast.');
  }
}

function handlePointerUp(point) {
  if (world.mode !== 'play') return;
  if (world.fishing.phase === PHASE.CHARGING) {
    releaseCast(world, world.fishing);
    const rod = currentRod(world);
    const lure = currentLure(world);
    say(`${rod.name} · ${lure.name}`, 'Watch the float. Wait for the plunge.', 2.2);
    announce('Cast. Watch the float; strike when it goes under.');
  }
  void point;
}

function handleJournalClick(point) {
  const hit = hitJournal(world, point.x, point.y);
  if (!hit) return;
  if (hit.action === 'close') {
    closeJournal(world);
    announce('Back on the water.');
    return;
  }
  if (hit.action === 'upgrade') {
    const id = UPGRADES[hit.index].id;
    const result = buyUpgrade(world, id);
    if (result.ok) {
      say(result.message, 'The shed will have it ready tomorrow.', 3.2);
      audio.play('coins');
      announce(result.message);
    } else {
      say('The shed says no', result.reason, 2.8);
    }
    return;
  }
  if (hit.action === 'sell') {
    const result = sellCatch(world);
    if (result.ok) {
      say(result.message, 'The day is settled. Spend a little, then sleep.', 4.5);
      announce(result.message);
    }
    return;
  }
  if (hit.action === 'next-day') {
    nextDay(world);
    announce(`Day ${world.day}. The water is waiting.`);
  }
}

function handleEvent(event) {
  if (event.type === 'down') {
    if (event.source === 'key' && (world.mode === 'journal' || world.mode === 'map')) return;
    handlePointerDown(event);
  } else if (event.type === 'up') handlePointerUp(event);
}

function drainSounds() {
  if (world.soundQueue.length === 0) return;
  const names = world.soundQueue.splice(0, world.soundQueue.length);
  for (const name of names) audio.play(name);
}

function update(now, dt) {
  world.clock += dt;
  if (shot) return;
  if (world.paused) return;

  if (world.mode === 'play') {
    advanceClock(world, dt);
    updateFishing(world, dt, input);
    updateEffects(world.fx, dt);
    rememberMessage(world, dt);
    if (shouldCloseDay(world)) {
      openJournal(world, true);
      say('Last light', 'The day is done. The till and the creel are waiting.', 4);
      announce('Dusk. The journal is open; sell the day\'s catch.');
    }
  } else {
    updateEffects(world.fx, dt * 0.35);
    rememberMessage(world, dt);
  }
  drainSounds();
  void now;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;

  if (!shot) {
    const { events, keys } = input.consume();
    handleKeys(keys);
    for (const event of events) handleEvent(event);
    update(now, dt);
  } else {
    shotFrames += 1;
    if (shotFrames >= 2) window.__shotReady = true;
  }

  renderer.draw(world, input, now);

  if (!announced && world.mode === 'title') {
    announce('Willowmere. Click or press Space to begin the day.');
    announced = true;
  }
}

document.addEventListener('visibilitychange', () => {
  world.paused = document.hidden;
  if (document.hidden && world.mode === 'play') announce('Paused while the tab is hidden.');
});

window.__willowmere = {
  world,
  renderer,
  input,
  startPlay,
  rowTo,
  openTheMap,
  toggleJournal,
};

if (!shot) {
  announce('Willowmere. Click or press Space to begin the day.');
}
requestAnimationFrame(frame);