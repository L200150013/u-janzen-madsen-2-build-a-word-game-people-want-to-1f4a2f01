// Mesin "Pencuri Vokal: Buruan Tiga Babak" — semua aturan dan skor tinggal di sini,
// tanpa menyentuh DOM. Render membaca state ini; input memanggil fungsi di sini.
//
// Aturan inti: pencuri mencuri semua vokal dari sebuah kata Indonesia. Pemain
// mengembalikan vokal itu satu per satu, dari kiri ke kanan, dengan menebak
// huruf yang tepat untuk slot yang sedang aktif.
//   - Vokal benar: +10 poin, dikali kombo (streak 3+ = x2, 6+ = x3).
//   - Vokal salah: -5 poin, streak putus, satu hati kata hilang.
//   - 3 hati kata habis: kata hangus, lanjut ke kata berikutnya tanpa bonus.
//   - Kata selesai: bonus sisa waktu (1 poin per detik tersisa).
//   - Hint "Buka 1 vokal": -15 poin, sekali per kata, membuka slot aktif.
//   - Ronde ke-4, ke-8, ke-12 adalah Kata Kilat: 10 detik, semua poin x2.
//   - 12 ronde dalam 3 babak; babak makin sulit (kata lebih panjang, waktu
//     lebih singkat). Skor akhir + gelar berdasarkan skor dan kata selesai.

import { WORDS_BY_ACT, vowelSlots } from "./words.js";

// RNG deterministik (mulberry32) agar permainan bisa diulang dari seed yang
// sama — dipakai self-test dan screenshot.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search || "");
  const raw = Number(params.get("seed"));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 20261204;
}

// Satu babak: nama, waktu per kata, dan berapa kata yang diambil dari bank.
export const ACTS = [
  { name: "Babak 1 — Jejak", seconds: 25, count: 4 },
  { name: "Babak 2 — Licin", seconds: 20, count: 4 },
  { name: "Babak 3 — Bayangan", seconds: 15, count: 4 },
];

export const ROUNDS_TOTAL = 12;
export const HEARTS_PER_WORD = 3;
export const HINT_COST = 15;
export const CORRECT_BASE = 10;
export const WRONG_COST = 5;

// Pengali kombo dari streak benar beruntun saat ini.
export function comboMultiplier(streak) {
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

// Gelar akhir dari skor dan jumlah kata yang berhasil diselesaikan.
export function rankTitle(score, solved) {
  if (solved >= 12 && score >= 1200) return "LEGEND PENCURI KATA";
  if (solved >= 10 && score >= 900) return "MASTER VOKAL";
  if (solved >= 8 && score >= 600) return "PEMBURU KATA";
  if (solved >= 5) return "PENJAGA VOKAL";
  return "PEMAGANG PENCURI";
}

// Susun 12 ronde: 4 kata acak tanpa ulang dari tiap babak.
export function buildRounds(rng) {
  const rounds = [];
  ACTS.forEach((act, actIndex) => {
    const pool = [...WORDS_BY_ACT[actIndex]];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    pool.slice(0, act.count).forEach((entry, k) => {
      const roundNo = actIndex * act.count + k + 1;
      rounds.push({
        roundNo,
        actIndex,
        actName: act.name,
        seconds: act.seconds,
        lightning: roundNo % 4 === 0,
        entry,
        slots: vowelSlots(entry.word),
      });
    });
  });
  return rounds;
}

// Keadaan satu permainan yang sedang berjalan.
export function newGame(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rounds: buildRounds(rng),
    roundIndex: 0,
    phase: "start", // start | play | end
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    failed: 0,
    hintsUsed: 0,
    correctGuesses: 0,
    wrongGuesses: 0,
    // Keadaan ronde aktif:
    slotIndex: 0, // slot vokal mana yang sedang ditebak
    filled: [], // huruf vokal yang sudah benar, per slot
    hearts: HEARTS_PER_WORD,
    hintUsedThisWord: false,
    timeLeft: ACTS[0].seconds,
    feedback: "", // "BENAR!" / "SALAH!" / "" — dibaca render
    feedbackGood: true,
    lastGain: 0, // poin dari aksi terakhir, untuk umpan balik "+20"
  };
}

export function currentRound(game) {
  return game.rounds[game.roundIndex];
}

export function secondsFor(game) {
  const round = currentRound(game);
  return round.lightning ? 10 : round.seconds;
}

