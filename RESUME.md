# Resume Bharat Study Hub · Phase 2

The existing Git checkout is /workspace/bharat-study-hub on main. It has no remote. The project is built in place. The source ZIP contains a snapshot. The separate Git bundle preserves the history. The personal preview runs the static server through the configured port 3000 restart command. Never expose the editor through a preview port.

## Reproduce

Use Node 24 and Python 3. Work from the repository root. A fresh checkout needs npm ci. Leave SITE_URL unset for the private edition.

```sh
cd /workspace/bharat-study-hub
git status --short --branch
git log -8 --oneline
npm ci
npm run test:data
npm run test:editor
npm run coverage
npm run build
npm run test:seo
node tests/inventory.mjs
npm audit --audit-level=moderate
```

The editor test and browser checks require Chromium. If the static server is already running it reads the latest dist automatically. Otherwise run npm start in a separate terminal. The following sequence is intended for a machine with the matching Playwright browser dependencies. Browser downloads are optional on a configured machine.

```sh
export ARTIFACTS="$PWD/.cache/quality"
mkdir -p "$ARTIFACTS"
export CHROMIUM=/usr/bin/chromium
npm test
npm run test:phase2
npm run test:sweep
node tests/exports.mjs
npm run capture
npx playwright install firefox webkit
ENGINE=firefox npm run test:phase2
ENGINE=webkit npm run test:phase2
```

This Cloud image used the matching Playwright WebKit binary with separately staged Debian libraries. In this same workspace use `ENGINE=webkit WEBKIT=/workspace/scratch/v2/local-wk npm run test:phase2` when the helper exists. On a standard host install browser dependencies via the approved platform package manager. The local helper changes library paths for that process only. Use the preinstalled Lighthouse CLI or an isolated free tooling directory.

```sh
npm install --prefix .cache/measure --no-save lighthouse@13.9.1
LIGHTHOUSE="$PWD/.cache/measure/node_modules/.bin/lighthouse" sh scripts/lighthouse.sh
```

## Continue the content queue

1. Read TASKS.md, CONTENT_COVERAGE.md, SOURCES.md and KNOWN_LIMITATIONS.md. Validate GSEB, KSEAB, JKBOSE, APOSS, CGSOS and WBBPE before assigning board-specific resources. Recheck departmental notices for the 22 unresolved portals. Keep school-only content out of the public resource index.
2. Continue the official link audit in bounded batches. Run a single process at a time. Honor publisher access restrictions and pause after overload. Each completed host batch updates data/checks.json. Use the first command below to list work without contacting publishers. Reserve the second for permitted checks.
3. Review unresolved responses manually. For the CBSE extractor's authorized local input layout, chapter imports and the editor see DATABASE_SCHEMA.md. Run the quality sequence after edits and commit the changed catalogue and reports together.

```sh
node -e "const c=require('./data/checks.json');for(const t of ['boards','resources'])for(const r of require('./data/'+t+'.json'))if(c[r.url]?.status!=='Reachable')console.log(t,r.id,c[r.url]?.status||'unattempted',r.url)"
CHECK_HOST=cbseacademic.nic.in BATCH_PER_HOST=40 MIN_PAUSE=4 npm run audit:links
npm run admin -- validate
npm run coverage
npm run build
node tests/inventory.mjs
```

## Packaging

From the clean repository root, set OUT to a new absolute directory and ARTIFACTS to the location of the completed reports. Provide an approved HTTPS origin for any public indexable release as explained in DEPLOYMENT_GUIDE.md.

```sh
OUT="$PWD/../release-$(date -u +%Y%m%d-%H%M%S)"
mkdir -p "$OUT"
git archive --format=zip --prefix=bharat-study-hub/ -o "$OUT/source.zip" HEAD
git bundle create "$OUT/history.bundle" --all
(cd dist && zip -qr "$OUT/dist.zip" .)
(cd "$ARTIFACTS" && zip -qr "$OUT/QA.zip" .)
for file in "$OUT"/*.zip; do unzip -tq "$file"; done
```
