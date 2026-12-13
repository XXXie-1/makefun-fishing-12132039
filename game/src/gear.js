
import { clamp } from './math.js';

export const RODS = [
  {
    id: 'willow',
    name: 'Willow Creek',
    detail: '7 ft · balanced',
    reach: 0.92,
    reel: 1,
    band: [0.28, 0.82],
    colour: '#8e6b3f',
    wrap: '#d4b06a',
  },
  {
    id: 'northwind',
    name: 'Northwind',
    detail: '9 ft · heavy',
    reach: 1.12,
    reel: 0.88,
    band: [0.24, 0.79],
    colour: '#603f35',
    wrap: '#c88a5a',
  },
  {
    id: 'glasswing',
    name: 'Glasswing',
    detail: '8 ft · fly',
    reach: 0.7,
    reel: 1.18,
    band: [0.36, 0.87],
    colour: '#8d997b',
    wrap: '#e0d3a6',
  },
];

export const LURES = [
  {
    id: 'worm',
    name: 'Dew Worm',
    detail: 'slow sink · old faithful',
    depth: 0.52,
    cast: 0.96,
    bite: 1.2,
    affinity: { perch: 1.55, carp: 1.65, bass: 0.9, trout: 0.75, pike: 0.45, catfish: 1.55, sturgeon: 1.05, tench: 1.4 },
    colour: '#c97758',
  },
  {
    id: 'minnow',
    name: 'Silver Minnow',
    detail: 'mid water · quick',
    depth: 0.72,
    cast: 1.04,
    bite: 0.9,
    affinity: { perch: 1.1, carp: 0.75, bass: 1.45, trout: 1.55, pike: 1.15, catfish: 0.45, sturgeon: 0.5, tench: 0.7 },
    colour: '#bccdd0',
  },
  {
    id: 'spoon',
    name: 'Brass Spoon',
    detail: 'deep · big fish',
    depth: 1,
    cast: 1.1,
    bite: 0.82,
    affinity: { perch: 0.6, carp: 0.55, bass: 0.9, trout: 0.8, pike: 1.8, catfish: 0.9, sturgeon: 1.35, tench: 0.4 },
    colour: '#d3a253',
  },
  {
    id: 'fly',
    name: 'Dry Fly',
    detail: 'surface · a light touch',
    depth: 0.16,
    cast: 0.78,
    bite: 0.68,
    affinity: { perch: 0.8, carp: 0.65, bass: 1.15, trout: 1.45, pike: 0.35, catfish: 0.25, sturgeon: 0.15, tench: 1.0 },
    colour: '#d9c7a2',
  },
];

export function currentRod(world) {
  return RODS[world.rodIndex] ?? RODS[0];
}

export function currentLure(world) {
  return LURES[world.lureIndex] ?? LURES[0];
}

export function cycleRod(world) {
  world.rodIndex = (world.rodIndex + 1) % RODS.length;
  return currentRod(world);
}

export function cycleLure(world) {
  world.lureIndex = (world.lureIndex + 1) % LURES.length;
  return currentLure(world);
}

export function castReach(rod, lure, power) {
  return clamp(0.12 + power * rod.reach * lure.cast, 0.12, 1);
}

export function lureDepth(spot, lure, power) {
  return clamp(0.4 + spot.depth * lure.depth * (0.38 + power * 0.62), 0.25, spot.depth);
}

export function tensionBand(world) {
  const rod = currentRod(world);
  const lineBonus = world.upgrades.line > 0 ? 0.045 : 0;
  return [clamp(rod.band[0] - lineBonus, 0.08, 0.6), clamp(rod.band[1] + lineBonus, 0.6, 0.95)];
}

export function reelRate(world) {
  return currentRod(world).reel * (world.upgrades.reel > 0 ? 1.2 : 1);
}

export function snapTolerance(world) {
  return world.upgrades.line > 0 ? 0.9 : 0.63;
}