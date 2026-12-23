import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ENGINE_DIR = path.join(ROOT, 'public', 'engine');
const PUBLIC_ENGINE_LIB = path.join(PUBLIC_ENGINE_DIR, 'lib');
const ENGINE_DIR = path.join(ROOT, 'engine');
const VENDOR_TOON = path.join(ROOT, 'vendor', 'toon.ts');
const STORY_SRC = path.join(ROOT, 'example', 'soldier', 'story.js');
const THREE_SRC = path.join(ROOT, 'node_modules', 'three', 'build', 'three.module.js');

export function prepareWeb() {
  fs.mkdirSync(PUBLIC_ENGINE_LIB, { recursive: true });

  // 1. Copy all original skill engine modules into public/engine/
  for (const name of fs.readdirSync(ENGINE_DIR)) {
    const src = path.join(ENGINE_DIR, name);
    if (name === 'index.html') {
      fs.copyFileSync(src, path.join(PUBLIC_ENGINE_DIR, 'raw.html'));
    } else if (name.endsWith('.js')) {
      fs.copyFileSync(src, path.join(PUBLIC_ENGINE_DIR, name));
    }
  }

  // 2. Copy worked example story.js (so raw.html + main.js also stays functional)
  fs.copyFileSync(STORY_SRC, path.join(PUBLIC_ENGINE_DIR, 'story.js'));

  // 3. Copy Three.js r160 module build
  if (!fs.existsSync(THREE_SRC)) {
    throw new Error(`Missing Three.js module at ${THREE_SRC}. Run npm install first.`);
  }
  fs.copyFileSync(THREE_SRC, path.join(PUBLIC_ENGINE_LIB, 'three.module.js'));

  // 4. Strip TypeScript from vendor/toon.ts and concatenate with engine/roman.js -> public/engine/toon.js
  if (!fs.existsSync(VENDOR_TOON)) {
    throw new Error(`Missing vendor/toon.ts at ${VENDOR_TOON}.`);
  }
  const toonTs = fs.readFileSync(VENDOR_TOON, 'utf8');
  const toonBaseJs = stripTypeScriptTypes(toonTs, { mode: 'transform' });
  const romanJs = fs.readFileSync(path.join(ENGINE_DIR, 'roman.js'), 'utf8');
  fs.writeFileSync(path.join(PUBLIC_ENGINE_DIR, 'toonbase.js'), toonBaseJs, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_ENGINE_DIR, 'toon.js'), `${toonBaseJs}\n${romanJs}`, 'utf8');

  return PUBLIC_ENGINE_DIR;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = prepareWeb();
  console.log(`Prepared skill engine assets at ${dir}`);
}
