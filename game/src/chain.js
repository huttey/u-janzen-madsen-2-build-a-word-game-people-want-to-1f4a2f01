// The chain rules: the whole game in one file. Every word must start with the last letter
// of the previous word, use only rack letters, be 3+ letters and be in the word list. A valid
// word scores its letter values times the chain multiplier, refills the clock (which shrinks
// 0.5 s per link) and earns a WILD tile every 3-link chain. One BREAK a round ignores the
// chain rule. The round ends when the clock runs out or all 60 letters are played.
import { BAG_TOTAL, BREAKS_PER_ROUND, TIME_BASE, TIME_FLOOR, TIME_SHRINK, WILD_EVERY } from './config.js';
import { buildBag, drawRack, refillRack } from './rack.js';
import { chainMultiplier, formatMultiplier, scoreWord } from './scoring.js';
import { isWord } from './words.js';

/** A fresh game: nothing played yet, the bag shuffled, the rack dealt. */
export function createGame(random) {
  const state = {
    random,
    score: 0,
    chain: [],
    longestChain: 0,
    bestWord: null,
    rack: [],
    bag: buildBag(random),
    lettersUsed: 0,
    timeLeft: TIME_BASE,
    timeLimit: TIME_BASE,
    wilds: 0,
    breaks: BREAKS_PER_ROUND,
    breakArmed: false,
    assignWild: -1,
    current: [],
    feedback: { kind: 'info', text: 'Type or click letters to spell a word, then Enter.' },
    over: false,
    endReason: '',
    started: false,
  };
  state.rack = drawRack(state.bag, 7);
  return state;
}

/** Start (or restart) a round from a fresh game state. */
export function startRound(state) {
  const fresh = createGame(state.random);
  Object.assign(state, fresh);
  state.started = true;
  state.feedback = { kind: 'info', text: 'First word — any letter. 12.0 s on the clock.' };
}

/** Seconds on the clock for the next word, after `links` words played. */
export function timeLimitFor(links) {
  return Math.max(TIME_BASE - TIME_SHRINK * links, TIME_FLOOR);
}

/** The letter the next word must start with, or null when any letter goes. */
export function requiredStart(state) {
  if (state.chain.length === 0) return null;
  return state.chain[state.chain.length - 1].word.slice(-1).toUpperCase();
}

/** Letters still to play, of the round's 60. */
export function lettersLeft(state) {
  return BAG_TOTAL - state.lettersUsed;
}

/** The word the player has typed so far, as a string. */
export function currentWord(state) {
  return state.current.map((entry) => entry.letter).join('');
}

/**
 * Type one letter into the current word. Takes an unused rack tile with that letter; when
 * none is free, a WILD tile stands in as the letter. A forced tile index plays that tile
 * (the wild-assign route). Returns false when no tile can play the letter.
 */
export function typeLetter(state, letter, tileIndex) {
  const upper = letter.toUpperCase();
  let index = -1;
  if (tileIndex !== undefined && tileIndex >= 0 && tileIndex < state.rack.length && !state.rack[tileIndex].used) {
    index = tileIndex;
  } else {
    for (let at = 0; at < state.rack.length; at += 1) {
      if (!state.rack[at].used && !state.rack[at].wild && state.rack[at].letter === upper) { index = at; break; }
    }
    if (index === -1) {
      for (let at = 0; at < state.rack.length; at += 1) {
        if (!state.rack[at].used && state.rack[at].wild) { index = at; break; }
      }
    }
  }
  if (index === -1) return false;
  const tile = state.rack[index];
  tile.used = true;
  state.current.push({ tileIndex: index, letter: upper, wild: tile.wild });
  return true;
}

/** Take the last typed letter back onto the rack. */
export function removeLastLetter(state) {
  const entry = state.current.pop();
  if (!entry) return false;
  state.rack[entry.tileIndex].used = false;
  return true;
}

/** Clear the whole typed word back onto the rack. */
export function clearWord(state) {
  while (state.current.length > 0) removeLastLetter(state);
}

/** Arm the round's one BREAK: the next word may start with any letter. */
export function armBreak(state) {
  if (state.breaks <= 0 || state.breakArmed) return false;
  state.breakArmed = true;
  state.feedback = { kind: 'info', text: 'BREAK armed — your next word can start with ANY letter.' };
  return true;
}

/** Why a word cannot be played, or null when it can. */
export function wordError(state, word) {
  if (word.length < 3) return 'too short — words need 3+ letters';
  const required = requiredStart(state);
  if (required !== null && !state.breakArmed && word[0] !== required) return `must start with ${required}`;
  const counts = new Map();
  for (const entry of state.current) {
    if (!entry.wild) counts.set(entry.letter, (counts.get(entry.letter) ?? 0) + 1);
  }
  for (const [letter, count] of counts) {
    const onRack = state.rack.filter((tile) => !tile.wild && tile.letter === letter).length;
    if (count > onRack) return `letter not in rack: ${letter}`;
  }
  if (!isWord(word.toLowerCase())) return 'not in word list';
  return null;
}

/**
 * Play the typed word. On success the chain grows, the score, clock and rack update, and the
 * feedback banner names the points, the chain and the multiplier. On failure only the banner
 * changes, naming the exact reason.
 */
export function submitWord(state) {
  const word = currentWord(state);
  const error = wordError(state, word);
  if (error !== null) {
    state.feedback = { kind: 'err', text: `${word || '(empty)'} — ${error}` };
    return { ok: false, error };
  }
  const wasBreak = state.breakArmed;
  const links = state.chain.length + 1;
  const mult = chainMultiplier(links);
  const points = scoreWord(word, links);
  state.score += points;
  state.chain.push({ word, points, mult, break: wasBreak });
  if (links > state.longestChain) state.longestChain = links;
  if (state.bestWord === null || points > state.bestWord.points) state.bestWord = { word, points };
  state.breakArmed = false;
  if (wasBreak) state.breaks -= 1;
  state.lettersUsed += word.length;
  const wildEarned = links % WILD_EVERY === 0;
  const usedTiles = state.current.map((entry) => entry.tileIndex).sort((a, b) => b - a);
  for (const index of usedTiles) state.rack.splice(index, 1);
  state.current = [];
  if (wildEarned) {
    state.wilds += 1;
    state.rack.push({ letter: '★', wild: true, used: false });
  }
  refillRack(state);
  state.timeLimit = timeLimitFor(links);
  state.timeLeft = state.timeLimit;
  state.feedback = {
    kind: 'ok',
    text: `+${points} pts · CHAIN ${links} · ${formatMultiplier(mult)}${wildEarned ? ' · WILD earned ★' : ''}${wasBreak ? ' · BREAK used' : ''}`,
  };
  if (state.bag.length === 0 && state.rack.length === 0) endRound(state, 'letters');
  return { ok: true, word, points, links, mult };
}

/** End the round: the clock ran out, or all 60 letters were played. */
export function endRound(state, reason) {
  state.over = true;
  state.endReason = reason;
  state.timeLeft = 0;
  state.feedback = {
    kind: 'info',
    text: reason === 'letters'
      ? 'All 60 letters played — round over.'
      : 'Time up — round over.',
  };
}
