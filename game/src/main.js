// main.js — boots the game: one canvas, one state, one animation frame loop.
// Query flags steer it for testing and screenshots: ?shot=1|2|3 stages a
// scene and freezes it, ?selftest=1 plays the whole game headlessly and
// writes the verdict to window.__selftestResult. Both set window.__shotReady
// when the frame is safe to capture.
import { CANVAS_W, CANVAS_H } from './config.js';
import { newGame, tick } from './world.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { stagePlayShot, stageEndShot, runSelfTest } from './shots.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const state = newGame();
attachInput(canvas, state);

if (params.get('selftest') === '1') {
  // Headless full playthrough: the verdict lands on window for the harness,
  // and the final screen stays up behind it, exactly as a player sees it.
  const result = runSelfTest();
  window.__selftestResult = result;
  stageEndShot(state);
  drawGame(ctx, state);
  window.__shotReady = true;
} else if (params.get('shot') === '2') {
  stagePlayShot(state);
  drawGame(ctx, state);
  window.__shotReady = true;
} else if (params.get('shot') === '3') {
  stageEndShot(state);
  drawGame(ctx, state);
  window.__shotReady = true;
} else {
  // Live play: the clock only ticks while a round is in progress.
  let stamp0 = 0;
  function live(stamp) {
    const dt = stamp0 === 0 ? 0 : Math.min(0.1, (stamp - stamp0) / 1000);
    stamp0 = stamp;
    if (state.screen === 'play') tick(state, dt);
    drawGame(ctx, state);
    requestAnimationFrame(live);
  }
  requestAnimationFrame(live);
}
