
export const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOutCubic = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;
export const range = (rng, low, high) => low + rng() * (high - low);
export const rangeInt = (rng, low, high) => Math.floor(low + rng() * (high - low + 1));

export function weightedIndex(rng, weights) {
  let total = 0;
  for (const weight of weights) total += Math.max(0, weight);
  if (total <= 0) return -1;
  let roll = rng() * total;
  for (let index = 0; index < weights.length; index += 1) {
    roll -= Math.max(0, weights[index]);
    if (roll <= 0) return index;
  }
  return weights.length - 1;
}

export function mixColor(from, to, t) {
  const a = parseHex(from);
  const b = parseHex(to);
  const amount = clamp(t, 0, 1);
  return `rgb(${Math.round(lerp(a[0], b[0], amount))}, ${Math.round(lerp(a[1], b[1], amount))}, ${Math.round(lerp(a[2], b[2], amount))})`;
}

function parseHex(hex) {
  if (hex.startsWith('rgb')) {
    const values = hex.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
    return values;
  }
  const clean = hex.replace('#', '');
  const value = Number.parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function formatMoney(value) {
  const rounded = Math.round(value);
  return `$${rounded.toLocaleString('en-US')}`;
}

export function formatWeight(kg) {
  if (kg < 0.95) return `${Math.round(kg * 1000)} g`;
  return `${kg.toFixed(kg >= 10 ? 1 : 2)} kg`;
}
