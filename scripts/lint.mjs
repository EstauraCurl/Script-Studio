import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareWeb } from './prepare-web.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

prepareWeb();

const filesToCheck = [
  'scripts/prepare-web.mjs',
  'scripts/lint.mjs',
  'public/engine/studio-renderer.js',
  'public/engine/biomes.js',
  'public/engine/interiors.js',
  'public/engine/props3d.js',
  'public/engine/paint.js',
  'public/engine/motion.js',
  'public/engine/toon.js',
];

for (const rel of filesToCheck) {
  const abs = path.join(ROOT, rel);
  if (fs.existsSync(abs)) {
    execFileSync(process.execPath, ['--check', abs], { stdio: 'inherit' });
  }
}

console.log(`Engine JS syntax check passed (${filesToCheck.length} files).`);
