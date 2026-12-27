#!/bin/sh
# Compile away from the active preview. Keep the old build available for rollback.
set -eu
cd "$(dirname "$0")/.."
mkdir -p .cache
work=$(mktemp -d .cache/release-XXXXXXXX)
cp -R data scripts src tests public package.json tsconfig.json index.html vite.config.ts "$work"
ln -s "$PWD/node_modules" "$work/node_modules"
(cd "$work" && npm run build)
test -s "$work/dist/class/8/index.html"
test -s "$work/dist/sw.js"
for folder in .build dist; do
  if [ -d "$folder" ]; then mv "$folder" "$work/previous-$folder"; fi
  if ! mv "$work/$folder" "$folder"; then
    if [ -d "$work/previous-$folder" ]; then mv "$work/previous-$folder" "$folder"; fi
    exit 1
  fi
done
echo "Build workspace and rollback files in $work"