export function startRound(game) {
  const round = currentRound(game);
  game.phase = "play";
  game.slotIndex = 0;
  game.filled = new Array(round.slots.length).fill("");
  game.hearts = HEARTS_PER_WORD;
  game.hintUsedThisWord = false;
  game.timeLeft = secondsFor(game);
  game.feedback = "";
  game.lastGain = 0;
}

export function startGame(game) {
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.solved = 0;
  game.failed = 0;
  game.hintsUsed = 0;
  game.correctGuesses = 0;
  game.wrongGuesses = 0;
  startRound(game);
}

// Poin satu tebakan benar: dasar x kombo, dan x2 lagi di ronde Kilat.
function pointsForCorrect(game) {
  const round = currentRound(game);
  let points = CORRECT_BASE * comboMultiplier(game.streak);
  if (round.lightning) points *= 2;
  return points;
}

// Tebak satu vokal untuk slot aktif. Mengembalikan "benar" | "salah" | "abaikan".
export function guessVowel(game, letter) {
  if (game.phase !== "play") return "abaikan";
  const round = currentRound(game);
  const slotPos = round.slots[game.slotIndex];
  if (slotPos === undefined) return "abaikan";
  const wanted = round.entry.word[slotPos];
  if (letter === wanted) {
    game.filled[game.slotIndex] = letter;
    game.slotIndex += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.correctGuesses += 1;
    const gain = pointsForCorrect(game);
    game.score += gain;
    game.lastGain = gain;
    game.feedback = `BENAR! +${gain}`;
    game.feedbackGood = true;
    if (game.slotIndex >= round.slots.length) finishWord(game, true);
    return "benar";
  }
  game.streak = 0;
  game.wrongGuesses += 1;
  game.score = Math.max(0, game.score - WRONG_COST);
  game.hearts -= 1;
  game.lastGain = -WRONG_COST;
  game.feedback = `SALAH! -${WRONG_COST}`;
  game.feedbackGood = false;
  if (game.hearts <= 0) finishWord(game, false);
  return "salah";
}

// Hint: buka slot aktif tanpa menebak. Sekali per kata, -15 poin.
export function useHint(game) {
  if (game.phase !== "play" || game.hintUsedThisWord) return false;
  const round = currentRound(game);
  const slotPos = round.slots[game.slotIndex];
  if (slotPos === undefined) return false;
  game.filled[game.slotIndex] = round.entry.word[slotPos];
  game.slotIndex += 1;
  game.hintUsedThisWord = true;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.lastGain = -HINT_COST;
  game.feedback = `HINT -${HINT_COST}: vokal dibuka`;
  game.feedbackGood = true;
  if (game.slotIndex >= round.slots.length) finishWord(game, true);
  return true;
}

function finishWord(game, solved) {
  let message;
  if (solved) {
    game.solved += 1;
    const bonus = Math.ceil(game.timeLeft);
    game.score += bonus;
    message = `KATA SELESAI! +${bonus} bonus waktu`;
  } else {
    game.failed += 1;
    message = "KATA HANGUS — pencuri kabur!";
  }
  game.roundIndex += 1;
  if (game.roundIndex >= game.rounds.length) {
    game.phase = "end";
    game.feedback = message;
    game.feedbackGood = solved;
  } else {
    startRound(game);
    // Pesan penyelesaian tetap terlihat di awal ronde berikutnya.
    game.feedback = message;
    game.feedbackGood = solved;
  }
}

// Detak waktu (dipanggil tiap detik, atau dengan frame-delta di main.js).
// Mengembalikan true bila waktu kata habis.
export function tickSecond(game) {
  if (game.phase !== "play") return false;
  game.timeLeft -= 1;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    finishWord(game, false);
    return true;
  }
  return false;
}

// Simulasi tanpa DOM untuk self-test: mainkan semua ronde dengan jawaban
// benar, lalu laporkan skor dan statistiknya.
export function simulatePerfect(seed) {
  const game = newGame(seed);
  startGame(game);
  while (game.phase === "play") {
    const round = currentRound(game);
    const slotPos = round.slots[game.slotIndex];
    guessVowel(game, round.entry.word[slotPos]);
  }
  return {
    score: game.score,
    solved: game.solved,
    failed: game.failed,
    correctGuesses: game.correctGuesses,
    wrongGuesses: game.wrongGuesses,
    bestStreak: game.bestStreak,
    title: rankTitle(game.score, game.solved),
  };
}
