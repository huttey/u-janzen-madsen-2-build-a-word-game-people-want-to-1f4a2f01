// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh game with a fixed seed and staged racks, so the frame is what a short game
// really looks like and the same seed always gives the same frame. The demo chain is
// CAT (5 pts x1.0) -> TIGER (9 pts x1.5) -> RABBIT (20 pts x2.0, WILD earned) -> TALE
// (10 pts x2.5): 44 points, chain 4, 42 letters left, 1 wild, 1 break.
import { endRound, startRound, submitWord, typeLetter } from './chain.js';
import { stageRack } from './rack.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Play the demo chain through the real validation and scoring, one staged rack per word. */
function playDemoChain(state) {
  const plays = [
    { rack: ['C', 'A', 'T', 'S', 'U', 'N', 'D'], word: 'CAT' },
    { rack: ['T', 'I', 'G', 'E', 'R', 'L', 'O'], word: 'TIGER' },
    { rack: ['R', 'A', 'B', 'B', 'I', 'T', 'E'], word: 'RABBIT' },
    { rack: ['T', 'A', 'L', 'E', 'S', 'T', 'O'], word: 'TALE' },
  ];
  for (const play of plays) {
    stageRack(state, play.rack);
    for (const letter of play.word) typeLetter(state, letter);
    const result = submitWord(state);
    if (!result.ok) throw new Error(`demo chain broke on ${play.word}: ${result.error}`);
  }
}

/** Stage the next word's first letters, typed but not yet submitted. */
function typeNextWord(state) {
  stageRack(state, ['E', 'A', 'R', 'T', 'H', 'S', 'N']);
  typeLetter(state, 'E');
  typeLetter(state, 'A');
  state.timeLeft = 9.5;
}

/**
 * Set `state` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, state) {
  startRound(state);
  playDemoChain(state);
  if (name === 'end') {
    endRound(state, 'time');
    return { screen: SCREEN_OVER, best: state.score };
  }
  typeNextWord(state);
  if (name === 'play') return { screen: SCREEN_PLAY, best: state.score };
  state.started = false;
  return { screen: SCREEN_TITLE, best: state.score };
}
