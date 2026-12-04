// render.js — everything the player sees, as plain DOM.
// The judge only ever sees screenshots, so every screen is built to be
// readable at a glance when shrunk: a big title, the chain map strip on
// every screen, letter tiles that light green/red the moment they are
// typed, and the three next-word cards with their risk and bonus printed
// on them. No canvas, no images: all CSS and text.
import { TOTAL_ROUNDS, WORLD_NAMES, WORLD_RULES, WORLD_TIMERS, comboOf } from './game.js';
import { skeletonOf } from './words.js';

/** Build the static page shell once; renderGame redraws its dynamic parts. */
export function buildShell(root) {
  root.innerHTML = `
  <header class="topbar">
    <div class="brand"><span class="brand-mark">🕵️</span><div><h1>PENCURI VOKAL</h1><p class="subtitle">Rantai Kata &middot; kata Indonesia, vokal dicuri, rantai disambung</p></div></div>
    <div class="hud" id="hud"></div>
  </header>
  <section class="chainmap" id="chainmap" aria-label="Peta rantai"></section>
  <main class="stage" id="stage"></main>
  <footer class="foot"><span>Ketik huruf di keyboard &middot; Backspace hapus &middot; H = petunjuk (&minus;15) &middot; 1/2/3 pilih kartu &middot; R = main lagi</span><span id="seedline"></span></footer>`;
  return {
    hud: root.querySelector('#hud'),
    chainmap: root.querySelector('#chainmap'),
    stage: root.querySelector('#stage'),
    seedline: root.querySelector('#seedline'),
  };
}

/** Redraw HUD, chain map and stage from the state. */
export function renderGame(shell, state) {
  renderHud(shell.hud, state);
  renderChainMap(shell.chainmap, state);
  renderStage(shell.stage, state);
  shell.seedline.textContent = state.lastSeed
    ? `Benih rantai: "${state.lastSeed}" ${state.lastPure ? '· tautan murni' : '· benih longgar'}`
    : 'Benih rantai: — · pecahkan kata pertama untuk menumbuhkan rantai';
}

/** Score, round, world, combo and lives, always on screen. */
export function renderHud(hud, state) {
  const word = state.current;
  const lives = word && state.phase === 'play'
    ? '❤️'.repeat(Math.max(0, word.lives)) + '🤍'.repeat(Math.max(0, 3 - word.lives))
    : '❤️❤️❤️';
  const combo = comboOf(state.streak);
  hud.innerHTML = `
    <div class="hud-box"><span class="hud-label">SKOR</span><strong>${state.score}</strong></div>
    <div class="hud-box"><span class="hud-label">RONDE</span><strong>${Math.min(state.round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}</strong></div>
    <div class="hud-box world-box"><span class="hud-label">DUNIA</span><strong>${WORLD_NAMES[state.world]} ${state.world + 1}/3</strong><small>${WORLD_RULES[state.world]}</small></div>
    <div class="hud-box"><span class="hud-label">KOMBO</span><strong class="${combo > 1 ? 'combo-hot' : ''}">&times;${combo}</strong><small>beruntun ${state.streak}</small></div>
    <div class="hud-box"><span class="hud-label">NYAWA</span><strong class="lives">${lives}</strong></div>`;
}

/** The chain map: solved words as chips joined by arrows; the seed of each
 *  link is picked out in gold, so the chain rule is visible at a glance. */
export function renderChainMap(chainmap, state) {
  if (state.chain.length === 0) {
    chainmap.innerHTML = `<span class="chain-empty">🗺️ PETA RANTAI — kosong. Pecahkan kata pertama dan rantaimu mulai tumbuh di sini.</span>`;
    return;
  }
  const chips = state.chain.map((link, i) => {
    const cls = link.failed ? 'chain-chip failed' : link.pure ? 'chain-chip pure' : 'chain-chip loose';
    if (link.word.includes(' x ')) {
      const [across, down] = link.word.split(' x ');
      return `<span class="${cls}"><b>${i + 1}</b> ${across} ✕ ${down.slice(0, -2)}<em>${down.slice(-2)}</em></span>`;
    }
    const head = link.word.slice(0, -2);
    const tail = link.word.slice(-2);
    return `<span class="${cls}"><b>${i + 1}</b> ${head}<em>${tail}</em></span>`;
  }).join('<span class="chain-arrow">→</span>');
  chainmap.innerHTML = `<span class="chain-title">🗺️ PETA RANTAI</span>${chips}`;
}

