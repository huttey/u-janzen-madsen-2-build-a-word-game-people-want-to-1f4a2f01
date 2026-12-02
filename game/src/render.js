// Drawing only, into the page's DOM: the HUD, the rack, the typed word, the feedback banner,
// the chain history and the title / end panels. No state lives here; every number comes from
// the game state, so a screenshot shows exactly what a player sees.
import { currentWord, lettersLeft, requiredStart } from './chain.js';
import { chainMultiplier, formatMultiplier } from './scoring.js';
import { tileValue } from './input.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createRenderer() {
  const el = (id) => document.getElementById(id);
  const hud = {
    score: el('hud-score'),
    chain: el('hud-chain'),
    mult: el('hud-mult'),
    timer: el('hud-timer'),
    timerFill: el('timer-fill'),
    letters: el('hud-letters'),
    best: el('hud-best'),
    wild: el('hud-wild'),
    breaks: el('hud-break'),
  };
  const rule = el('next-rule');
  const wordDisplay = el('word-display');
  const feedback = el('feedback');
  const rackEl = el('rack');
  const historyEl = el('history');
  const titlePanel = el('title-panel');
  const endPanel = el('end-panel');
  const breakButton = el('btn-break');

  function drawRack(state) {
    let html = '';
    for (let index = 0; index < state.rack.length; index += 1) {
      const tile = state.rack[index];
      const classes = ['tile'];
      if (tile.wild) classes.push('wild');
      if (tile.used) classes.push('used');
      html += `<div class="${classes.join(' ')}" data-tile="${index}"><span class="letter">${tile.letter}</span><span class="value">${tileValue(tile.letter)}</span></div>`;
    }
    rackEl.innerHTML = html;
  }

  function drawWord(state) {
    let html = '';
    for (let pos = 0; pos < state.current.length; pos += 1) {
      const entry = state.current[pos];
      html += `<div class="word-letter${entry.wild ? ' wild' : ''}" data-pos="${pos}">${entry.letter}${entry.wild ? '<span class="wild-mark">★</span>' : ''}</div>`;
    }
    if (state.current.length === 0) html = '<div class="word-empty">type or click letters…</div>';
    wordDisplay.innerHTML = html;
  }

  function drawHistory(state) {
    const shown = state.chain.slice(-8).reverse();
    historyEl.innerHTML = shown.length === 0
      ? '<li class="history-empty">No words yet — play the first one.</li>'
      : shown.map((entry, at) => {
        const link = state.chain.length - at;
        return `<li><span class="history-link">${link}.</span> <b>${entry.word}</b> <span class="history-points">+${entry.points} pts · ${formatMultiplier(entry.mult)}${entry.break ? ' · BREAK' : ''}</span></li>`;
      }).join('');
  }

  function drawEnd(state, best) {
    el('end-words').textContent = String(state.chain.length);
    el('end-best-word').textContent = state.bestWord ? `${state.bestWord.word} · +${state.bestWord.points} pts` : '—';
    el('end-longest').textContent = String(state.longestChain);
    el('end-score').textContent = String(state.score);
    el('end-alltime').textContent = String(best);
    el('end-reason').textContent = state.endReason === 'letters'
      ? 'All 60 letters played.'
      : 'The clock ran out.';
  }

  /** Paint one frame: HUD, board, sidebar and the panel for the screen the game is on. */
  function draw(state, screen, best) {
    hud.score.textContent = String(state.score);
    hud.chain.textContent = String(state.chain.length);
    hud.mult.textContent = formatMultiplier(chainMultiplier(state.chain.length + 1));
    hud.timer.textContent = `${state.timeLeft.toFixed(1)}s`;
    const fraction = Math.max(0, Math.min(1, state.timeLeft / state.timeLimit));
    hud.timerFill.style.width = `${(fraction * 100).toFixed(1)}%`;
    hud.timerFill.className = fraction < 0.25 ? 'low' : '';
    hud.letters.textContent = `${lettersLeft(state)} / 60`;
    hud.best.textContent = state.bestWord ? `${state.bestWord.word} +${state.bestWord.points}` : '—';
    hud.wild.textContent = String(state.wilds);
    hud.breaks.textContent = String(state.breaks);
    breakButton.textContent = state.breakArmed ? 'BREAK ARMED' : `BREAK (B) ×${state.breaks}`;
    breakButton.disabled = state.breaks <= 0 || state.breakArmed;

    const required = requiredStart(state);
    rule.style.display = screen === SCREEN_TITLE ? 'none' : '';
    wordDisplay.style.display = screen === SCREEN_TITLE ? 'none' : '';
    rule.textContent = state.breakArmed
      ? 'BREAK ARMED — NEXT WORD CAN START WITH ANY LETTER'
      : required === null
        ? 'FIRST WORD — ANY LETTER GOES'
        : `NEXT WORD MUST START WITH ${required}`;
    rule.className = state.breakArmed ? 'break-armed' : '';

    drawWord(state);
    feedback.textContent = state.feedback.text;
    feedback.className = state.feedback.kind;
    drawRack(state);
    drawHistory(state);

    titlePanel.style.display = screen === SCREEN_TITLE ? 'flex' : 'none';
    endPanel.style.display = screen === SCREEN_OVER ? 'flex' : 'none';
    if (screen === SCREEN_OVER) drawEnd(state, best);
  }

  return { draw };
}
