
import { FISH } from './fish.js';
import { PHASE } from './fishing.js';
import { startDay } from './world.js';
import { spawnSplash } from './effects.js';

function record(id, kg, value, spotId, timeMin, depth) {
  const species = FISH[id];
  return {
    speciesId: id,
    name: species.name,
    latin: species.latin,
    kg,
    value,
    spotId,
    timeMin,
    depth,
    strength: species.strength,
    lureId: 'minnow',
  };
}

export function stageShot(world, name) {
  startDay(world);
  world.frozen = true;
  if (name === 'cover') return stageCover(world);
  if (name === 'strike') return stageStrike(world);
  if (name === 'journal') return stageJournal(world);
  if (name === 'map') return stageMap(world);
  return stageTitle(world);
}

function stageCover(world) {
  world.day = 2;
  world.timeMin = 18 * 60 + 42;
  world.spotIndex = 1;
  world.rodIndex = 0;
  world.lureIndex = 1;
  world.coins = 63;
  world.catches = [
    record('perch', 0.62, 8, 'reeds', 7 * 60 + 20, 1.4),
    record('carp', 3.4, 23, 'reeds', 9 * 60 + 5, 2.2),
    record('bass', 1.8, 27, 'jetty', 12 * 60 + 40, 3.1),
    record('trout', 1.9, 31, 'jetty', 16 * 60 + 10, 3.8),
    record('pike', 2.7, 29, 'jetty', 17 * 60 + 32, 4.9),
    record('tench', 1.15, 34, 'reeds', 18 * 60 + 5, 1.7),
  ];
  world.dayValue = 152;
  world.totalCatches = 6;
  const state = world.fishing;
  state.phase = PHASE.FIGHT;
  state.pending = record('trout', 2.35, 38, 'jetty', 18 * 60 + 42, 3.4);
  state.fish = state.pending;
  state.tension = 0.67;
  state.stamina = 0.29;
  state.runMode = true;
  state.runTimer = 0.8;
  state.fightTime = 4.1;
  state.target = { x: 505, y: 493 };
  state.float = { x: 505, y: 493, bob: 0, sink: 0 };
  state.depth = 3.4;
  state.fishX = 510;
  state.fishY = 432;
  state.fishAngle = -0.15;
  spawnSplash(world.fx, 505, 499, 2.1);
  world.mode = 'play';
  world.message = null;
}

function stageStrike(world) {
  world.day = 1;
  world.timeMin = 6 * 60 + 42;
  world.spotIndex = 0;
  world.rodIndex = 2;
  world.lureIndex = 3;
  world.coins = 34;
  world.catches = [
    record('perch', 0.58, 7, 'reeds', 6 * 60 + 18, 0.8),
    record('bass', 1.2, 18, 'reeds', 6 * 60 + 31, 1.2),
  ];
  world.dayValue = 25;
  world.totalCatches = 2;
  const state = world.fishing;
  state.phase = PHASE.BITE;
  state.pending = record('bass', 1.45, 21, 'reeds', 6 * 60 + 42, 1.3);
  state.depth = 1.3;
  state.target = { x: 472, y: 503 };
  state.float = { x: 472, y: 518, bob: 0, sink: 15 };
  state.timer = 0.26;
  state.strikeWindow = 0.98;
  state.sink = 0;
  spawnSplash(world.fx, 472, 505, 0.9);
  world.mode = 'play';
  world.message = null;
}

function stageJournal(world) {
  world.day = 2;
  world.timeMin = 18 * 60 + 58;
  world.spotIndex = 1;
  world.rodIndex = 0;
  world.lureIndex = 1;
  world.coins = 96;
  world.upgrades.line = 1;
  world.catches = [
    record('perch', 0.72, 9, 'reeds', 7 * 60 + 5, 1.1),
    record('bass', 1.55, 22, 'reeds', 8 * 60 + 22, 1.8),
    record('trout', 2.1, 34, 'jetty', 10 * 60 + 12, 3.2),
    record('pike', 2.8, 31, 'jetty', 13 * 60 + 40, 4.4),
    record('catfish', 4.2, 39, 'alder', 15 * 60 + 18, 6.1),
    record('carp', 3.1, 22, 'reeds', 16 * 60 + 52, 2.6),
    record('tench', 1.25, 36, 'reeds', 17 * 60 + 44, 1.5),
  ];
  world.dayValue = 193;
  world.totalCatches = 7;
  world.mode = 'journal';
  world.dayOver = true;
  world.sold = false;
  world.message = null;
}

function stageMap(world) {
  world.day = 3;
  world.timeMin = 15 * 60 + 20;
  world.spotIndex = 1;
  world.coins = 82;
  world.catches = [
    record('perch', 0.64, 8, 'reeds', 7 * 60 + 22, 1.2),
    record('trout', 1.8, 29, 'jetty', 11 * 60 + 3, 3.4),
    record('pike', 2.4, 27, 'jetty', 14 * 60 + 38, 4.1),
  ];
  world.dayValue = 64;
  world.totalCatches = 3;
  const state = world.fishing;
  state.phase = PHASE.WAITING;
  state.pending = record('trout', 1.5, 24, 'jetty', 15 * 60 + 20, 3.0);
  state.depth = 3;
  state.target = { x: 500, y: 492 };
  state.float = { x: 500, y: 492, bob: 0, sink: 0 };
  state.nibbleAt = 4;
  state.biteAt = 4.8;
  state.timer = 1.2;
  world.mode = 'map';
  world.message = null;
}

function stageTitle(world) {
  world.timeMin = 6 * 60 + 10;
  world.spotIndex = 0;
  world.mode = 'title';
  world.message = null;
}