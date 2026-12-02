// Every tuning number and colour in one place. The playfield is a fixed 1280x480 logical
// area: the screenshots are 1280x480, so the frame fills edge to edge with no letterbox.

export const FIELD = { width: 1280, height: 480 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Rack size, and how many letters one round deals in total. */
export const RACK_SIZE = 7;
export const BAG_TOTAL = 60;

/** Seconds on the clock for a word: 12 to start, 0.5 s less per chain link, never under 6. */
export const TIME_BASE = 12;
export const TIME_SHRINK = 0.5;
export const TIME_FLOOR = 6;

/** Chain multiplier: x1.0 on the first word, +0.5 per link after it, capped at x5.0. */
export const MULT_STEP = 0.5;
export const MULT_CAP = 5.0;

/** A WILD tile is earned every 3-link chain; one BREAK per round ignores the chain rule. */
export const WILD_EVERY = 3;
export const BREAKS_PER_ROUND = 1;

/** Letter values by rarity: common letters are cheap, rare letters pay. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** The bag: how many of each letter a round deals (60 in all). */
export const BAG_COUNTS = {
  A: 5, B: 1, C: 1, D: 2, E: 6, F: 1, G: 2, H: 1, I: 6, J: 1, K: 1, L: 3, M: 1,
  N: 4, O: 5, P: 1, Q: 1, R: 4, S: 3, T: 4, U: 3, V: 1, W: 1, Y: 1, Z: 1,
};

export const PALETTE = {
  backdrop: '#0f181f',
  panel: '#1b2836',
  panelEdge: '#2c3f52',
  text: '#eef1f5',
  muted: '#93a1b3',
  accent: '#f2c94c',
  good: '#4ade80',
  bad: '#e5534b',
  tile: '#24384c',
  tileUsed: '#16222e',
  wild: '#b388ff',
  break: '#ff9f43',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'chainbreak.best';
