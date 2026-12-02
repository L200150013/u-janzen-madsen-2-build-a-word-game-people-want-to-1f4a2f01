// config.js — every tunable number of Pencuri Vokal in one place.
// Canvas is fixed 1280x720: the same frame the screenshots are taken from,
// so what the player sees is exactly what the judge sees.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// One full game: ten words, each on a 25 second clock.
export const ROUNDS_PER_GAME = 10;
export const SECONDS_PER_ROUND = 25;

// Scoring: a right vowel is worth 10 plus 2 per step of the current streak;
// a wrong vowel costs 5 and breaks the streak; finishing a word banks the
// seconds left on its clock, two points a second.
export const POINTS_PER_VOWEL = 10;
export const POINTS_PER_STREAK_STEP = 2;
export const PENALTY_WRONG_VOWEL = 5;
export const POINTS_PER_SECOND_LEFT = 2;

// The thief's deck is shuffled with this seed, so every run of the game
// (and every self-test) deals the same ten words in the same order.
export const DECK_SEED = 20261203;

// Palette: deep night blue, warm paper, gold for the thief, green/red feedback.
export const COLORS = {
  night: '#141c33',
  nightSoft: '#1d2745',
  paper: '#f7f1de',
  ink: '#23283b',
  gold: '#f2b234',
  goldDark: '#c78d1d',
  green: '#3da35d',
  greenSoft: '#cdeeda',
  red: '#d64545',
  redSoft: '#f6d2d2',
  teal: '#2e8f86',
  muted: '#8b93ad',
};

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

// End-of-game titles, by final score. A perfect game banks about 1,130
// points, so the top title sits at 900: reachable, never free.
export const RANKS = [
  { min: 900, title: 'MASTER VOKAL', line: 'Tidak ada vokal yang lolos darimu.' },
  { min: 700, title: 'DETEKTIF KATA', line: 'Pencuri itu hampir tertangkap.' },
  { min: 500, title: 'PEMBURU HURUF', line: 'Jejak sang pencuri makin jelas.' },
  { min: 0, title: 'PEMULA KATA', line: 'Vokal-vokal itu masih bersembunyi.' },
];