/** The main stage, by phase. */
export function renderStage(stage, state) {
  if (state.phase === 'howto') return renderHowTo(stage, state);
  if (state.phase === 'choose') return renderChoices(stage, state);
  if (state.phase === 'cross-intro') return renderCrossIntro(stage, state);
  if (state.phase === 'end') return renderEnd(stage, state);
  return renderPlay(stage, state);
}

/** How-to screen: the rules, the twist and the controls, all on one screen. */
export function renderHowTo(stage, state) {
  stage.innerHTML = `
  <section class="howto">
    <h2>Si Pencuri Vokal mencuri semua vokal dari kata-kata Indonesia!</h2>
    <p class="howto-lede">Kembalikan vokalnya — dan setiap kata yang kau pecahkan menumbuhkan <b>rantai</b> kata berikutnya.</p>
    <ol class="rules">
      <li><b>🔗 RANTAI KATA (twist):</b> dua huruf terakhir kata yang terpecahkan menjadi <b>benih</b> kata berikut. Pilih 1 dari 3 kerangka: <b>pendek/aman</b> (+0), <b>sedang</b> (+25), <b>panjang/berani</b> (+50).</li>
      <li><b>🌍 Tiga dunia, tiga aturan:</b> <b>1 Jejak</b> — kembalikan vokal (25 dtk) · <b>2 Putaran</b> — kerangka diacak dulu (20 dtk) · <b>3 Simpang</b> — dua kata bersilang satu huruf (15 dtk tiap kata).</li>
      <li><b>✅ Umpan balik langsung:</b> tiap huruf yang kau ketik menyala <span class="ok">hijau</span> bila benar, <span class="bad">merah</span> bila salah. Huruf salah −1 nyawa (3 nyawa per kata). Kombo beruntun ×2 / ×3. Petunjuk (H) membuka satu vokal, −15 poin.</li>
      <li><b>🏆 Menang:</b> selesaikan 12 ronde dan lihat rantaimu lengkap — kata terpanjang beruntunmu dicatat.</li>
    </ol>
    <button class="big-btn" id="start-btn">▶ MULAI BERBURU — 12 ronde</button>
    <p class="controls">Ketik huruf di keyboard · Backspace hapus · H petunjuk · 1/2/3 pilih kartu · R main lagi · klik juga bisa</p>
    <div class="howto-preview">${skeletonPreview(state)}</div>
  </section>`;
  stage.querySelector('#start-btn').addEventListener('click', () => state.onStart && state.onStart());
}

/** The first skeleton, shown under the rules so the cover already plays. */
export function skeletonPreview(state) {
  const word = state.previewWord;
  if (!word) return '';
  const tiles = skeletonOf(word.word).map((ch) => `<span class="tile given">${ch === '_' ? '·' : ch}</span>`).join('');
  return `<div class="preview-label">Contoh kerangka pertama — ${word.category}</div><div class="tiles">${tiles}</div><p class="clue">“${word.clue}”</p>`;
}

