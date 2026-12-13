
const HANDLED_KEYS = new Set([
  'Space',
  'Enter',
  'Tab',
  'Escape',
  'KeyM',
  'KeyR',
  'KeyF',
  'Digit1',
  'Digit2',
  'Digit3',
]);

export function createInput(target, toField = (x, y) => ({ x, y })) {
  let pointerDown = false;
  let spaceDown = false;
  let primary = false;
  let pointerX = 560;
  let pointerY = 470;
  let events = [];
  let keys = [];

  const pointAt = (event) => {
    const point = toField(event.clientX, event.clientY);
    pointerX = point.x;
    pointerY = point.y;
  };

  const syncPrimary = (source) => {
    const next = pointerDown || spaceDown;
    if (next === primary) return;
    primary = next;
    events.push({ type: next ? 'down' : 'up', x: pointerX, y: pointerY, source });
  };

  window.addEventListener('pointermove', (event) => {
    pointAt(event);
  });

  target.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pointAt(event);
    pointerDown = true;
    syncPrimary('pointer');
    event.preventDefault();
  });

  window.addEventListener('pointerup', (event) => {
    if (event.button !== 0) return;
    pointerDown = false;
    syncPrimary('pointer');
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) {
        spaceDown = true;
        syncPrimary('key');
      }
      event.preventDefault();
      return;
    }
    if (!event.repeat && HANDLED_KEYS.has(event.code)) keys.push(event.code);
    if (HANDLED_KEYS.has(event.code) || event.code.startsWith('Arrow')) event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      spaceDown = false;
      syncPrimary('key');
      event.preventDefault();
    }
  });

  window.addEventListener('blur', () => {
    pointerDown = false;
    spaceDown = false;
    syncPrimary('blur');
  });

  return {
    get x() {
      return pointerX;
    },
    get y() {
      return pointerY;
    },
    get down() {
      return primary;
    },
    
    consume() {
      const out = { events, keys };
      events = [];
      keys = [];
      return out;
    },
  };
}