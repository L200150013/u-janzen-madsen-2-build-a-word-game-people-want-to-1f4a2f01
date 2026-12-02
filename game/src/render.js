// render.js — everything the player sees, drawn on one 1280x720 canvas.
// Title screen, play screen and final screen share the same night-paper
// palette so the game reads as one thing at a glance, even shrunk to a
// contact-sheet cell: big letters, big numbers, one clear action per screen.
import { CANVAS_W, CANVAS_H, COLORS, VOWELS, SECONDS_PER_ROUND } from './config.js';
import { currentDisplay, rankFor } from './world.js';
import { zones } from './input.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// A small masked thief: hood, mask band, and a sack spilling vowels.
function drawThief(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#23283b';
  ctx.beginPath();
  ctx.arc(0, -18, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(-34, -26, 68, 14);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-13, -19, 5, 0, Math.PI * 2);
  ctx.arc(13, -19, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#23283b';
  ctx.beginPath();
  ctx.arc(-13, -19, 2.5, 0, Math.PI * 2);
  ctx.arc(13, -19, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e3448';
  ctx.beginPath();
  ctx.moveTo(-34, 14);
  ctx.quadraticCurveTo(0, -6, 34, 14);
  ctx.lineTo(24, 44);
  ctx.lineTo(-24, 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.paper;
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A E I O U', 0, 30);
  ctx.restore();
}

function drawButton(ctx, zone, label, sub, fill, ink) {
  ctx.fillStyle = fill;
  roundRect(ctx, zone.x, zone.y, zone.w, zone.h, 14);
  ctx.fill();
  text(ctx, label, zone.x + zone.w / 2, zone.y + zone.h / 2 - (sub ? 10 : 0), 30, ink, 800);
  if (sub) text(ctx, sub, zone.x + zone.w / 2, zone.y + zone.h / 2 + 20, 16, ink, 600);
}

function drawHud(ctx, state) {
  ctx.fillStyle = COLORS.nightSoft;
  ctx.fillRect(0, 0, CANVAS_W, 84);
  text(ctx, `SKOR  ${state.score}`, 32, 42, 30, COLORS.paper, 800, 'left');
  text(ctx, `RONDE  ${state.round + 1} / 10`, CANVAS_W / 2, 30, 26, COLORS.paper, 800);
  text(ctx, `STREAK  ${state.streak}`, CANVAS_W / 2, 60, 18, COLORS.gold, 700);
  const seconds = Math.ceil(state.timeLeft);
  const frac = state.timeLeft / SECONDS_PER_ROUND;
  const barColor = frac > 0.5 ? COLORS.green : frac > 0.25 ? COLORS.gold : COLORS.red;
  ctx.fillStyle = '#0e1424';
  roundRect(ctx, CANVAS_W - 260, 22, 228, 18, 9);
  ctx.fill();
  ctx.fillStyle = barColor;
  roundRect(ctx, CANVAS_W - 260, 22, Math.max(18, 228 * frac), 18, 9);
  ctx.fill();
  text(ctx, `${seconds} dtk`, CANVAS_W - 146, 58, 20, COLORS.paper, 800);
}

function drawWordTiles(ctx, state) {
  const entry = state.deck[state.round];
  const letters = entry.word.split('');
  const shown = currentDisplay(state);
  const tile = 86;
  const gap = 12;
  const total = letters.length * tile + (letters.length - 1) * gap;
  const startX = (CANVAS_W - total) / 2;
  const y = 250;
  const blank = state.slots.findIndex((slot) => slot === null);
  letters.forEach((letter, i) => {
    const x = startX + i * (tile + gap);
    const isVowel = 'AEIOU'.includes(letter);
    const filled = state.slots[i] !== null;
    if (!filled) {
      ctx.fillStyle = '#23283b';
      roundRect(ctx, x, y, tile, tile, 12);
      ctx.fill();
      ctx.strokeStyle = i === blank ? COLORS.gold : COLORS.muted;
      ctx.lineWidth = i === blank ? 5 : 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, x + 4, y + 4, tile - 8, tile - 8, 9);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, '?', x + tile / 2, y + tile / 2 + 2, 40, COLORS.muted, 800);
    } else if (isVowel) {
      ctx.fillStyle = COLORS.green;
      roundRect(ctx, x, y, tile, tile, 12);
      ctx.fill();
      text(ctx, letter, x + tile / 2, y + tile / 2 + 2, 52, '#ffffff', 800);
    } else {
      ctx.fillStyle = COLORS.paper;
      roundRect(ctx, x, y, tile, tile, 12);
      ctx.fill();
      text(ctx, letter, x + tile / 2, y + tile / 2 + 2, 52, COLORS.ink, 800);
    }
    void shown;
  });
  return { tile, y };
}

function drawVowelButtons(ctx, state) {
  const bw = 104;
  const bh = 84;
  const gap = 18;
  const total = VOWELS.length * bw + (VOWELS.length - 1) * gap;
  const startX = (CANVAS_W - total) / 2;
  const y = 470;
  VOWELS.forEach((vowel, i) => {
    const zone = { x: startX + i * (bw + gap), y, w: bw, h: bh };
    zones.vowels[i] = zone;
    const fresh = state.lastGuess === 'right' && state.roundAge - state.lastGuessAt < 0.9;
    ctx.fillStyle = COLORS.gold;
    roundRect(ctx, zone.x, zone.y, zone.w, zone.h, 14);
    ctx.fill();
    ctx.fillStyle = COLORS.goldDark;
    roundRect(ctx, zone.x, zone.y + zone.h - 10, zone.w, 10, 5);
    ctx.fill();
    text(ctx, vowel, zone.x + zone.w / 2, zone.y + zone.h / 2, 46, COLORS.ink, 800);
    void fresh;
  });
  text(ctx, 'Klik tombol vokal — atau tekan A E I O U di keyboard', CANVAS_W / 2, 592, 18, COLORS.muted, 600);
}

function drawFeedback(ctx, state) {
  if (!state.lastGuess || state.roundAge - state.lastGuessAt > 1.1) return;
  const good = state.lastGuess === 'right';
  const msg = good ? 'BENAR!' : 'SALAH!  −5';
  ctx.fillStyle = good ? COLORS.greenSoft : COLORS.redSoft;
  roundRect(ctx, CANVAS_W / 2 - 130, 148, 260, 52, 12);
  ctx.fill();
  text(ctx, msg, CANVAS_W / 2, 175, 28, good ? COLORS.green : COLORS.red, 800);
  if (state.wordDone && state.finishedWord) {
    ctx.fillStyle = COLORS.greenSoft;
    roundRect(ctx, CANVAS_W / 2 - 260, 148, 520, 52, 12);
    ctx.fill();
    text(ctx, `KATA LENGKAP: ${state.finishedWord}`, CANVAS_W / 2, 175, 26, COLORS.green, 800);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = COLORS.night;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = COLORS.nightSoft;
  ctx.beginPath();
  ctx.arc(1120, 110, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(160, 620, 110, 0, Math.PI * 2);
  ctx.fill();
  drawThief(ctx, 1080, 210, 1.5);
  text(ctx, 'PENCURI VOKAL', CANVAS_W / 2, 92, 72, COLORS.gold, 800);
  text(ctx, 'Sang pencuri mencuri semua huruf vokal. Kembalikan!', CANVAS_W / 2, 148, 24, COLORS.paper, 600);
  const panel = { x: 290, y: 196, w: 700, h: 268 };
  ctx.fillStyle = COLORS.paper;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 18);
  ctx.fill();
  text(ctx, 'CARA MAIN', CANVAS_W / 2, 232, 26, COLORS.ink, 800, 'center');
  const rules = [
    '1.  Kata muncul tanpa vokal — hanya konsonan yang terlihat.',
    '2.  Tebak vokalnya dari petunjuk kategori, isi dari kiri ke kanan.',
    '3.  Vokal benar +10 poin (beruntun makin besar), salah −5 poin.',
    '4.  Selesaikan kata sebelum 25 detik habis: sisa waktu jadi bonus.',
  ];
  rules.forEach((rule, i) => {
    text(ctx, rule, panel.x + 36, 272 + i * 38, 19, COLORS.ink, 600, 'left');
  });
  text(ctx, '10 ronde  •  Keyboard atau mouse  •  Tanpa internet', CANVAS_W / 2, 436, 18, COLORS.teal, 700);
  const start = { x: CANVAS_W / 2 - 190, y: 500, w: 380, h: 76 };
  zones.start = start;
  drawButton(ctx, start, '▶  MULAI BERMAIN', 'atau tekan Enter', COLORS.gold, COLORS.ink);
  text(ctx, 'Kata-kata Indonesia  •  Dibuat untuk dimainkan sampai habis', CANVAS_W / 2, 626, 17, COLORS.muted, 600);
  void state;
}

function drawPlay(ctx, state) {
  ctx.fillStyle = COLORS.night;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHud(ctx, state);
  const entry = state.deck[state.round];
  ctx.fillStyle = COLORS.nightSoft;
  roundRect(ctx, CANVAS_W / 2 - 210, 108, 420, 44, 22);
  ctx.fill();
  text(ctx, `PETUNJUK:  ${entry.hint}`, CANVAS_W / 2, 131, 22, COLORS.paper, 700);
  drawWordTiles(ctx, state);
  drawFeedback(ctx, state);
  drawVowelButtons(ctx, state);
  drawThief(ctx, 120, 640, 0.55);
  text(ctx, 'Sang pencuri mengintai…', 210, 640, 16, COLORS.muted, 600, 'left');
}

function drawEnd(ctx, state) {
  ctx.fillStyle = COLORS.night;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const rank = rankFor(state.score);
  text(ctx, 'PERMAINAN SELESAI', CANVAS_W / 2, 84, 44, COLORS.gold, 800);
  text(ctx, 'Semua vokal sudah kembali — sang pencuri kabur!', CANVAS_W / 2, 130, 22, COLORS.paper, 600);
  const panel = { x: 340, y: 168, w: 600, h: 330 };
  ctx.fillStyle = COLORS.paper;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 18);
  ctx.fill();
  text(ctx, 'SKOR AKHIR', CANVAS_W / 2, 210, 24, COLORS.muted, 700);
  text(ctx, `${state.score}`, CANVAS_W / 2, 286, 84, COLORS.ink, 800);
  text(ctx, rank.title, CANVAS_W / 2, 356, 32, COLORS.teal, 800);
  text(ctx, rank.line, CANVAS_W / 2, 392, 19, COLORS.ink, 600);
  text(ctx, `Kata selesai  ${state.wordsSolved} / 10`, CANVAS_W / 2 - 130, 448, 22, COLORS.ink, 700);
  text(ctx, `Streak terbaik  ${state.bestStreak}`, CANVAS_W / 2 + 130, 448, 22, COLORS.ink, 700);
  const again = { x: CANVAS_W / 2 - 170, y: 540, w: 340, h: 72 };
  zones.again = again;
  drawButton(ctx, again, '↻  MAIN LAGI', 'atau tekan Enter', COLORS.gold, COLORS.ink);
  text(ctx, 'Pencuri Vokal  •  10 ronde  •  Semua kata Bahasa Indonesia', CANVAS_W / 2, 656, 17, COLORS.muted, 600);
  void state;
}

export function drawGame(ctx, state) {
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'play') drawPlay(ctx, state);
  else drawEnd(ctx, state);
}
