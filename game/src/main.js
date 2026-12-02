// Boot and the one loop: input is read as it arrives, the clock ticks in real time while a
// round runs, and the renderer paints what is there. The game moves between three screens:
// title, play and round over.
//
// ?seed=N fixes the bag shuffle. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { armBreak, clearWord, createGame, currentWord, endRound, removeLastLetter, startRound, submitWord, typeLetter } from './chain.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const state = createGame(createRandom(seed));
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each word.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    startRound(state);
    screen = SCREEN_PLAY;
    announce('Playing. First word, any letter. 12 seconds on the clock.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    announce(`Round over. Score ${state.score}. Best ${best}.`);
  }

  function playLetter(letter) {
    if (screen !== SCREEN_PLAY || state.over) return;
    if (state.assignWild >= 0) {
      const index = state.assignWild;
      state.assignWild = -1;
      if (typeLetter(state, letter, index)) announce(`Wild plays as ${letter}.`);
      return;
    }
    if (!typeLetter(state, letter)) {
      state.feedback = { kind: 'err', text: `${letter} — no ${letter} tile free on the rack` };
    }
  }

  function submit() {
    if (screen !== SCREEN_PLAY || state.over) return;
    const word = currentWord(state);
    const result = submitWord(state);
    if (result.ok) announce(`${word}. ${result.points} points, chain ${result.links}.`);
    else announce(`Rejected: ${result.error}.`);
    if (state.over) endGame();
  }

  createInput(document.getElementById('rack'), document.getElementById('word-display'), {
    onLetter(letter) { playLetter(letter); },
    onBackspace() {
      if (screen === SCREEN_PLAY && !state.over) removeLastLetter(state);
    },
    onEnter() {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else submit();
    },
    onEscape() {
      if (screen === SCREEN_PLAY && !state.over) clearWord(state);
    },
    onBreak() {
      if (screen === SCREEN_PLAY && !state.over && armBreak(state)) announce('Break armed.');
    },
    onConfirm() {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
    },
    onBlur() { state.assignWild = -1; },
    onTileClick(index) {
      if (screen !== SCREEN_PLAY || state.over) return;
      const tile = state.rack[index];
      if (!tile || tile.used) return;
      if (tile.wild) {
        state.assignWild = index;
        state.feedback = { kind: 'info', text: 'WILD ★ picked — type any letter and it plays as that letter.' };
        return;
      }
      playLetter(tile.letter);
    },
    onWordLetterClick(pos) {
      if (screen !== SCREEN_PLAY || state.over) return;
      while (state.current.length > pos) removeLastLetter(state);
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY && !state.over) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        endRound(state, 'time');
        endGame();
      }
    }
    renderer.draw(state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY && !state.over) {
      state.timeLeft = Math.max(state.timeLeft, 0);
    }
  });

  announce('Chainbreak. Press Space or click Start to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
