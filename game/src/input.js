// Keyboard and pointer input. Letters type into the current word, Enter submits, Backspace
// takes a letter back, Escape clears the word, B arms the round's one BREAK, and Space starts
// or restarts. Rack tiles and word letters are clickable too, through one delegated listener
// each, so a click between two frames is never lost.
import { LETTER_VALUES } from './config.js';

export function createInput(rackEl, wordEl, handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (/^Key[A-Z]$/.test(event.code)) {
      handlers.onLetter(event.code.slice(3));
      event.preventDefault();
    } else if (event.code === 'Backspace') {
      handlers.onBackspace();
      event.preventDefault();
    } else if (event.code === 'Enter' || event.code === 'Space') {
      handlers.onEnter();
      event.preventDefault();
    } else if (event.code === 'Escape') {
      handlers.onEscape();
    } else if (event.code === 'KeyB') {
      handlers.onBreak();
    }
  });
  // Leaving the tab clears a half-typed wild assign rather than leaving it hanging.
  window.addEventListener('blur', () => handlers.onBlur());

  rackEl.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (tile) handlers.onTileClick(Number(tile.dataset.tile));
  });
  wordEl.addEventListener('click', (event) => {
    const letter = event.target.closest('[data-pos]');
    if (letter) handlers.onWordLetterClick(Number(letter.dataset.pos));
  });
  document.getElementById('btn-submit').addEventListener('click', () => handlers.onEnter());
  document.getElementById('btn-clear').addEventListener('click', () => handlers.onEscape());
  document.getElementById('btn-break').addEventListener('click', () => handlers.onBreak());
  document.getElementById('btn-start').addEventListener('click', () => handlers.onConfirm());
  document.getElementById('btn-again').addEventListener('click', () => handlers.onConfirm());
}

/** The points printed under a rack tile's letter. */
export function tileValue(letter) {
  return letter === '★' ? '★' : LETTER_VALUES[letter] ?? 1;
}
