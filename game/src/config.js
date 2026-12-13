
export const FIELD = {
  width: 1280,
  height: 720,
  horizon: 332,
  waterTop: 342,
  boatTop: 604,
};

export const BOAT = {
  centreX: 640,
  deckY: 632,
  rodGrip: { x: 1102, y: 636 },
  rodRestTip: { x: 928, y: 420 },
  floatRest: { x: 846, y: 528 },
};

export const DAY = {
  startMinute: 6 * 60,
  endMinute: 20 * 60 + 30,
  minutesPerSecond: 2.4,
  lanternBonus: 45,
};

export const CAST = {
  chargePerSecond: 0.86,
  minimumPower: 0.12,
  castFlightSeconds: 0.62,
  biteWindowSeconds: 0.98,
  nibbleLeadSeconds: 0.78,
  earlyStrikePenaltySeconds: 2.2,
};

export const FIGHT = {
  startTension: 0.52,
  danger: 0.94,
  slack: 0.14,
  snapHoldSeconds: 0.72,
  slipHoldSeconds: 2.15,
  runMinSeconds: 0.9,
  runMaxSeconds: 1.55,
  calmMinSeconds: 1.25,
  calmMaxSeconds: 2.2,
};

export const PURSE = 28;

export const FONT = {
  serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
  sans: '"Avenir Next", "Trebuchet MS", "Segoe UI", sans-serif',
};

export const INK = {
  paper: '#f1e7d1',
  paperDeep: '#e5d7ba',
  ink: '#22332f',
  inkSoft: '#52645b',
  rust: '#a95235',
  brass: '#c39a57',
  green: '#456654',
  water: '#163c43',
  cream: '#f4ead2',
  shadow: 'rgba(7, 19, 22, 0.48)',
};