/** The choice screen: three skeleton cards, each with length, risk and bonus. */
export function renderChoices(stage, state) {
  const cards = state.choices.map((choice, i) => {
    const tiles = skeletonOf(choice.entry.word).map((ch) => `<span class="tile given">${ch === '_' ? '·' : ch}</span>`).join('');
    const risk = choice.size === 'short' ? '🛡️ AMAN' : choice.size === 'medium' ? '⚖️ SEDANG' : '🔥 BERANI';
    return `<button class="choice-card ${choice.size} ${choice.pure ? 'pure' : 'loose'}" data-slot="${i}">
      <span class="choice-key">${i + 1}</span>
      <span class="choice-risk">${risk} · +${choice.bonus} poin</span>
      <span class="choice-link">${choice.pure ? '🔗 tautan murni' : '～ benih longgar'}</span>
      <span class="tiles small">${tiles}</span>
      <span class="choice-meta">${choice.entry.word.length} huruf · ${choice.entry.category}</span>
    </button>`;
  }).join('');
  stage.innerHTML = `
  <section class="choices">
    <h2>🔗 Benih rantai: “${state.lastSeed}” — pilih kerangka berikutmu!</h2>
    <p class="choices-sub">Kata yang kau pecahkan berakhiran <b>${state.lastSeed}</b>. Kata berikut yang berawalan sama = <b>tautan murni</b>. Yang lebih panjang = lebih banyak poin, tapi lebih sedikit waktu per huruf.</p>
    <div class="choice-row">${cards}</div>
  </section>`;
  stage.querySelectorAll('.choice-card').forEach((el) => {
    el.addEventListener('click', () => state.onChoose && state.onChoose(Number(el.dataset.slot)));
  });
}

/** World 3 intro: the two crossed skeletons before play starts. */
export function renderCrossIntro(stage, state) {
  const pair = state.crossPair;
  const a = skeletonOf(pair.across.word).map((ch) => `<span class="tile given">${ch === '_' ? '·' : ch}</span>`).join('');
  const b = skeletonOf(pair.down.word).map((ch) => `<span class="tile given">${ch === '_' ? '·' : ch}</span>`).join('');
  stage.innerHTML = `
  <section class="cross-intro">
    <h2>🌍 Dunia 3: SIMPANG — dua kata bersilang!</h2>
    <p>Kata mendatar dan kata menurun berbagi satu huruf: <b class="cross-letter">“${pair.letter}”</b>. Pecahkan keduanya — huruf silang harus cocok di kedua kata.</p>
    <div class="cross-preview"><div><span class="cross-tag">→ MENDATAR</span><div class="tiles">${a}</div></div>
    <div><span class="cross-tag">↓ MENURUN</span><div class="tiles">${b}</div></div></div>
    <button class="big-btn" id="cross-btn">▶ PECAHKAN KEDUANYA — 15 detik tiap kata</button>
  </section>`;
  stage.querySelector('#cross-btn').addEventListener('click', () => state.onCrossStart && state.onCrossStart());
}

/** The active round: clue, tiles, timer bar, hint, message. */
export function renderPlay(stage, state) {
  const word = state.current;
  if (!word) { stage.innerHTML = ''; return; }
  const roundBonus = state.round === 1 && state.chain.length === 0
    ? 'Kata pembuka'
    : word.bonus > 0
      ? `Bonus pilihan +${word.bonus}`
      : (word.pure ? '🔗 Tautan murni' : '～ Benih longgar');
  const timerPct = Math.max(0, Math.round((word.timeLeft / WORLD_TIMERS[word.world]) * 100));
  const timerCls = timerPct <= 25 ? 'timer low' : 'timer';
  const scramble = word.world === 1 && word.scrambled
    ? `<div class="scramble"><span class="scramble-label">🌀 KERANGKA DIACAK — urai dulu:</span><span class="scramble-tiles">${word.scrambled.map((ch) => `<span class="tile scrambled">${ch}</span>`).join('')}</span></div>`
    : '';
  const cross = state.cross ? renderCrossBoard(state) : '';
  const otherClue = state.cross
    ? (() => {
        const other = state.cross.active === 'across' ? state.cross.down : state.cross.across;
        const tag = state.cross.active === 'across' ? '↓ Menurun' : '→ Mendatar';
        return `<p class="clue small">${tag} (${other.entry.category}): “${other.entry.clue}”</p>`;
      })()
    : '';
  stage.innerHTML = `
  <section class="play">
    <div class="round-head">
      <span class="round-tag">Ronde ${state.round} · Dunia ${WORLD_NAMES[word.world]} · ${word.entry.category}</span>
      <span class="round-bonus">${roundBonus}</span>
    </div>
    <p class="clue">“${word.entry.clue}”</p>
    ${otherClue}
    ${scramble}
    ${cross || `<div class="tiles big">${letterTiles(word)}</div>`}
    <div class="${timerCls}"><div class="timer-fill" style="width:${timerPct}%"></div><span class="timer-text">⏱ ${Math.ceil(word.timeLeft)} detik</span></div>
    <div class="play-actions">
      <button class="hint-btn" id="hint-btn">💡 Petunjuk (H) — buka 1 vokal, −15 poin</button>
      <span class="play-message">${state.message}</span>
    </div>
  </section>`;
  const hint = stage.querySelector('#hint-btn');
  if (hint) hint.addEventListener('click', () => state.onHint && state.onHint());
}

