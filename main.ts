// The Missing Cat — make.fun entry program (Node 22, standard library only).
//
// This file hands the game in. The game itself lives in game/ as plain static
// files a desktop browser opens offline (game/index.html plus its modules, no
// library and no network request). The screenshots in screenshots/ are real
// renders of that game, taken in a desktop browser with ?shot=start|play|end.
//
// What this program does, every run, in the same order:
//   1. copies game/ into the output directory,
//   2. copies screenshots/ into the output directory,
//   3. writes dossier.json there with buildDossier from vendor/makefun-game.ts,
//      the kit's library, unchanged. The dossier is the summary the judge reads.
//
// Run it locally like this (MAKEFUN_OUTPUT_DIR stands in for /output outside
// the grader's container):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game locally with `node serve.ts` if you add that helper, or by
// opening game/index.html through any static file server.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB each,
// at most 993 files and 48 MiB under game/, paths under 1000 bytes.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The grader reads /output as a different user than the one running this
// program, so every file it leaves there must be world-readable (0644) and
// every directory world-readable and enterable (0755), from the moment it
// is made. A copied file keeps its source mode, which is not guaranteed.
function makeWorldReadable(dir) {
  chmodSync(dir, 0o755);
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (lstatSync(path).isDirectory()) makeWorldReadable(path);
    else chmodSync(path, 0o644);
  }
}
makeWorldReadable(outDir);

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  chmodSync(join(outDir, 'dossier.json'), 0o644);
  console.log('dossier.json written');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
