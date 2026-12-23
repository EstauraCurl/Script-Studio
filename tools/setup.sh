#!/usr/bin/env bash
# Creates a new short project:  bash tools/setup.sh <project_dir>
# Needs: node >= 18, python3 + numpy + Pillow, ffmpeg, git, Chromium (Selenium or Playwright).
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"
mkdir -p "$P/web/lib" "$P/work" "$P/stills" "$P/out" "$P/frames"
cp "$KIT"/engine/*.js "$KIT"/engine/index.html "$P/web/"
cp "$KIT"/example/soldier/story.js "$P/web/story.js"
cp "$KIT"/example/soldier/audio.py "$P/audio.py"
cp "$KIT"/tools/render.js "$P/render.mjs" 2>/dev/null || true
cp "$KIT"/tools/*.py "$KIT"/tools/*.sh "$P/" 2>/dev/null || true
chmod +x "$P"/*.sh 2>/dev/null || true

# three.js r160 (module build)
if [ ! -f "$P/web/lib/three.module.js" ]; then
  if [ -f "$KIT/vendor/three.module.js" ]; then
    cp "$KIT/vendor/three.module.js" "$P/web/lib/"
  else
    ( cd /tmp && rm -rf _three && mkdir _three && cd _three && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz && cp package/build/three.module.js "$P/web/lib/" ) \
    || ( cd /tmp && rm -rf _t3 && git clone -q --depth 1 --filter=blob:none --sparse --branch r160 https://github.com/mrdoob/three.js _t3 && cd _t3 && git sparse-checkout set build && cp build/three.module.js "$P/web/lib/" )
  fi
fi

# toon base: Pen / head / face library from mromidev/claude-animated-shorts, types stripped (Node 22+ or esbuild fallback)
if [ ! -f "$KIT/vendor/toon.ts" ]; then
  mkdir -p "$KIT/vendor"
  git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts /tmp/_cas && cp /tmp/_cas/templates/bridge/toon.ts "$KIT/vendor/toon.ts"
fi
if node -e "require('node:module').stripTypeScriptTypes" 2>/dev/null; then
  node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync('$P/web/toonbase.js',m.stripTypeScriptTypes(fs.readFileSync('$KIT/vendor/toon.ts','utf8'),{mode:'transform'}))"
else
  [ -x /tmp/ts_strip/node_modules/.bin/esbuild ] || npm install --no-save --prefix /tmp/ts_strip esbuild >/dev/null 2>&1
  /tmp/ts_strip/node_modules/.bin/esbuild "$KIT/vendor/toon.ts" --format=esm --outfile="$P/web/toonbase.js"
fi
cat "$P/web/toonbase.js" "$P/web/roman.js" > "$P/web/toon.js"

if [ -d "$(npm root -g 2>/dev/null)/playwright" ]; then
  mkdir -p "$P/node_modules"
  [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
fi
echo "ready: $P   (after editing cast code run: cat web/toonbase.js web/roman.js > web/toon.js)"
