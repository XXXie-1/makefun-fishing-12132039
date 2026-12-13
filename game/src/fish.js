import { bandAt } from './clock.js';

import { clamp, weightedIndex } from './math.js';

export const FISH = {
  perch: {
    id: 'perch',
    name: 'Yellow Perch',
    latin: 'Perca flavescens',
    spots: ['reeds', 'jetty'],
    bands: ['dawn', 'morning', 'afternoon'],
    depth: [0.4, 3.2],
    rarity: 1.45,
    strength: 0.34,
    weight: [0.16, 0.95],
    price: 12,
    body: '#c5a94c',
    back: '#586a3b',
    belly: '#e3ce83',
    fin: '#9f643c',
    accent: '#384a31',
  },
  carp: {
    id: 'carp',
    name: 'Common Carp',
    latin: 'Cyprinus carpio',
    spots: ['reeds', 'jetty'],
    bands: ['morning', 'afternoon', 'golden'],
    depth: [0.7, 3.8],
    rarity: 1.05,
    strength: 0.64,
    weight: [1.1, 5.8],
    price: 7,
    body: '#9b8145',
    back: '#59613e',
    belly: '#d8c387',
    fin: '#7e5b39',
    accent: '#6f5a32',
  },
  bass: {
    id: 'bass',
    name: 'Largemouth Bass',
    latin: 'Micropterus salmoides',
    spots: ['reeds', 'jetty'],
    bands: ['dawn', 'golden', 'dusk'],
    depth: [1.0, 4.8],
    rarity: 0.95,
    strength: 0.58,
    weight: [0.55, 3.1],
    price: 14,
    body: '#7f9560',
    back: '#3d553f',
    belly: '#d2c99a',
    fin: '#6c7044',
    accent: '#2e4032',
  },
  trout: {
    id: 'trout',
    name: 'Rainbow Trout',
    latin: 'Oncorhynchus mykiss',
    spots: ['jetty', 'alder'],
    bands: ['dawn', 'golden'],
    depth: [1.3, 5.4],
    rarity: 0.97,
    strength: 0.5,
    weight: [0.65, 3.2],
    price: 16,
    body: '#aeb1a0',
    back: '#4e675b',
    belly: '#eee3c8',
    fin: '#8a6f5b',
    accent: '#bd6b67',
  },
  pike: {
    id: 'pike',
    name: 'Northern Pike',
    latin: 'Esox lucius',
    spots: ['jetty', 'alder'],
    bands: ['dawn', 'golden', 'dusk'],
    depth: [1.8, 7.4],
    rarity: 0.68,
    strength: 0.94,
    weight: [1.2, 6.4],
    price: 11,
    body: '#71865a',
    back: '#354d3b',
    belly: '#d6cf9b',
    fin: '#8b6645',
    accent: '#d5d18a',
  },
  catfish: {
    id: 'catfish',
    name: 'Whiskered Catfish',
    latin: 'Ameiurus natalis',
    spots: ['alder'],
    bands: ['afternoon', 'golden', 'dusk'],
    depth: [3.0, 8.6],
    rarity: 0.76,
    strength: 0.98,
    weight: [1.8, 8.7],
    price: 9,
    body: '#756a56',
    back: '#3d3a33',
    belly: '#c9b98f',
    fin: '#53483a',
    accent: '#9e8961',
  },
  sturgeon: {
    id: 'sturgeon',
    name: 'Lake Sturgeon',
    latin: 'Acipenser fulvescens',
    spots: ['alder'],
    bands: ['morning', 'afternoon', 'dusk'],
    depth: [4.0, 8.6],
    rarity: 0.36,
    strength: 1.18,
    weight: [3.8, 16.5],
    price: 17,
    body: '#81847b',
    back: '#3d4a49',
    belly: '#d4ccb0',
    fin: '#59655f',
    accent: '#aeb5a0',
  },
  tench: {
    id: 'tench',
    name: 'Golden Tench',
    latin: 'Tinca tinca',
    spots: ['reeds', 'alder'],
    bands: ['dawn', 'golden'],
    depth: [0.8, 4.2],
    rarity: 0.22,
    strength: 0.55,
    weight: [0.45, 2.8],
    price: 29,
    body: '#b79548',
    back: '#5a633b',
    belly: '#e7d28d',
    fin: '#7d6b39',
    accent: '#d9b967',
  },
};

export const FISH_LIST = Object.values(FISH);

export function speciesById(id) {
  return FISH[id] ?? FISH.perch;
}

export function pickSpecies(world, depth, lure) {
  const band = bandAt(world.timeMin).id;
  const spot = world.spots[world.spotIndex];
  const weights = FISH_LIST.map((species) => {
    if (!species.spots.includes(spot.id)) return 0;
    const depthFit = depth >= species.depth[0] && depth <= species.depth[1] ? 1.65 : 0.18;
    const timeFit = species.bands.includes(band) ? 1.35 : 0.42;
    const bait = lure.affinity[species.id] ?? 0.7;
    return species.rarity * depthFit * timeFit * bait;
  });
  const index = weightedIndex(world.rng, weights);
  return FISH_LIST[Math.max(0, index)];
}

export function makeFishRecord(world, species, depth) {
  const lo = species.weight[0];
  const hi = species.weight[1];
  const kg = Math.round((lo + (hi - lo) * world.rng() ** 1.65) * 100) / 100;
  const shine = 0.88 + world.rng() * 0.28;
  return {
    speciesId: species.id,
    name: species.name,
    latin: species.latin,
    kg,
    value: Math.max(2, Math.round(kg * species.price * shine)),
    spotId: world.spots[world.spotIndex].id,
    timeMin: world.timeMin,
    lureId: world.lures[world.lureIndex].id,
    depth: Number(depth.toFixed(1)),
    strength: species.strength,
  };
}

export function fishLength(kg, species) {
  const scale = Math.pow(clamp(kg / species.weight[1], 0.15, 1), 0.36);
  return 82 + scale * 122;
}

