// main.ts — hands Pencuri Vokal in (Node 22, standard library only).
// It copies this directory's game/ and screenshots/ to /output and writes
// /output/dossier.json with the vendored make.fun library, the summary the
// judge reads. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's caps, as the house scorer reads them: dossier text at most
// 160 KiB, at most 4 screenshots of 256 KiB, game/ at most 993 entries and
// 48 MiB with no path over 1,000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalLines(out, caps).join('\n'));
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}

// Every refusal buildDossier would make of the copied tree, one line each:
// a cap with the path over it, or another rule a file breaks. buildDossier
// itself stops at the first; this lists them all so a local run can fix
// every one in a single pass.
function refusalLines(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  const shotDir = join(dir, 'screenshots');

  const entries: { path: string; bytes: number; dir: boolean }[] = [];
  const walk = (base: string, rel: string) => {
    let listing: ReturnType<typeof readdirSync>;
    try {
      listing = readdirSync(rel === '' ? base : join(base, rel), { withFileTypes: true });
    } catch {
      found.push(`dossier: ${rel === '' ? 'game/' : `game/${rel}/`} cannot be read`);
      return;
    }
    for (const e of listing) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        found.push(`dossier cap: game/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(caps.game_path_max_bytes)})`);
      }
      const st = lstatSync(join(base, path));
      if (st.isDirectory()) {
        entries.push({ path, bytes: 0, dir: true });
        walk(base, path);
      } else if (st.isFile()) entries.push({ path, bytes: st.size, dir: false });
      else found.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
    }
  };
  if (!existsSync(gameDir)) found.push('dossier: game/ is missing or not a directory');
  else walk(gameDir, '');

  const files = entries.filter((e) => !e.dir);
  if (entries.length > caps.game_max_files) {
    found.push(`dossier cap: game/ has ${fmt(entries.length)} files and directories (max ${fmt(caps.game_max_files)})`);
  }
  const total = files.reduce((sum, f) => sum + f.bytes, 0);
  if (total > caps.game_max_bytes) {
    found.push(`dossier cap: game/'s files come to ${fmt(total)} bytes (max ${fmt(caps.game_max_bytes)})`);
  }
  const index = files.find((f) => f.path === 'index.html');
  if (!index) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');

  if (!existsSync(shotDir)) found.push('dossier: screenshots/ is missing or not a directory');
  else {
    const shots = readdirSync(shotDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max 4)`);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const shotBytes = lstatSync(join(shotDir, name)).size;
      if (shotBytes > 262144) {
        found.push(`dossier cap: screenshots/${name} is ${fmt(shotBytes)} bytes (max 262,144)`);
      }
    }
  }
  if (found.length === 0) return ['main.ts: no dossier.json written, but no refusal was found in the copied tree'];
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
  ];
}
