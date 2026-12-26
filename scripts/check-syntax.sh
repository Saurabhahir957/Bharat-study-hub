#!/bin/sh
set -eu
for file in scripts/*.js scripts/*.mjs tests/*.mjs public/*.js; do
  node --check "$file"
done
for file in scripts/*.sh; do
  sh -n "$file"
done
python3 - <<'PY'
import ast
from pathlib import Path

for script in Path("scripts").glob("*.py"):
    ast.parse(script.read_text(encoding="utf-8"), filename=str(script))
PY
