// game.js — the state machine of Pencuri Vokal: Rantai Kata.
// One game is 12 rounds in 3 worlds. Each round the player restores the
// vowels a thief stole from an Indonesian word; the solved word's last two
// letters seed the next link, and the player picks the next skeleton from
// three cards (short/safe, medium, long/risky). Every typed letter lights
// up green or red at once; a wrong letter costs one of 3 lives for the word.
// World 1 "Jejak" (rounds 1-4): restore vowels, 25 s.
// World 2 "Putaran" (rounds 5-8): the skeleton is shuffled first, 20 s.
// World 3 "Simpang" (rounds 9-12): two skeletons cross on one shared
// letter; solve both, the crossing letter must match, 15 s per word.
import { ALL_WORDS, skeletonOf, seedOf } from './words.js';
import { buildChainChoices, scrambledSkeleton, findCrossPair, seededRandom, clockRandom } from './chain.js';

export const TOTAL_ROUNDS = 12;
export const WORLD_NAMES = ['Jejak', 'Putaran', 'Simpang'];
export const WORLD_TIMERS = [25, 20, 15];
export const WORLD_RULES = [
  'Kembalikan vokalnya. 25 detik.',
  'Kerangka DIACAK — urai dulu, baru kembalikan vokalnya. 20 detik.',
  'Dua kata BERSILANG pada satu huruf. 15 detik tiap kata.',
];
export const HINT_COST = 15;
export const LIVES_PER_WORD = 3;

/** Which world a round belongs to (0, 1 or 2). */
export function worldOfRound(round) {
  return round <= 4 ? 0 : round <= 8 ? 1 : 2;
}

/** Fresh state. Pass a numeric seed for deterministic tests and shots. */
export function createGame(seed) {
  const random = seed === undefined ? clockRandom() : seededRandom(seed);
  return {
    phase: 'howto',
    round: 0,
    world: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solvedCount: 0,
    failedCount: 0,
    chain: [],
    used: new Set(),
    random,
    current: null,
    choices: null,
    lastSeed: null,
    lastPure: true,
    message: '',
    finished: false,
    cross: null,
  };
}

/** Start a game: the opening word is played at once; choices come after it. */
export function startGame(state) {
  const first = ALL_WORDS[Math.floor(state.random() * ALL_WORDS.length)];
  state.used.add(first.word);
  state.round = 1;
  state.world = 0;
  state.phase = 'play';
  state.lastSeed = null;
  beginWord(state, first, true, 0);
  state.message = 'Kata pembuka! Kembalikan vokal yang dicuri si Pencuri Vokal.';
  return state;
}

/** Build the per-word play state for one chosen entry. */
export function beginWord(state, entry, pure, bonus) {
  const world = worldOfRound(state.round);
  const skeleton = skeletonOf(entry.word);
  const word = {
    entry,
    pure,
    bonus,
    world,
    skeleton,
    scrambled: world === 1 ? scrambledSkeleton(entry.word, state.random) : null,
    typed: Array(entry.word.length).fill(''),
    correct: Array(entry.word.length).fill(false),
    revealed: Array(entry.word.length).fill(false),
    lives: LIVES_PER_WORD,
    timeLeft: WORLD_TIMERS[world],
    hintsUsed: 0,
    solved: false,
    failed: false,
  };
  // Worlds 1 and 3 show the consonants; only the vowels are typed.
  // In world 2 the skeleton order is shuffled, so nothing is pre-filled.
  if (world !== 1) {
    entry.word.split('').forEach((ch, i) => {
      if (!'AEIOU'.includes(ch)) {
        word.typed[i] = ch;
        word.correct[i] = true;
        word.revealed[i] = true;
      }
    });
  }
  state.current = word;
  state.phase = 'play';
  state.message = world === 1
    ? 'Kerangka diacak! Urutkan dalam kepalamu, lalu ketik kata lengkapnya.'
    : 'Ketik huruf vokal yang dicuri — tiap huruf langsung menyala hijau atau merah.';
  return word;
}

