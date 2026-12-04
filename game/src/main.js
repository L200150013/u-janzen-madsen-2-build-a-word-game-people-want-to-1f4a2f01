// Pengikat "Pencuri Vokal: Buruan Tiga Babak" — boot, input, dan detak waktu.
// Aturan tinggal di engine.js, tampilan di render.js; file ini hanya
// menghubungkan keduanya dengan DOM dan jam dinding.
import { guessVowel, newGame, seedFromQuery, startGame, tickSecond, useHint } from "./engine.js";
import { render } from "./render.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = seedFromQuery(location.search);
const game = newGame(seed);

// Detak waktu berbasis frame-delta: akumulasi waktu nyata, kurangi satu
// detik utuh tiap 1000 ms, jadi timer tidak meleset saat frame tersendat.
let lastTick = performance.now();
let carryMs = 0;

function frame(now) {
  if (game.phase === "play") {
    carryMs += now - lastTick;
    let changed = false;
    while (carryMs >= 1000) {
      carryMs -= 1000;
      if (tickSecond(game)) break; // waktu habis: ronde berganti
      changed = true;
    }
    if (changed) render(app, game);
  }
  lastTick = now;
  requestAnimationFrame(frame);
}

function act(action, value) {
  if (action === "start" || action === "restart") {
    startGame(game);
    carryMs = 0;
    lastTick = performance.now();
  } else if (action === "vowel") {
    guessVowel(game, value);
  } else if (action === "hint") {
    useHint(game);
  }
  render(app, game);
}

app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action], [data-vowel]");
  if (!target) return;
  if (target.dataset.vowel) act("vowel", target.dataset.vowel);
  else act(target.dataset.action);
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toUpperCase();
  if (game.phase === "start" && key === "ENTER") return act("start");
  if (game.phase === "end" && key === "ENTER") return act("restart");
  if (game.phase === "play" && ["A", "E", "I", "O", "U"].includes(key)) {
    return act("vowel", key);
  }
  if (game.phase === "play" && key === "H") return act("hint");
});

// Preset screenshot deterministik (?shot=1|2|3) — keadaan yang sama dari seed
// yang sama, tanpa menunggu input atau timer berjalan.
function applyShot(shot) {
  if (shot === "2") {
    // Tengah permainan: dua ronde pertama selesai sempurna, ronde ketiga
    // sudah terisi satu vokal benar — papan menunjukkan ubin hijau, kombo,
    // dan umpan balik BENAR! di jalurnya sendiri.
    startGame(game);
    while (game.phase === "play" && game.rounds[game.roundIndex].roundNo < 3) {
      const round = game.rounds[game.roundIndex];
      const pos = round.slots[game.slotIndex];
      guessVowel(game, round.entry.word[pos]);
    }
    if (game.phase === "play") {
      const round = game.rounds[game.roundIndex];
      const pos = round.slots[game.slotIndex];
      guessVowel(game, round.entry.word[pos]);
      game.timeLeft = 14;
    }
  } else if (shot === "3") {
    // Akhir permainan: semua 12 ronde dimainkan sempurna lewat mesin yang
    // sama dengan yang dipakai pemain — skor dan gelar di layar adalah hasil
    // nyata, bukan angka tempelan.
    startGame(game);
    let guard = 0;
    while (game.phase === "play" && guard < 500) {
      guard += 1;
      const round = game.rounds[game.roundIndex];
      const pos = round.slots[game.slotIndex];
      if (pos === undefined) break;
      guessVowel(game, round.entry.word[pos]);
    }
  }
  // shot=1 (atau tanpa ?shot) membiarkan layar awal apa adanya.
}

const shot = params.get("shot");
if (shot) {
  applyShot(shot);
  render(app, game);
  window.__shotReady = true; // alat tangkap layar menunggu bendera ini
} else {
  render(app, game);
  requestAnimationFrame(frame);
}

// Self-test di browser (?selftest=1): hasil simulasi sempurna diekspos agar
// alat uji bisa membacanya tanpa menebak-nebak dari DOM.
if (params.get("selftest") === "1") {
  import("./engine.js").then((engine) => {
    window.__selftest = engine.simulatePerfect(seed);
    window.__shotReady = true;
  });
}
