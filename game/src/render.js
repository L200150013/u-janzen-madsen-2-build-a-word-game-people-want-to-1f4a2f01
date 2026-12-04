// Render "Pencuri Vokal: Buruan Tiga Babak" — mengubah state mesin menjadi DOM.
// Satu-satunya file yang menyentuh document; mesin (engine.js) tidak tahu
// soal tampilan, jadi aturan dan tampilan bisa diuji terpisah.
import { VOWELS, skeleton } from "./words.js";
import { ROUNDS_TOTAL, comboMultiplier, currentRound, rankTitle } from "./engine.js";

// Maskot pencuri: SVG sederhana — topi gelap, masker kuning, dan karung
// berisi vokal curian. Sengaja digambar besar di layar awal supaya sosoknya
// terbaca sekali lihat, bukan ikon kecil di sudut.
export const THIEF_SVG = `
<svg class="thief" viewBox="0 0 200 190" role="img" aria-label="Pencuri vokal">
  <ellipse cx="100" cy="168" rx="62" ry="12" fill="#00000033"/>
  <path d="M40 78 Q100 18 160 78 L152 96 Q100 58 48 96 Z" fill="#232946"/>
  <circle cx="100" cy="104" r="52" fill="#e8c39e"/>
  <rect x="52" y="88" width="96" height="26" rx="13" fill="#f2b705"/>
  <circle cx="80" cy="101" r="9" fill="#fff"/><circle cx="80" cy="101" r="4" fill="#232946"/>
  <circle cx="120" cy="101" r="9" fill="#fff"/><circle cx="120" cy="101" r="4" fill="#232946"/>
  <path d="M88 128 Q100 136 112 128" stroke="#7a4a21" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M58 150 Q100 138 142 150 L150 186 Q100 196 50 186 Z" fill="#2f3a5c"/>
  <rect x="144" y="138" width="48" height="42" rx="8" fill="#f2b705"/>
  <text x="168" y="165" font-size="10" font-weight="800" text-anchor="middle" fill="#232946">AEIOU</text>
</svg>`;

function heartsRow(hearts) {
  let out = "";
  for (let i = 0; i < 3; i++) {
    out += `<span class="heart ${i < hearts ? "on" : "off"}" aria-hidden="true">${i < hearts ? "♥" : "♡"}</span>`;
  }
  return `<span class="hearts" title="Hati kata ini">${out}</span>`;
}

function progressDots(game) {
  let out = "";
  for (let i = 0; i < ROUNDS_TOTAL; i++) {
    const cls = i < game.roundIndex ? "done" : i === game.roundIndex ? "now" : "";
    out += `<span class="dot ${cls}"></span>`;
  }
  return `<div class="dots" title="Kemajuan 12 ronde">${out}</div>`;
}

// Papan kata: konsonan tampil, vokal yang sudah benar hijau, slot aktif
// berdenyut dengan "?", slot berikutnya masih "?". Spasi dan tanda hubung
// ditampilkan sebagai pemisah tipis, bukan ubin.
export function wordTiles(game) {
  const round = currentRound(game);
  const word = round.entry.word;
  let html = "";
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (ch === " " || ch === "-") {
      html += `<span class="sep">${ch === "-" ? "–" : "&nbsp;"}</span>`;
      continue;
    }
    const slotAt = round.slots.indexOf(i);
    if (slotAt === -1) {
      html += `<span class="tile consonant">${ch}</span>`;
    } else if (game.filled[slotAt]) {
      html += `<span class="tile vowel-done">${game.filled[slotAt]}</span>`;
    } else if (slotAt === game.slotIndex) {
      html += `<span class="tile vowel-now">?</span>`;
    } else {
      html += `<span class="tile vowel-next">?</span>`;
    }
  }
  return `<div class="tiles">${html}</div>`;
}

// Layar awal: judul, maskot, aturan singkat, dan tiga babak.
export function renderStart(app, game) {
  app.innerHTML = `
  <main class="screen start">
    <div class="start-left">
      ${THIEF_SVG}
      <p class="thief-caption">Sang pencuri kabur membawa semua vokal!</p>
    </div>
    <div class="start-right">
      <h1>PENCURI VOKAL</h1>
      <p class="tagline">Buruan Tiga Babak — kembalikan vokal yang dicuri, kata demi kata.</p>
      <section class="rules" aria-label="Cara main">
        <h2>CARA MAIN</h2>
        <ol>
          <li>Kata muncul tanpa vokal — hanya konsonan yang terlihat.</li>
          <li>Tebak vokalnya dari kiri ke kanan, dari petunjuk kalimatnya.</li>
          <li>Vokal benar <b>+10</b> (kombo <b>×2</b> / <b>×3</b>), salah <b>−5</b> dan satu hati hilang.</li>
          <li><b>Hint</b> membuka 1 vokal seharga 15 poin, sekali per kata.</li>
          <li>3 hati habis = kata hangus. Sisa waktu jadi bonus poin.</li>
        </ol>
      </section>
      <section class="acts" aria-label="Tiga babak">
        <div class="act"><b>Babak 1 — Jejak</b><span>kata pendek • 25 dtk</span></div>
        <div class="act"><b>Babak 2 — Licin</b><span>kata menengah • 20 dtk</span></div>
        <div class="act"><b>Babak 3 — Bayangan</b><span>kata panjang • 15 dtk</span></div>
        <div class="act kilat"><b>⚡ Kata Kilat</b><span>ronde 4, 8, 12 • 10 dtk • poin ganda</span></div>
      </section>
      <button class="big-btn" data-action="start">▶ MULAI BERBURU <small>atau tekan Enter</small></button>
      <p class="foot">12 ronde • Keyboard A E I O U atau klik • 60 kata Indonesia • Tanpa internet</p>
    </div>
  </main>`;
}

