// shots.js — fixed, deterministic states for screenshots and self-tests.
// Every preset drives the real game functions (startGame, chooseNext,
// typeLetter, beginCross) with a seeded random source, so a screenshot
// shows a genuine position, never a mock. The self-test plays the same
// way headlessly, twice, and demands identical results.
import { createGame, startGame, chooseNext, typeLetter, eraseLetter, beginCross, snapshotGame, TOTAL_ROUNDS } from './game.js';

/** Type every still-hidden letter of the current word, in order. */
export function solveCurrentWord(state) {
  const word = state.current;
  if (!word) return;
  // Clear any wrong letters first (Backspace), then type the missing ones.
  for (let i = word.typed.length - 1; i >= 0; i--) {
    if (!word.revealed[i] && word.typed[i] !== '') eraseLetter(state);
  }
  word.entry.word.split('').forEach((ch, i) => {
    if (!word.revealed[i]) typeLetter(state, ch);
  });
}

/** Solve the current word, then pick the medium card for the next round. */
export function solveRoundAndPickMedium(state) {
  solveCurrentWord(state);
  if (state.phase === 'choose' && state.choices) chooseNext(state, state.choices[1]);
}

/** Solve a crossword round completely (across, then down). */
export function solveCrossRound(state) {
  if (state.phase === 'cross-intro') beginCross(state, state.crossPair);
  solveCurrentWord(state);
  solveCurrentWord(state);
}

/** Drive a fresh seeded game to the start of the given round (1-based). */
export function driveToRound(state, targetRound) {
  startGame(state);
  while (state.round < targetRound && state.phase !== 'end') {
    if (state.phase === 'cross-intro') { solveCrossRound(state); continue; }
    if (state.phase === 'play') { solveRoundAndPickMedium(state); continue; }
    if (state.phase === 'choose' && state.choices) { chooseNext(state, state.choices[1]); continue; }
    break;
  }
  return state;
}

/** Render one named screenshot state onto a fresh seeded game. */
export function applyShotPreset(state, shot) {
  if (shot === 'start') {
    // Cover: the how-to screen with the rules, the twist and the first skeleton.
    state.phase = 'howto';
    state.message = 'Baca aturannya, lalu mulai berburu!';
    return state;
  }
  if (shot === 'play') {
    // Mid-game: world 2 "Putaran", round 5, a 4-word chain, combo x2,
    // two letters right, one wrong and red, timer frozen at 14 s.
    driveToRound(state, 5);
    const word = state.current;
    if (word && state.phase === 'play') {
      const letters = word.entry.word.split('');
      typeLetter(state, letters[0]);
      typeLetter(state, letters[1]);
      typeLetter(state, 'X');
      typeLetter(state, letters[3]);
      word.timeLeft = 14;
      state.message = 'Satu huruf salah — merah! Nyawa berkurang satu. Terus ketik!';
    }
    return state;
  }
  if (shot === 'choices') {
    // The choice screen: after 5 solved words, the seed and the three
    // next-skeleton cards (safe / medium / risky) with their bonuses.
    driveToRound(state, 5);
    solveCurrentWord(state);
    state.message = 'Pilih kerangka berikutmu — panjang berarti lebih banyak poin!';
    return state;
  }
  if (shot === 'cross') {
    // World 3 "Simpang": round 9, the crossword pair, across half solved.
    driveToRound(state, 9);
    if (state.phase === 'cross-intro') beginCross(state, state.crossPair);
    const word = state.current;
    if (word && state.phase === 'play') {
      word.entry.word.split('').forEach((ch, i) => {
        if (i < 3 && !word.revealed[i]) typeLetter(state, ch);
      });
      word.timeLeft = 11;
      if (state.cross) state.cross.down.timeLeft = 15;
      state.message = 'Huruf silang harus sama di kedua kata — perhatikan tile emasnya!';
    }
    return state;
  }
  if (shot === 'end') {
    // The end screen: a complete 12-link chain and the final score.
    driveToRound(state, TOTAL_ROUNDS);
    while (state.phase !== 'end') {
      if (state.phase === 'cross-intro') { solveCrossRound(state); continue; }
      if (state.phase === 'play') { solveRoundAndPickMedium(state); continue; }
      if (state.phase === 'choose' && state.choices) { chooseNext(state, state.choices[1]); continue; }
      break;
    }
    return state;
  }
  return state;
}

/**
 * Headless self-test (?selftest=1). Plays a full game twice from the same
 * seed and demands: at least 2 words solved, the chain grew, the score
 * moved, a wrong letter costs a life, and both runs are byte-identical.
 * Returns { passed, detail, ... } for main.js to print and title.
 */
export function runSelfTest(seed) {
  const errors = [];
  const runOnce = () => {
    const state = createGame(seed);
    startGame(state);
    // A wrong letter must cost exactly one life, immediately.
    const firstWord = state.current;
    const livesBefore = firstWord.lives;
    typeLetter(state, 'X');
    const wrongCostsLife = firstWord.lives === livesBefore - 1;
    // Clear the wrong letter, then solve two words.
    solveCurrentWord(state);
    const afterFirst = { solved: state.solvedCount, chain: state.chain.length, score: state.score };
    if (state.phase === 'choose' && state.choices) chooseNext(state, state.choices[1]);
    solveCurrentWord(state);
    const afterSecond = { solved: state.solvedCount, chain: state.chain.length, score: state.score };
    // Finish the whole game.
    let guard = 0;
    while (state.phase !== 'end' && guard < 40) {
      guard++;
      if (state.phase === 'cross-intro') { solveCrossRound(state); continue; }
      if (state.phase === 'play') { solveRoundAndPickMedium(state); continue; }
      if (state.phase === 'choose' && state.choices) { chooseNext(state, state.choices[1]); continue; }
      break;
    }
    return { state, afterFirst, afterSecond, wrongCostsLife, snapshot: snapshotGame(state) };
  };
  let first;
  let second;
  try {
    first = runOnce();
    second = runOnce();
  } catch (err) {
    errors.push(String(err && err.message ? err.message : err));
  }
  const checks = {
    noErrors: errors.length === 0,
    wrongCostsLife: Boolean(first && first.wrongCostsLife),
    twoWordsSolved: Boolean(first && first.afterSecond.solved >= 2),
    chainGrew: Boolean(first && first.afterSecond.chain >= 2),
    scoreMoved: Boolean(first && first.afterSecond.score > 0),
    gameFinished: Boolean(first && first.state.finished && first.state.phase === 'end'),
    chainComplete: Boolean(first && first.state.chain.length === 12),
    deterministic: Boolean(first && second && first.snapshot === second.snapshot),
  };
  const passed = Object.values(checks).every(Boolean);
  const detail = first
    ? `solved=${first.afterSecond.solved} chain=${first.afterSecond.chain} score=${first.afterSecond.score} finalScore=${first.state.score} finalChain=${first.state.chain.length} deterministic=${checks.deterministic}`
    : `error: ${errors.join('; ')}`;
  return { passed, detail, checks, errors };
}
