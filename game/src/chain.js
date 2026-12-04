// chain.js — how one solved word grows the next link of the chain.
// A solved word hands its last two letters (the seed) to the next round.
// The player then picks one of three next skeletons:
//   - a PURE link: a word that starts with the seed itself (solid link);
//   - a LOOSE link: a word that starts with the seed's first letter only
//     (dashed link, used when pure followers run out);
//   - any unused word, only as a last resort.
// Within each group, candidates are ranked so the chain stays healthy:
// words whose own ending has many followers come first, then shorter words.
// The three cards are finally sorted short / medium / long, so the choice
// is always a real risk-reward decision: longer word, bigger bonus.
import { ALL_WORDS, seedOf, followersOf } from './words.js';

export const CHOICE_BONUS = { short: 0, medium: 25, long: 50 };

/** Rank candidates so the chain stays alive: many followers first, then short. */
export function rankChainCandidates(candidates, used) {
  return [...candidates].sort((a, b) => {
    const fa = followersOf(seedOf(a.word), used).length;
    const fb = followersOf(seedOf(b.word), used).length;
    if (fb !== fa) return fb - fa;
    return a.word.length - b.word.length;
  });
}

/**
 * Build the three next-word choices for a seed.
 * Returns [{ entry, pure, size, bonus }] with size short (<=4 letters),
 * medium (5-6) or long (7+). Pure followers fill the list first; loose
 * first-letter matches and then any unused word top it up to three.
 */
export function buildChainChoices(seed, used) {
  const pure = rankChainCandidates(followersOf(seed, used), used);
  const loose = rankChainCandidates(
    ALL_WORDS.filter((w) => !used.has(w.word) && !pure.includes(w) && w.word[0] === seed[0]),
    used,
  );
  const rest = rankChainCandidates(
    ALL_WORDS.filter((w) => !used.has(w.word) && !pure.includes(w) && !loose.includes(w)),
    used,
  );
  const picked = [];
  for (const entry of pure) picked.push({ entry, pure: true });
  for (const entry of loose) if (picked.length < 3) picked.push({ entry, pure: false });
  for (const entry of rest) if (picked.length < 3) picked.push({ entry, pure: false });
  const sized = picked.slice(0, 3).sort((a, b) => a.entry.word.length - b.entry.word.length);
  return sized.map((choice, index) => {
    const len = choice.entry.word.length;
    const size = len <= 4 ? 'short' : len <= 6 ? 'medium' : 'long';
    return { ...choice, size, bonus: CHOICE_BONUS[size], slot: index };
  });
}

/** Shuffle an array with the game's seeded random source. */
export function shuffleWith(random, items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * World 2 "Putaran": the skeleton's consonants, shuffled.
 * The player must unscramble them in their head and restore the vowels.
 * Falls back to the plain order when a word has fewer than two consonants.
 */
export function scrambledSkeleton(word, random) {
  const consonants = [...word].filter((ch) => !'AEIOU'.includes(ch));
  if (consonants.length < 2) return consonants;
  let shuffled = shuffleWith(random, consonants);
  let guard = 0;
  while (shuffled.join('') === consonants.join('') && guard < 10) {
    shuffled = shuffleWith(random, consonants);
    guard++;
  }
  return shuffled;
}

/**
 * World 3 "Simpang": find two unused words that share one letter, so they
 * can cross like a crossword. Prefers a shared consonant (a meatier cross),
 * then the longest pair. Returns { across, down, letter, acrossIndex, downIndex }
 * or null when no pair is left (the caller then falls back to a single word).
 */
export function findCrossPair(used, random) {
  const pool = ALL_WORDS.filter((w) => !used.has(w.word));
  const pairs = [];
  for (let i = 0; i < pool.length; i++) {
    for (let j = 0; j < pool.length; j++) {
      if (i === j) continue;
      const across = pool[i];
      const down = pool[j];
      const shared = [...across.word].filter((ch) => down.word.includes(ch));
      if (shared.length === 0) continue;
      const letter = shared.find((ch) => !'AEIOU'.includes(ch)) ?? shared[0];
      pairs.push({
        across,
        down,
        letter,
        acrossIndex: across.word.indexOf(letter),
        downIndex: down.word.indexOf(letter),
        score: (('AEIOU'.includes(letter) ? 0 : 2) + Math.min(across.word.length, down.word.length)),
      });
    }
  }
  if (pairs.length === 0) return null;
  pairs.sort((a, b) => b.score - a.score || a.across.word.localeCompare(b.across.word));
  const best = pairs.slice(0, Math.min(6, pairs.length));
  return best[Math.floor(random() * best.length)];
}

/** mulberry32: a tiny seeded random source, so shots and self-tests repeat. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random source from the clock, for real play (seeded only in tests/shots). */
export function clockRandom() {
  return Math.random;
}
