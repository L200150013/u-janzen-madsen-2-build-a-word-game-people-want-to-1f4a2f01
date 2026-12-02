// world.js — the whole game state: title screen, ten rounds of play, and the
// final score screen. No drawing here, no input here: this file only decides
// what happens when the player picks a vowel, when the clock runs out, and
// when a word is finished. The timer is driven by frame deltas, never by
// the wall clock, so a staged scene can freeze it at any value.
import {
  ROUNDS_PER_GAME,
  SECONDS_PER_ROUND,
  POINTS_PER_VOWEL,
  POINTS_PER_STREAK_STEP,
  PENALTY_WRONG_VOWEL,
  POINTS_PER_SECOND_LEFT,
  DECK_SEED,
  RANKS,
} from './config.js';
import { playableWords } from './words.js';
import { shuffleDeck } from './random.js';

export const VOWEL_SET = new Set(['A', 'E', 'I', 'O', 'U']);

// A fresh game: deck shuffled from the fixed seed, score zero, title showing.
export function newGame() {
  const deck = shuffleDeck(playableWords(), DECK_SEED).slice(0, ROUNDS_PER_GAME);
  return {
    screen: 'title',
    deck,
    round: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    wordsSolved: 0,
    timeLeft: SECONDS_PER_ROUND,
    // One slot per letter of the current word: null while its vowel is stolen,
    // the letter itself once restored. Consonants start filled.
    slots: [],
    // The most recent feedback, for the play screen to flash: 'right' | 'wrong'.
    lastGuess: null,
    lastGuessAt: 0,
    // Seconds the clock has ticked in this round; staged shots set it by hand.
    roundAge: 0,
    // The word just finished, kept so the end panel can name it.
    finishedWord: null,
    // True once the player has solved the word and the round is closing.
    wordDone: false,
    // Countdown after a word is solved before the next round starts.
    closeIn: 0,
  };
}

// Open the current round's word: consonants in place, vowels blank.
export function openRound(state) {
  const entry = state.deck[state.round];
  state.slots = entry.word.split('').map((letter) => (VOWEL_SET.has(letter) ? null : letter));
  state.timeLeft = SECONDS_PER_ROUND;
  state.roundAge = 0;
  state.lastGuess = null;
  state.wordDone = false;
  state.finishedWord = null;
  state.closeIn = 0;
}

export function startGame(state) {
  state.screen = 'play';
  state.round = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.wordsSolved = 0;
  openRound(state);
}

// The next stolen vowel slot, scanning left to right; -1 when none is left.
export function nextBlank(state) {
  return state.slots.findIndex((slot) => slot === null);
}

// The player picks a vowel for the next blank slot.
export function guessVowel(state, vowel) {
  if (state.screen !== 'play' || state.wordDone) return 'ignored';
  const blank = nextBlank(state);
  if (blank < 0) return 'ignored';
  const entry = state.deck[state.round];
  const wanted = entry.word[blank];
  state.lastGuess = vowel === wanted ? 'right' : 'wrong';
  state.lastGuessAt = state.roundAge;
  if (vowel !== wanted) {
    state.score = Math.max(0, state.score - PENALTY_WRONG_VOWEL);
    state.streak = 0;
    return 'wrong';
  }
  state.slots[blank] = vowel;
  state.streak += 1;
  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  state.score += POINTS_PER_VOWEL + (state.streak - 1) * POINTS_PER_STREAK_STEP;
  if (nextBlank(state) < 0) {
    state.wordDone = true;
    state.finishedWord = entry.word;
    state.wordsSolved += 1;
    state.score += Math.ceil(state.timeLeft) * POINTS_PER_SECOND_LEFT;
    state.closeIn = 1.6;
  }
  return 'right';
}

// Advance the clock by dt seconds. A solved word waits out its closing
// beat, then the next round opens; an unsolved word whose clock hits zero
// is revealed and the game moves on without its points.
export function tick(state, dt) {
  if (state.screen !== 'play') return;
  state.roundAge += dt;
  if (state.wordDone) {
    state.closeIn -= dt;
    if (state.closeIn <= 0) advanceRound(state);
    return;
  }
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    const entry = state.deck[state.round];
    state.slots = entry.word.split('');
    state.finishedWord = entry.word;
    state.wordDone = true;
    // A timed-out word breaks the streak: the thief got away with it.
    state.streak = 0;
    state.closeIn = 1.6;
  }
}

function advanceRound(state) {
  if (state.round + 1 >= ROUNDS_PER_GAME) {
    state.screen = 'end';
    return;
  }
  state.round += 1;
  openRound(state);
}

// The title the final screen awards for a score.
export function rankFor(score) {
  for (const rank of RANKS) {
    if (score >= rank.min) return rank;
  }
  return RANKS[RANKS.length - 1];
}

// The word the player is rebuilding right now, blanks shown as '_'.
export function currentDisplay(state) {
  return state.slots.map((slot) => slot ?? '_').join('');
}