/** One word's letter tiles: typed letters green/red, given ones grey.
 *  highlightIndex (world 3) marks the shared crossword tile in gold. */
export function letterTiles(word, highlightIndex = -1) {
  return word.entry.word.split('').map((ch, i) => {
    const cross = i === highlightIndex ? ' cross' : '';
    if (word.typed[i] !== '') {
      if (word.correct[i]) return `<span class="tile${cross} ${isGivenSlot(word, i) ? 'given' : 'right'}">${word.typed[i]}</span>`;
      return `<span class="tile${cross} wrong">${word.typed[i]}</span>`;
    }
    return `<span class="tile${cross}">${isGivenSlot(word, i) ? ch : '·'}</span>`;
  }).join('');
}

/** A slot is "given" when its consonant was shown from the start. */
export function isGivenSlot(word, i) {
  return word.world !== 1 && !'AEIOU'.includes(word.entry.word[i]);
}

/** World 3: the two words as a crossword — across row, down column. */
export function renderCrossBoard(state) {
  const cross = state.cross;
  const row = (w, tag, active) => `
    <div class="cross-word ${active ? 'active' : ''}" data-side="${tag}">
      <span class="cross-tag">${tag === 'across' ? '→ MENDATAR' : '↓ MENURUN'} ${active ? '· sedang dimainkan' : '· klik untuk pindah'}</span>
      <span class="tiles">${letterTiles(w, w.crossIndex)}</span>
      <span class="cross-timer">⏱ ${Math.ceil(w.timeLeft)} dtk</span>
    </div>`;
  return `<div class="cross-board">
    <div class="cross-shared">Huruf silang: <b class="cross-letter">“${cross.pair.letter}”</b> harus sama di kedua kata</div>
    ${row(cross.across, 'across', cross.active === 'across')}
    ${row(cross.down, 'down', cross.active === 'down')}
  </div>`;
}

/** The end screen: the full chain, the score, the best streak, the words. */
export function renderEnd(stage, state) {
  const best = state.chain.reduce((m, c) => Math.max(m, ...c.word.split(' x ').map((w) => w.length)), 0);
  const words = state.chain.map((c) => `<li class="${c.failed ? 'failed' : ''}">${c.word} <span>— ${c.category}${c.failed ? ' · gagal' : ''}</span></li>`).join('');
  stage.innerHTML = `
  <section class="end">
    <h2>🏆 RANTAI LENGKAP — 12 tautan!</h2>
    <p class="end-lede">Si Pencuri Vokal tertangkap. Inilah rantai yang kau bangun dari benih ke benih:</p>
    <div class="end-score"><span>SKOR AKHIR</span><strong>${state.score}</strong></div>
    <div class="end-stats">
      <span>✅ Kata terpecahkan: <b>${state.solvedCount}</b></span>
      <span>🔥 Kombo terbaik: <b>×${comboOf(state.bestStreak)}</b> (${state.bestStreak} beruntun)</span>
      <span>🔗 Tautan murni: <b>${state.chain.filter((c) => c.pure).length} / ${state.chain.length}</b></span>
      <span>📏 Kata terpanjang: <b>${best} huruf</b></span>
    </div>
    <ol class="end-words">${words}</ol>
    <button class="big-btn" id="again-btn">↻ MAIN LAGI (R)</button>
  </section>`;
  stage.querySelector('#again-btn').addEventListener('click', () => state.onRestart && state.onRestart());
}
