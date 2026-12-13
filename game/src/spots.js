
export const SPOTS = [
  {
    id: 'reeds',
    name: 'Reed Bank',
    short: 'The shallows',
    depth: 2.7,
    key: '1',
    tone: '#8a9b6d',
    note: 'Warm shallows and lily pads. Forgiving water, good for an early confidence.',
    best: ['perch', 'carp', 'bass'],
    bestWhen: 'Dawn and morning',
    weather: 'Still, with a low mist',
  },
  {
    id: 'jetty',
    name: 'Old Jetty',
    short: 'The broken pier',
    depth: 5.4,
    key: '2',
    tone: '#7e8f8f',
    note: 'Deep water under old pilings. Trout work the shade; pike hunt the edge.',
    best: ['trout', 'pike', 'bass'],
    bestWhen: 'First light and golden hour',
    weather: 'A light ripple from the west',
  },
  {
    id: 'alder',
    name: 'Alder Reach',
    short: 'The black water',
    depth: 8.3,
    key: '3',
    tone: '#5e6a68',
    note: 'Cold, peat-dark water under drowned alders. Slow fish, old fish, heavy fish.',
    best: ['sturgeon', 'catfish', 'tench'],
    bestWhen: 'Afternoon into dusk',
    weather: 'Mist sitting on the far bank',
  },
];

export function spotAt(index) {
  return SPOTS[((index % SPOTS.length) + SPOTS.length) % SPOTS.length];
}

export function spotById(id) {
  return SPOTS.find((spot) => spot.id === id) ?? SPOTS[0];
}

export function currentSpot(world) {
  return spotAt(world.spotIndex);
}