/** The player picks a next-word card: start playing that word. */
export function chooseNext(state, choice) {
  state.used.add(choice.entry.word);
  beginWord(state, choice.entry, choice.pure, choice.bonus);
  return state;
}

/** The player picks a crossword pair in world 3: start the first of the two. */
export function beginCross(state, pair) {
  state.cross = {
    pair,
    across: makeCrossWord(state, pair.across, pair.acrossIndex),
    down: makeCrossWord(state, pair.down, pair.downIndex),
    active: 'across',
  };
  state.current = state.cross.across;
  state.phase = 'play';
  state.message = 'Dua kata bersilang! Huruf silang harus sama di kedua kata. Klik kata untuk berpindah.';
  return state;
}

function makeCrossWord(state, entry, crossIndex) {
  const word = beginWord(state, entry, true, 25);
  word.crossIndex = crossIndex;
  word.timeLeft = WORLD_TIMERS[2];
  return word;
}

/** Switch the active crossword word (across/down). */
export function switchCross(state) {
  if (!state.cross) return;
  state.cross.active = state.cross.active === 'across' ? 'down' : 'across';
  state.current = state.cross[state.cross.active];
}

/**
 * Type one letter into the current word. Returns 'ok' | 'wrong' | 'full' |
 * 'done' | 'ignored'. A wrong letter costs one life at once; a correct
 * letter lights green. Solving the last missing letter finishes the word.
 */
export function typeLetter(state, letter) {
  const word = state.current;
  if (!word || state.phase !== 'play' || word.solved || word.failed) return 'ignored';
  const ch = String(letter).toUpperCase();
  if (!/^[A-Z]$/.test(ch)) return 'ignored';
  const index = nextEmptySlot(word);
  if (index === -1) return 'full';
  word.typed[index] = ch;
  if (ch === word.entry.word[index]) {
    word.correct[index] = true;
    word.revealed[index] = true;
    syncCrossLetter(state, word, index);
    if (word.typed.every((t, i) => t === word.entry.word[i])) return finishWord(state, word, true);
    return 'ok';
  }
  word.correct[index] = false;
  word.lives -= 1;
  if (word.lives <= 0) return finishWord(state, word, false);
  return 'wrong';
}

/** First slot the player still has to fill (skips given letters and wrong ones). */
export function nextEmptySlot(word) {
  for (let i = 0; i < word.typed.length; i++) {
    if (!word.revealed[i] && word.typed[i] === '') return i;
  }
  return -1;
}

/** Erase the last typed-but-wrong letter (Backspace). */
export function eraseLetter(state) {
  const word = state.current;
  if (!word || state.phase !== 'play') return;
  for (let i = word.typed.length - 1; i >= 0; i--) {
    if (!word.revealed[i] && word.typed[i] !== '') {
      word.typed[i] = '';
      word.correct[i] = false;
      return;
    }
  }
}

/** Reveal one hidden vowel for 15 points. Returns the letter or null. */
export function useHint(state) {
  const word = state.current;
  if (!word || state.phase !== 'play' || word.solved || word.failed) return null;
  const hidden = word.entry.word.split('').map((ch, i) => ({ ch, i }))
    .filter(({ ch, i }) => 'AEIOU'.includes(ch) && !word.revealed[i]);
  if (hidden.length === 0) return null;
  const pick = hidden[Math.floor(state.random() * hidden.length)];
  word.typed[pick.i] = pick.ch;
  word.correct[pick.i] = true;
  word.revealed[pick.i] = true;
  word.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  syncCrossLetter(state, word, pick.i);
  if (word.typed.every((t, i) => t === word.entry.word[i])) finishWord(state, word, true);
  return pick.ch;
}

/** Keep the shared crossword tile identical in both words. */
export function syncCrossLetter(state, word, index) {
  if (!state.cross || word.crossIndex === undefined || index !== word.crossIndex) return;
  const other = word === state.cross.across ? state.cross.down : state.cross.across;
  other.typed[other.crossIndex] = word.typed[index];
  other.correct[other.crossIndex] = word.correct[index];
  other.revealed[other.crossIndex] = word.revealed[index];
}

