// NestEgg — a household budget site, handed in as a make.fun entry
// (best-household-budget-site-20261126-1457). Node 22, standard library only.
//
// The site itself is app/: plain static files a browser opens at
// app/index.html (ES modules, one stylesheet, hand-drawn SVG charts, no build
// step, no network). Its figures live in the browser's localStorage, seeded
// with an example household on first visit.
//
// This program hands the entry in. It stages a clean output directory,
// copies the site (app/) and its screenshots in, then asks the vendored
// make.fun library to write /output/dossier.json — the summary the judge
// reads (the screenshots, the first load's files and bytes, and the source).
// Leave vendor/makefun-frontend.ts exactly as the kit shipped it: the scorer
// rebuilds the dossier with its own copy and compares the two byte for byte.
//
// Run it outside the grader's container with MAKEFUN_OUTPUT_DIR in place of
// /output, for example:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, from the kit's reference/gate.json. Only text_max_bytes
// shapes the dossier's bytes; the others refuse an entry the scorer would
// refuse anyway (more than 4 screenshots or one over 256 KiB; more than 993
// files and directories in app/ or 16 MiB of app files). app/ counts beside
// /output's own 1000-entry cap, together with screenshots/ and dossier.json.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function stageDirectory(name) {
  const source = join(repoRoot, name);
  if (!existsSync(source)) fail(`missing ${name}/ beside main.ts`);
  const target = join(outputDir, name);
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
  return target;
}

// Start from an empty output directory so a stale file from an earlier run
// can never ride along into the entry. Only the contents are cleared, never
// the directory itself: in the grader /output is a mounted volume and the
// run may not remove it (an rmSync of the directory itself throws EPERM
// there and the whole run exits 1 before anything is staged).
mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(outputDir)) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}

stageDirectory('app');
stageDirectory('screenshots');

const dossier = buildDossier(outputDir, DOSSIER_OPTIONS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`main.ts: wrote ${outputDir}/dossier.json (${dossier.length} bytes)`);
