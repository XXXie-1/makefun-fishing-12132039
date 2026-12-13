
export const HUD = {
  spotPill: { x: 30, y: 24, w: 304, h: 78 },
  catchBadge: { x: 946, y: 22, w: 302, h: 82 },
  creel: { x: 994, y: 116, w: 252, h: 286 },
  mapTab: { x: 994, y: 410, w: 120, h: 30 },
  journalTab: { x: 1122, y: 410, w: 124, h: 30 },
};

export const JOURNAL = {
  paper: { x: 82, y: 40, w: 1116, h: 640 },
  spine: 638,
  action: { x: 128, y: 574, w: 306, h: 52 },
  upgrades: [
    { x: 684, y: 154, w: 460, h: 106 },
    { x: 684, y: 276, w: 460, h: 106 },
    { x: 684, y: 398, w: 460, h: 106 },
  ],
  close: { x: 1090, y: 40, w: 36, h: 36 },
};

export const MAP = {
  cards: [
    { x: 72, y: 152, w: 354, h: 424 },
    { x: 462, y: 152, w: 354, h: 424 },
    { x: 852, y: 152, w: 354, h: 424 },
  ],
  close: { x: 1128, y: 54, w: 82, h: 30 },
};

export const TITLE = {
  start: { x: 522, y: 526, w: 236, h: 54 },
};

export function inside(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

export function hitPlayHud(x, y) {
  if (inside(HUD.spotPill, x, y)) return 'map';
  if (inside(HUD.catchBadge, x, y) || inside(HUD.creel, x, y) || inside(HUD.journalTab, x, y)) return 'journal';
  if (inside(HUD.mapTab, x, y)) return 'map';
  return null;
}

export function journalAction(world) {
  if (world.dayOver && !world.sold) return 'sell';
  if (world.dayOver && world.sold) return 'next-day';
  return 'close';
}

export function hitJournal(world, x, y) {
  for (let index = 0; index < JOURNAL.upgrades.length; index += 1) {
    if (inside(JOURNAL.upgrades[index], x, y)) return { action: 'upgrade', index };
  }
  if (inside(JOURNAL.action, x, y)) return { action: journalAction(world) };
  if (inside(JOURNAL.close, x, y) && !world.dayOver) return { action: 'close' };
  return null;
}

export function hitMap(x, y) {
  for (let index = 0; index < MAP.cards.length; index += 1) {
    if (inside(MAP.cards[index], x, y)) return { action: 'spot', index };
  }
  if (inside(MAP.close, x, y)) return { action: 'close' };
  return null;
}
