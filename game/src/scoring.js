// Scoring: letter values by rarity, times the chain multiplier. The multiplier grows half
// a step per link (x1.0, x1.5, x2.0, ...) and caps at x5.0, so a long chain is where the big
// points live.
import { LETTER_VALUES, MULT_CAP, MULT_STEP } from './config.js';

/** The value of one letter, by rarity. */
export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

/** The multiplier for a word that makes the chain `links` long. */
export function chainMultiplier(links) {
  return Math.min(1 + MULT_STEP * (links - 1), MULT_CAP);
}

/** Points for `word` as the chain's `links`-th word: letter values times the multiplier. */
export function scoreWord(word, links) {
  let sum = 0;
  for (const letter of word) sum += letterValue(letter);
  return Math.round(sum * chainMultiplier(links));
}

/** A multiplier as the HUD shows it: x2.5. */
export function formatMultiplier(mult) {
  return `×${mult.toFixed(1)}`;
}
