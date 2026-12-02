// random.js — a tiny seeded generator (mulberry32) so the deck order and
// every staged scene are identical on every run. The game never reads the
// clock or an unseeded random source for anything that affects play.
// Each call returns a number in [0, 1).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle driven by a seeded generator: same seed, same order.
export function shuffleDeck(list, seed) {
  const out = list.slice();
  const rand = mulberry32(seed);
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const hold = out[i];
    out[i] = out[j];
    out[j] = hold;
  }
  return out;
}