// Layar permainan: HUD di atas, petunjuk kalimat di tengah, papan kata,
// tombol vokal, lalu baris hint + hati. Umpan balik tampil di jalurnya
// sendiri di bawah papan kata — tidak pernah menumpuk petunjuk.
export function renderPlay(app, game) {
  const round = currentRound(game);
  const combo = comboMultiplier(game.streak);
  const timePct = Math.max(0, Math.min(100, (game.timeLeft / (round.lightning ? 10 : round.seconds)) * 100));
  const timeCls = game.timeLeft <= 5 ? "low" : game.timeLeft <= 10 ? "mid" : "";
  const feedbackCls = game.feedback ? (game.feedbackGood ? "good" : "bad") : "empty";
  app.innerHTML = `
  <main class="screen play">
    <header class="hud">
      <div class="hud-score"><span>SKOR</span><b>${game.score}</b></div>
      <div class="hud-mid">
        <div class="hud-round">RONDE ${round.roundNo} / ${ROUNDS_TOTAL} • ${round.actName}${round.lightning ? " ⚡ KATA KILAT" : ""}</div>
        <div class="hud-streak">STREAK ${game.streak}${combo > 1 ? ` • KOMBO ×${combo}` : ""}</div>
        ${progressDots(game)}
      </div>
      <div class="hud-time">
        <div class="timebar"><div class="timefill ${timeCls}" style="width:${timePct}%"></div></div>
        <div class="timeleft ${timeCls}">${Math.ceil(game.timeLeft)} dtk</div>
      </div>
    </header>
    <section class="clue-box">
      <span class="clue-cat">${round.entry.category}</span>
      <p class="clue-text">${round.entry.clue}</p>
    </section>
    ${wordTiles(game)}
    <div class="feedback ${feedbackCls}" role="status">${game.feedback || "&nbsp;"}</div>
    <div class="vowel-row">
      ${VOWELS.map((v) => `<button class="vowel-btn" data-vowel="${v}">${v}</button>`).join("")}
    </div>
    <p class="hint-line">Klik tombol vokal — atau tekan A E I O U di keyboard</p>
    <footer class="play-foot">
      ${heartsRow(game.hearts)}
      <span class="foot-note">Hati kata ini — 3 salah dan kata hangus</span>
      <button class="hint-btn" data-action="hint" ${game.hintUsedThisWord ? "disabled" : ""}>💡 HINT: buka 1 vokal (−15)</button>
    </footer>
  </main>`;
}

// Layar akhir: skor besar, gelar, dan statistik permainan.
export function renderEnd(app, game) {
  const title = rankTitle(game.score, game.solved);
  app.innerHTML = `
  <main class="screen end">
    <div class="end-left">${THIEF_SVG}
      <p class="thief-caption">Semua vokal sudah kembali — sang pencuri kabur!</p>
    </div>
    <div class="end-right">
      <h1>PERBURUAN SELESAI</h1>
      <div class="final-card">
        <div class="final-label">SKOR AKHIR</div>
        <div class="final-score">${game.score}</div>
        <div class="final-title">${title}</div>
        <div class="final-stats">
          <div><b>${game.solved} / ${ROUNDS_TOTAL}</b><span>kata selesai</span></div>
          <div><b>${game.bestStreak}</b><span>streak terbaik</span></div>
          <div><b>${game.correctGuesses}</b><span>vokal benar</span></div>
          <div><b>${game.wrongGuesses}</b><span>vokal salah</span></div>
          <div><b>${game.hintsUsed}</b><span>hint dipakai</span></div>
          <div><b>${game.failed}</b><span>kata hangus</span></div>
        </div>
      </div>
      <button class="big-btn" data-action="restart">↻ MAIN LAGI <small>atau tekan Enter</small></button>
      <p class="foot">Pencuri Vokal: Buruan Tiga Babak • 12 ronde • 60 kata Indonesia</p>
    </div>
  </main>`;
}

// Gambar ulang layar sesuai fase permainan.
export function render(app, game) {
  if (game.phase === "start") renderStart(app, game);
  else if (game.phase === "play") renderPlay(app, game);
  else renderEnd(app, game);
}
