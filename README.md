# Pencuri Vokal: Rantai Kata

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/L200150013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/L200150013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Si Pencuri Vokal mencuri semua vokal dari kata-kata Indonesia. Kembalikan
vokalnya — dan setiap kata yang kau pecahkan menumbuhkan **rantai** kata
berikutnya.

## Cara main

- **Ketik huruf** di keyboard untuk mengisi kotak yang kosong. Tiap huruf
  langsung menyala **hijau** bila benar dan **merah** bila salah. Huruf
  salah mengurangi 1 nyawa (3 nyawa per kata). Backspace menghapus huruf
  yang salah.
- **Rantai kata (twist):** dua huruf terakhir kata yang terpecahkan menjadi
  **benih** kata berikut. Setelah tiap kata, pilih 1 dari 3 kerangka:
  pendek/aman (+0 poin), sedang (+25), panjang/berani (+50). Kata yang
  berawalan sama dengan benih = *tautan murni* (garis utuh di peta rantai);
  yang hanya berawalan huruf pertama benih = *benih longgar* (garis putus).
- **Tiga dunia, tiga aturan** — bukan cuma timer:
  - **Dunia 1 "Jejak"** (ronde 1–4): kembalikan vokal, 25 detik per kata.
  - **Dunia 2 "Putaran"** (ronde 5–8): kerangka konsonan **diacak** dulu —
    urai dalam kepalamu, lalu ketik kata lengkapnya, 20 detik.
  - **Dunia 3 "Simpang"** (ronde 9–12): dua kata **bersilang** pada satu
    huruf — pecahkan keduanya, huruf silang harus cocok, 15 detik tiap kata.
- **Kombo:** kata beruntun melipatgandakan skor (×2 dari 3 beruntun, ×3
  dari 6 beruntun). **Petunjuk (H)** membuka satu vokal, −15 poin.
- 12 ronde, 60 kata Indonesia dalam 5 kategori (Hewan, Makanan, Alam,
  Benda, Tempat), masing-masing dengan petunjuk kalimat penuh. Layar akhir
  menampilkan rantai lengkap 12 tautan, skor akhir, kombo terbaik, dan
  daftar kata yang ditemukan. Tekan **R** untuk main lagi.

## Menjalankan

Statis, tanpa instalasi dan tanpa jaringan: sajikan folder `game/` dengan
server statis apa pun lalu buka `game/index.html` di desktop Chrome.

    node serve.ts        # lalu buka http://localhost:8080

## Mode pembuat

- `?shot=start|play|cross|end&seed=N` — menampilkan satu keadaan tetap
  (layar cara-bermain, tengah permainan Dunia 2, persilangan Dunia 3,
  atau layar akhir) untuk screenshot.
- `?selftest=1&seed=N` — memainkan satu game penuh tanpa kepala
  (headless) dua kali dan melaporkan apakah rantai tumbuh, skor bergerak,
  huruf salah mengurangi nyawa, dan kedua permainan identik.

## Struktur kode

| File | Tugas |
| --- | --- |
| `main.ts` | Menyerahkan entri: menyalin `game/` + `screenshots/` ke `/output` dan menulis `dossier.json` via `buildDossier`. |
| `game/index.html` | Halaman game. |
| `game/styles.css` | Tampilan: papan detektif hijau-emas, tile huruf besar. |
| `game/src/words.js` | Bank kata: 60 kata Indonesia + petunjuk, kerangka konsonan, benih dua huruf. |
| `game/src/chain.js` | Logika rantai: tiga pilihan kerangka, pengacakan Dunia 2, pasangan silang Dunia 3. |
| `game/src/game.js` | Mesin state: ronde, dunia, nyawa, kombo, skor, timer, hint. |
| `game/src/render.js` | Semua yang terlihat: HUD, peta rantai, layar cara-bermain, kartu pilihan, papan silang, layar akhir. |
| `game/src/shots.js` | Preset screenshot deterministik + self-test headless. |
| `game/src/main.js` | Bootstrap: keyboard, timer, mode `?shot=` / `?selftest=`. |
| `vendor/makefun-game.ts` | Pustaka dossier bawaan kit, disalin byte-exact (bukan ditulis ulang). |

## Catatan desain

Bank kata dipilih sebagai **graf rantai tertutup**: tiap kata berakhiran
dua huruf yang dipakai sekurang-kurangnya satu kata lain sebagai awalan,
jadi rantai tidak pernah buntu. Bila pengikut murni habis, pilihan
dilengkapi kata berawalan huruf pertama benih ("benih longgar") lalu kata
apa pun yang belum dipakai — selalu ada 3 kartu. Dalam 500 simulasi acak,
permainan selalu menyelesaikan 12 ronde dengan 3 pilihan di tiap langkah.
