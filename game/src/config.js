// The Last Lamp of Tide Tea House — a point and click game.
// config.js: the one place for the canvas size, the palette, the room layout and the
// hotspot geometry, so the painter, the world and the input code all agree on where
// things are. Nothing here changes while the game runs.

export const VIEW = { width: 1280, height: 800 };

// The room is painted in one warm amber key against a cold teal storm outside:
// one accent colour (lantern amber) so the eye always knows what matters.
export const PALETTE = {
  wallDark: '#2b1d16',
  wall: '#4a2f22',
  wallLight: '#6b4630',
  floor: '#3a241a',
  floorBoard: '#54331f',
  amber: '#ffb347',
  amberBright: '#ffd98a',
  ember: '#ff7a2e',
  teal: '#1d4b55',
  tealDark: '#0f2e36',
  rain: '#9fd8e8',
  cream: '#f6ead2',
  ink: '#241610',
  red: '#c0392b',
  gold: '#d9a441',
};

// Where the floor the player walks on starts, and where the dialogue box and the
// inventory strip sit, in canvas pixels.
export const FLOOR_Y = 560;
export const DIALOGUE = { x: 40, y: 636, width: 1200, height: 84 };
export const INVENTORY = { x: 40, y: 728, width: 1200, height: 56, slot: 56 };

/** A hotspot the mouse can answer: an id, a label, a verb for the cursor, and a rect. */
export const HOTSPOTS = [
  { id: 'window', label: 'Rain window', verb: 'Look', x: 78, y: 128, width: 260, height: 300 },
  { id: 'cat', label: 'Sill cat', verb: 'Talk', x: 300, y: 330, width: 110, height: 96 },
  { id: 'brazier', label: 'Cold brazier', verb: 'Use', x: 560, y: 380, width: 170, height: 170 },
  { id: 'cabinet', label: 'Lantern cabinet', verb: 'Open', x: 980, y: 170, width: 190, height: 330 },
  { id: 'bo', label: 'Old Bo', verb: 'Talk', x: 830, y: 300, width: 120, height: 250 },
];

// Where Nara stands to use each hotspot (walk target, on the floor line):
// always beside the thing, never inside it, so the flames and the cabinet stay visible.
export const STAND_AT = {
  window: 300,
  cat: 340,
  brazier: 520,
  cabinet: 1190,
  bo: 800,
};

export const WALK_SPEED = 260; // canvas pixels per second
export const NARA_START_X = 470;
