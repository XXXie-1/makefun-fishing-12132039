
import { formatMoney } from './math.js';

export const UPGRADES = [
  {
    id: 'line',
    name: 'Braided line',
    price: 45,
    tagline: 'A wider safe zone',
    detail: 'Hand-braided silk. The tension band grows and the line takes a little longer to part.',
    effect: 'line',
  },
  {
    id: 'reel',
    name: 'Brass reel',
    price: 68,
    tagline: 'Win line back faster',
    detail: 'A smooth click drag and a larger arbor. Heavy fish come in sooner, with less strain.',
    effect: 'reel',
  },
  {
    id: 'lantern',
    name: 'Storm lantern',
    price: 52,
    tagline: 'Fish the last light',
    detail: 'A brass lantern and a dry wick. The day runs another three quarters of an hour.',
    effect: 'lantern',
  },
];

export function upgradeById(id) {
  return UPGRADES.find((upgrade) => upgrade.id === id) ?? null;
}

export function ownsUpgrade(world, id) {
  return Boolean(world.upgrades[id]);
}

export function upgradeLabel(world, upgrade) {
  if (ownsUpgrade(world, upgrade.id)) return 'In the boat';
  if (world.coins < upgrade.price) return `Need ${formatMoney(upgrade.price - world.coins)} more`;
  return formatMoney(upgrade.price);
}

export function buyUpgrade(world, id) {
  const upgrade = upgradeById(id);
  if (!upgrade) return { ok: false, reason: 'There is no such thing in the shed.' };
  if (ownsUpgrade(world, id)) return { ok: false, reason: 'Already in the boat.' };
  if (world.dayOver && !world.sold) return { ok: false, reason: 'Sell the day\'s catch before opening the till.' };
  if (world.coins < upgrade.price) return { ok: false, reason: `The shed wants ${formatMoney(upgrade.price)}.` };
  world.coins -= upgrade.price;
  world.upgrades[id] = 1;
  return { ok: true, message: `${upgrade.name} — ${upgrade.tagline.toLowerCase()}.` };
}