/** One timer tick (100 ms steps are fed by main.js; timeLeft is in seconds). */
export function tickTimer(state, seconds) {
  const word = state.current;
  if (!word || state.phase !== 'play' || word.solved || word.failed) return;
  word.timeLeft = Math.max(0, word.timeLeft - seconds);
  if (word.timeLeft <= 0) finishWord(state, word, false);
}

/** Score for a solved word: base + length + time left, times the combo. */
export function wordScore(word, streak) {
  const base = 50 + word.entry.word.length * 10;
  const timeBonus = Math.round(word.timeLeft) * 2;
  const combo = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
  return (base + timeBonus + word.bonus) * combo;
}

/** Combo multiplier from the current streak. */
export function comboOf(streak) {
  return streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
}

/** A word ends solved or failed. Scores it, grows the chain, moves on. */
export function finishWord(state, word, solved) {
  word.solved = solved;
  word.failed = !solved;
  if (solved) {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.solvedCount += 1;
    state.score += wordScore(word, state.streak);
  } else {
    state.streak = 0;
    state.failedCount += 1;
  }
  // One chain link per round: a crossword pair counts as a single link
  // ("ACROSS x DOWN") whose seed comes from the word finished last.
  const pushLink = () => {
    state.chain.push({
      word: state.cross
        ? `${state.cross.across.entry.word} x ${state.cross.down.entry.word}`
        : word.entry.word,
      category: state.cross ? 'Simpang' : word.entry.category,
      pure: word.pure,
      bonus: word.bonus,
      failed: state.cross
        ? !(state.cross.across.solved && state.cross.down.solved)
        : !solved,
    });
    state.lastSeed = seedOf(word.entry.word);
    state.lastPure = word.pure;
  };
  // In world 3 the round only ends when both crossed words are resolved.
  if (state.cross) {
    const other = word === state.cross.across ? state.cross.down : state.cross.across;
    if (!other.solved && !other.failed) {
      state.cross.active = word === state.cross.across ? 'down' : 'across';
      state.current = state.cross[state.cross.active];
      state.message = solved
        ? `Satu kata silang terpecahkan! Sekarang kata ${state.cross.active === 'across' ? 'mendatar' : 'menurun'}.`
        : 'Waktu kata ini habis. Coba kata silang satunya!';
      return 'cross-continue';
    }
    pushLink();
    state.cross = null;
  } else {
    pushLink();
  }
  return advanceRound(state);
}

/** Move to the next round: choices, a crossword, or the end screen. */
export function advanceRound(state) {
  if (state.round >= TOTAL_ROUNDS) return endGame(state);
  state.round += 1;
  state.world = worldOfRound(state.round);
  if (state.world === 2) {
    const pair = findCrossPair(state.used, state.random);
    if (pair) {
      state.used.add(pair.across.word);
      state.used.add(pair.down.word);
      state.phase = 'cross-intro';
      state.crossPair = pair;
      state.message = 'Dunia 3: SIMPANG — dua kata bersilang pada satu huruf!';
      return 'cross-intro';
    }
  }
  state.phase = 'choose';
  state.choices = buildChainChoices(state.lastSeed, state.used);
  state.message = `Benih rantai: "${state.lastSeed}" — pilih kerangka berikutmu!`;
  return 'choose';
}

/** The game ends after round 12: the full chain and the final score. */
export function endGame(state) {
  state.phase = 'end';
  state.finished = true;
  state.current = null;
  state.message = 'Rantai lengkap! Si Pencuri Vokal berhasil kau tangkap.';
  return 'end';
}

/** Start over with the same random source (R key / "Main lagi"). */
export function restartGame(state) {
  const seed = state.seed;
  const fresh = createGame(seed === null || seed === undefined ? undefined : seed);
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, fresh);
  startGame(state);
  return state;
}

/** A small deterministic snapshot, for the headless self-test. */
export function snapshotGame(state) {
  return JSON.stringify({
    round: state.round,
    phase: state.phase,
    score: state.score,
    streak: state.streak,
    solved: state.solvedCount,
    failed: state.failedCount,
    chain: state.chain.map((c) => c.word),
    finished: state.finished,
  });
}
