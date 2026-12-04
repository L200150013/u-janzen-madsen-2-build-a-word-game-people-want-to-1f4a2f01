# Pencuri Vokal: Buruan Tiga Babak

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/L200150013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/L200150013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Game kata Indonesia yang bisa dimainkan sampai habis di browser desktop,
tanpa instalasi dan tanpa internet. Seorang pencuri telah mencuri semua
huruf vokal dari kata-kata Indonesia — pemain memburu dan mengembalikannya,
kata demi kata, sebelum waktu habis.

## Cara main

1. Kata muncul tanpa vokal — hanya konsonan yang terlihat di papan.
2. Tebak vokalnya dari kiri ke kanan, berbekal satu kalimat petunjuk dan
   label kategori (Hewan, Makanan, Benda, Alam, Profesi).
3. Klik tombol vokal (A E I O U) atau tekan hurufnya di keyboard.
   Tekan **H** untuk hint.

## Aturan dan skor

- Vokal benar: **+10 poin**, dikali kombo — streak 3+ jadi **×2**, streak 6+
  jadi **×3**. Ronde Kilat menggandakan lagi.
- Vokal salah: **−5 poin**, streak putus, satu hati kata hilang.
- **Hint** membuka satu vokal seharga 15 poin, sekali per kata.
- 3 hati kata habis: kata hangus, permainan lanjut ke kata berikutnya.
- Kata selesai: sisa waktu menjadi bonus (1 poin per detik).
- **Kata Kilat** di ronde 4, 8, dan 12: hanya 10 detik, semua poin ganda.

## Tiga babak (12 ronde)

| Babak | Kata | Waktu |
| --- | --- | --- |
| 1 — Jejak | pendek (4–6 huruf) | 25 dtk |
| 2 — Licin | menengah (5–8 huruf) | 20 dtk |
| 3 — Bayangan | panjang (8–10 huruf) | 15 dtk |

Bank kata berisi **60 kata Indonesia** (20 per babak), dipilih acak tanpa
ulang lewat RNG ber-seed — permainan yang sama bisa diulang dari seed yang
sama (`?seed=...`).

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

atau sajikan folder `game/` dengan server statis apa pun dan buka
`index.html`. Tidak ada build step dan tidak ada request jaringan.

Tangkapan layar deterministik: `index.html?shot=1` (layar awal),
`?shot=2` (tengah permainan), `?shot=3` (akhir permainan).

## Struktur

- `game/index.html` — halaman game.
- `game/styles.css` — semua gaya (satu palet navy/kuning/krem).
- `game/src/words.js` — bank 60 kata + petunjuk + kerangka konsonan.
- `game/src/engine.js` — aturan, skor, kombo, hint, hati, timer, simulasi.
- `game/src/render.js` — DOM dan maskot pencuri (SVG).
- `game/src/main.js` — boot, input keyboard/mouse, preset screenshot.
- `main.ts` — menyalin game + screenshot ke `/output`, menulis dossier.
- `serve.ts` — server statis kecil untuk pengembangan lokal.
- `screenshots/` — 3 tangkapan layar render asli dari kode ini.
- `vendor/makefun-game.ts` — pustaka dossier dari kit (tidak diubah).

## Self-test (terverifikasi 4 Des 2026, Node v26.13.1)

- Bank kata: 60 kata (20/babak), 0 duplikat, semua punya vokal.
- `simulatePerfect(seed default)`: skor **1400**, **12/12 kata selesai**,
  34 vokal benar, 0 salah, streak terbaik 34, gelar LEGEND PENCURI KATA.
- Tebakan salah: −5 poin + 1 hati hilang; hint kedua dalam satu kata ditolak.
- `main.ts` dijalankan 2×: `dossier.json` identik byte-per-byte
  (sha256 `f48d6707…afcb0`).
- Ketiga layar dibuka di Chrome for Testing headless: DOM ter-render
  (BENAR! +20, KOMBO ×2, RONDE 3/12, HINT), 0 error fatal; screenshot
  1280×920, masing-masing &lt; 256 KiB.
