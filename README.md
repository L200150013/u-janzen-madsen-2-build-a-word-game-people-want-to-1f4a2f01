# Pencuri Vokal

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/L200150013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/L200150013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game that runs in desktop Chrome from its
own files — no install, no network.

## The game

A thief has stolen every vowel from Indonesian words. Each round shows a
word with only its consonants left, plus a category hint ("Hewan
peliharaan", "Buah kuning", ...). The player puts the vowels back, left to
right, by clicking the A E I O U buttons or pressing those keys.

- **10 rounds**, 25 seconds each. Finish a word before its clock runs out
  and the seconds left turn into bonus points.
- **Scoring:** a right vowel is +10, plus 2 more for every step of the
  current streak. A wrong vowel is −5 and breaks the streak.
- **End screen:** final score, words solved out of 10, best streak, and a
  title — Master Vokal, Detektif Kata, Pemburu Huruf, or Pemula Kata.

## Controls

- Mouse: click a vowel button, or the start / play-again buttons.
- Keyboard: A, E, I, O, U pick a vowel; Enter starts or restarts.

## Files

- `game/index.html` — the page; `game/src/main.js` boots the game.
- `game/src/world.js` — state, rounds, scoring (no drawing, no input).
- `game/src/render.js` — everything drawn on the 1280×720 canvas.
- `game/src/input.js` — mouse and keyboard, translated into game actions.
- `game/src/words.js` — the deck: 24 Indonesian words with hints.
- `game/src/random.js` — seeded shuffle, so the deck order is fixed.
- `game/src/shots.js` — staged screenshot scenes and the headless self-test.
- `game/src/config.js` — every tunable number in one place.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored `vendor/makefun-game.ts`.

## Run it

Serve `game/` with any static server and open `index.html`, or run the
hand-in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged with `?shot=1` (title), `?shot=2` (a round in
progress), `?shot=3` (final screen); `?selftest=1` plays all ten rounds
headlessly and reports the verdict on `window.__selftestResult`. The
self-test passes with a perfect game: score 1,130, 10/10 words solved,
best streak 21, final screen reached, 0 errors.

## License

MIT — see LICENSE.
