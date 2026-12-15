// Twin Lanterns — make.fun "Make the best spot the difference game" entry.
// Node 22, standard library only. The game is the static site in game/
// (index.html, one stylesheet, ES modules split by job: data, paint,
// audio, main; canvas art and WebAudio synth, no assets, no network).
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json with the
// kit's vendored buildDossier (vendor/makefun-game.ts, unchanged), byte
// for byte as the gate rebuilds it.
//
// Play it locally with `node serve.ts`. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TITLE = 'Twin Lanterns — Spot the Difference';
const SUMMARY =
  'Three hand-painted canvas scenes (Harbor Dawn, Market Noon, Observatory Night) ' +
  'with 7, 9 and 11 hidden differences: click either panel, glowing markers, ' +
  'remaining counter, hints, combo scoring, wrong-click time penalties, keyboard ring.';

function listFiles(dir: string, base = dir): { path: string; bytes: number; sha256: string }[] {
  const rows: { path: string; bytes: number; sha256: string }[] = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) rows.push(...listFiles(path, base));
    else {
      const bytes = readFileSync(path);
      rows.push({
        path: relative(base, path),
        bytes: bytes.length,
        sha256: createHash('sha256').update(bytes).digest('hex'),
      });
    }
  }
  return rows;
}

mkdirSync(out, { recursive: true });
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const gameFiles = listFiles(join(out, 'game'), out);
const shots = listFiles(join(out, 'screenshots'), out);
// Guardrails mirrored from the brief: a playable index, 3-4 screenshots,
// each at most 256 KiB. Fail loudly here rather than at grading time.
const problems: string[] = [];
if (!gameFiles.some(f => f.path === 'game/index.html')) problems.push('game/index.html is missing');
if (shots.length < 3 || shots.length > 4) problems.push(`expected 3-4 screenshots, found ${shots.length}`);
for (const s of shots) if (s.bytes > 262144) problems.push(`${s.path} is ${s.bytes} bytes, over the 256 KiB cap`);
if (problems.length) throw new Error(problems.join('; '));

// The scorer's caps: dossier text 160 KiB, at most 4 screenshots of
// 256 KiB each, game/ within 993 entries and 48 MiB, paths within 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(JSON.stringify({
  title: TITLE,
  summary: SUMMARY,
  gameFiles: gameFiles.length,
  screenshots: shots.map(s => s.path),
  dossierBytes: dossier.length,
}, null, 2));
