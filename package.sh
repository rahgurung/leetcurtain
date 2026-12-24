#!/bin/sh
# Builds the Chrome Web Store upload: only the files the extension needs at runtime.
set -e
cd "$(dirname "$0")"
VERSION=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
mkdir -p dist
OUT="dist/leetcurtain-$VERSION.zip"
rm -f "$OUT"
zip -q -X "$OUT" manifest.json content.js content.css main.js icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png
echo "Wrote $OUT"
unzip -l "$OUT"
