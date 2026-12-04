// main.js — boots Pencuri Vokal: Rantai Kata in the browser.
// Wires the state machine (game.js) to the DOM renderer (render.js),
// runs the round timer, and reads the keyboard. Two query modes exist
// for makers only: ?shot=start|play|cross|end&seed=N renders a fixed
// screenshot state, and ?selftest=1 plays the game headlessly and reports
// whether the chain grew, the score moved and nothing errored.
import { createGame, startGame, chooseNext, typeLetter, eraseLetter, useHint, tickTimer, restartGame, switchCross, beginCross, snapshotGame } from './game.js';
import { buildShell, renderGame } from './render.js';
import { applyShotPreset, runSelfTest } from './shots.js';
import { ALL_WORDS } from './words.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const seed = seedParam === null ? undefined : Number(seedParam) || 0;

const state = createGame(seed);
state.previewWord = ALL_WORDS[Math.floor(state.random() * ALL_WORDS.length)];
const shell = buildShell(document.getElementById('app'));
const statusEl = document.getElementById('status');
window.__game = state;
window.__shotReady = false;

function draw() {
  renderGame(shell, state);
  statusEl.textContent = state.message;
}

state.onStart = () => { startGame(state); draw(); };
state.onChoose = (slot) => {
  const choice = state.choices && state.choices[slot];
  if (choice) { chooseNext(state, choice); draw(); }
};
state.onCrossStart = () => { beginCross(state, state.crossPair); draw(); };
state.onHint = () => { useHint(state); draw(); };
state.onRestart = () => { restartGame(state); draw(); };

document.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    if (state.phase === 'end' || state.phase === 'howto') { restartGame(state); draw(); }
    return;
  }
  if (state.phase === 'howto' && (event.key === 'Enter' || event.key === ' ')) { startGame(state); draw(); return; }
  if (state.phase === 'choose' && ['1', '2', '3'].includes(event.key)) {
    state.onChoose(Number(event.key) - 1);
    return;
  }
  if (state.phase === 'cross-intro' && (event.key === 'Enter' || event.key === ' ')) { state.onCrossStart(); return; }
  if (state.phase !== 'play') return;
  if (event.key === 'Backspace') { eraseLetter(state); draw(); return; }
  if (event.key === 'h' || event.key === 'H') { useHint(state); draw(); return; }
  if (event.key === 'Tab') {
    event.preventDefault();
    if (state.cross) { switchCross(state); draw(); }
    return;
  }
  if (/^[a-zA-Z]$/.test(event.key)) { typeLetter(state, event.key); draw(); }
});

document.getElementById('app').addEventListener('click', (event) => {
  const side = event.target.closest('.cross-word');
  if (side && state.cross) {
    const want = side.dataset.side;
    if (want !== state.cross.active) { switchCross(state); draw(); }
  }
});

// The round timer: 100 ms ticks, but only while a word is being played
// (never on the how-to, choice or end screens, and never in shot mode).
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now();
  const elapsed = (now - lastTick) / 1000;
  lastTick = now;
  if (state.phase === 'play' && !params.has('shot') && !params.has('selftest')) {
    const before = state.phase;
    tickTimer(state, elapsed);
    if (state.phase !== before || state.current) draw();
  }
}, 100);

// Screenshot and self-test modes: deterministic states, no timer.
if (params.has('shot')) {
  applyShotPreset(state, params.get('shot'));
  draw();
  window.__shotReady = true;
} else if (params.has('selftest')) {
  const result = runSelfTest(seed ?? 7);
  document.title = result.passed ? `SELFTEST PASS ${result.detail}` : `SELFTEST FAIL ${result.detail}`;
  const report = document.createElement('pre');
  report.id = 'selftest';
  report.textContent = JSON.stringify(result, null, 2);
  document.body.appendChild(report);
  draw();
  window.__shotReady = true;
} else {
  draw();
  window.__shotReady = true;
}
