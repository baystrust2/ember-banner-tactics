// Ember Banner Tactics — hand-in program (Node 22, standard library only).
//
// The game itself lives in game/ as plain static files a desktop browser
// loads offline: index.html plus ES modules under game/src/. This program
// copies game/ and screenshots/ beside itself into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json with the kit's vendored buildDossier, which summarises the
// source and screenshots for the judge. The dossier caps below mirror the
// scorer's: at most 4 screenshots of 256 KiB, 993 game entries, 48 MiB of
// game files, 1000-byte paths, and a 160 KiB dossier text budget. If the
// library refuses, this prints why and exits nonzero so a local run shows
// the problem before submission.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
}

// A short pre-flight the library does not print on its own: name every
// screenshot over the size cap and every game path over the byte cap, so a
// refusal is never a mystery.
function preflightWarnings(): string[] {
  const warnings: string[] = [];
  const shotsDir = join(outputDir, 'screenshots');
  for (const name of readdirSync(shotsDir)) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) warnings.push(`screenshot ${name} is ${bytes} bytes, over the 262144 cap`);
  }
  const walk = (dir: string, prefix: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (Buffer.byteLength(rel, 'utf8') > 1000) warnings.push(`game path over 1000 bytes: ${rel}`);
      if (entry.isDirectory()) walk(join(dir, entry.name), rel);
    }
  };
  walk(join(outputDir, 'game'), '');
  return warnings;
}

copyEntryTree();
for (const warning of preflightWarnings()) console.error(`preflight: ${warning}`);
try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier written: ${Buffer.byteLength(dossier, 'utf8')} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
