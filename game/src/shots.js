// shots.js — staged scenes for the screenshots and the headless self-test.
// Every scene is built by playing the real game logic (startGame, guessVowel,
// tick) and then freezing the clock, so a screenshot shows a genuine state
// of the game, never a painted fake. ?shot=1 is the title, ?shot=2 a round
// in progress, ?shot=3 the final screen. ?selftest=1 plays all ten rounds
// with the right vowels and reports whether the game finishes cleanly.
import { newGame, startGame, guessVowel, tick } from './world.js';

// Stage the play shot: third round, word half restored, one right guess
// flashing, clock frozen mid-round, streak alive.
export function stagePlayShot(state) {
  startGame(state);
  // Play round one and two out in full so the shot lands on round three.
  for (let round = 0; round < 2; round += 1) {
    const entry = state.deck[state.round];
    for (const letter of entry.word) {
      if ('AEIOU'.includes(letter)) guessVowel(state, letter);
    }
    state.closeIn = 0;
    tick(state, 0.01);
    tick(state, 0.01);
  }
  // Round three: restore some vowels but always leave at least one stolen,
  // so the shot shows a word in progress, never a finished one.
  const entry = state.deck[state.round];
  const vowelCount = entry.word.split('').filter((letter) => 'AEIOU'.includes(letter)).length;
  const toRestore = Math.max(1, Math.min(2, vowelCount - 1));
  let restored = 0;
  for (const letter of entry.word) {
    if ('AEIOU'.includes(letter)) {
      if (restored < toRestore) {
        guessVowel(state, letter);
        restored += 1;
      } else break;
    }
  }
  state.timeLeft = 14;
  state.roundAge = 11;
  state.lastGuess = 'right';
  state.lastGuessAt = state.roundAge - 0.3;
}

// Stage the end shot: play the whole game, then leave the final screen up.
export function stageEndShot(state) {
  startGame(state);
  for (let round = 0; round < 10; round += 1) {
    const entry = state.deck[state.round];
    for (const letter of entry.word) {
      if ('AEIOU'.includes(letter)) guessVowel(state, letter);
    }
    state.closeIn = 0;
    tick(state, 0.01);
    tick(state, 0.01);
  }
}

// Play the game from the title to the final screen using only correct
// vowels. Returns a small report the harness (and ?selftest=1) can read.
export function runSelfTest() {
  const state = newGame();
  const log = [];
  try {
    startGame(state);
    for (let round = 0; round < 10; round += 1) {
      const entry = state.deck[state.round];
      if (state.screen !== 'play') {
        log.push(`round ${round + 1}: left play early (screen=${state.screen})`);
        break;
      }
      for (const letter of entry.word) {
        if ('AEIOU'.includes(letter)) {
          const verdict = guessVowel(state, letter);
          if (verdict !== 'right') log.push(`round ${round + 1}: vowel ${letter} rejected`);
        }
      }
      if (!state.wordDone) log.push(`round ${round + 1}: word not done after all vowels`);
      state.closeIn = 0;
      tick(state, 0.01);
      tick(state, 0.01);
    }
    if (state.screen !== 'end') log.push(`game did not reach the end screen (screen=${state.screen})`);
    return {
      passed: log.length === 0,
      score: state.score,
      wordsSolved: state.wordsSolved,
      bestStreak: state.bestStreak,
      screen: state.screen,
      errors: log,
    };
  } catch (err) {
    return { passed: false, score: state.score, wordsSolved: state.wordsSolved, bestStreak: state.bestStreak, screen: state.screen, errors: [String(err)] };
  }
}
