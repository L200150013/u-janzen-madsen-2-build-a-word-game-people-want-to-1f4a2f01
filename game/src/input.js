// input.js — mouse and keyboard, translated into game actions.
// The renderer owns the button rectangles; this file asks it where they are
// and turns a click or a key press into startGame / guessVowel / restart.
import { guessVowel, startGame, newGame } from './world.js';
import { VOWELS } from './config.js';

// Button hit zones, written by render.js every frame it draws them.
export const zones = {
  start: null,
  again: null,
  vowels: [null, null, null, null, null],
};

function inside(zone, x, y) {
  return !!zone && x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h;
}

// A click (or tap) at canvas coordinates (x, y).
export function clickAt(state, x, y) {
  if (state.screen === 'title') {
    if (inside(zones.start, x, y)) startGame(state);
    return;
  }
  if (state.screen === 'end') {
    if (inside(zones.again, x, y)) {
      const fresh = newGame();
      startGame(fresh);
      Object.assign(state, fresh);
    }
    return;
  }
  for (let i = 0; i < VOWELS.length; i += 1) {
    if (inside(zones.vowels[i], x, y)) {
      guessVowel(state, VOWELS[i]);
      return;
    }
  }
}

// A key press: Enter starts or restarts, A/E/I/O/U pick a vowel.
export function keyPressed(state, key) {
  const upper = key.toUpperCase();
  if (state.screen === 'title' && (upper === 'ENTER' || upper === ' ')) {
    startGame(state);
    return;
  }
  if (state.screen === 'end' && upper === 'ENTER') {
    const fresh = newGame();
    startGame(fresh);
    Object.assign(state, fresh);
    return;
  }
  if (state.screen === 'play' && VOWELS.includes(upper)) {
    guessVowel(state, upper);
  }
}

// Wire a canvas element to the state: clicks and keys flow through here.
export function attachInput(canvas, state) {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    clickAt(state, (event.clientX - rect.left) * scaleX, (event.clientY - rect.top) * scaleY);
  });
  window.addEventListener('keydown', (event) => {
    if (['A', 'E', 'I', 'O', 'U', 'Enter', ' '].includes(event.key)) {
      keyPressed(state, event.key === ' ' ? ' ' : event.key);
      event.preventDefault();
    }
  });
}
