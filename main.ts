// Skyline Gate — Dawn Metro Ring Run: hand-in program (Node 22, stdlib only).
// Copies game/ and screenshots/ from beside this file into the output directory
// and writes dossier.json with the kit's buildDossier. Usage:
//   node main.ts --output out
//   MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

function outputDir(argv) {
  // --output <dir> wins; MAKEFUN_OUTPUT_DIR is the grader's stand-in for /output.
  const flag = argv.indexOf('--output');
  if (flag >= 0 && argv[flag + 1]) return argv[flag + 1];
  if (process.env.MAKEFUN_OUTPUT_DIR) return process.env.MAKEFUN_OUTPUT_DIR;
  return '/output';
}

const out = outputDir(process.argv.slice(2));
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log('Skyline Gate entry written to ' + out);
