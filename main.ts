// Penyerah "Pencuri Vokal: Buruan Tiga Babak" (Node 22, standard library saja).
// Menyalin game/ dan screenshots/ dari samping file ini ke direktori output
// (/output di grader, atau MAKEFUN_OUTPUT_DIR di luar grader), lalu menulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Jalankan lokal:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Node 22.6-22.17: node --experimental-strip-types main.ts)

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// Batas dossier house best-game-01: teks 160 KiB, maks 4 screenshot @256 KiB,
// game/ maks 993 entri dan 48 MiB, path maks 1000 byte.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("dossier.json ditulis di", out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier ditolak: ${err.message}`);
  process.exitCode = 1;
}

// Verifikasi lokal sebelum submit: jalankan perintah di atas, lalu periksa
// out/dossier.json ada dan out/game/index.html + out/screenshots berisi
// 3 gambar. Bila buildDossier menolak, pesan di stderr menyebut batas
// mana yang terlampaui — perbaiki file itu, bukan batasnya.
