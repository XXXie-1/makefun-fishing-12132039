
import { DAY } from './config.js';

export const TIME_BANDS = [
  { id: 'dawn', label: 'Dawn', from: 0, to: 7 * 60 + 30 },
  { id: 'morning', label: 'Morning', from: 7 * 60 + 30, to: 11 * 60 },
  { id: 'afternoon', label: 'Afternoon', from: 11 * 60, to: 16 * 60 },
  { id: 'golden', label: 'Golden hour', from: 16 * 60, to: 19 * 60 },
  { id: 'dusk', label: 'Dusk', from: 19 * 60, to: 24 * 60 },
];

export function bandAt(minute) {
  for (const band of TIME_BANDS) {
    if (minute >= band.from && minute < band.to) return band;
  }
  return TIME_BANDS[TIME_BANDS.length - 1];
}

export function formatClock(minute) {
  const whole = Math.floor(minute) % (24 * 60);
  const hour24 = Math.floor(whole / 60);
  const minutes = whole % 60;
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour}:${String(minutes).padStart(2, '0')}`;
}

export function closeMinute(world) {
  return DAY.endMinute + (world.upgrades.lantern > 0 ? DAY.lanternBonus : 0);
}

export function advanceClock(world, dt) {
  if (world.mode !== 'play' || world.dayOver) return;
  world.timeMin = Math.min(closeMinute(world), world.timeMin + dt * DAY.minutesPerSecond);
}
