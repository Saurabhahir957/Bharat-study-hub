#!/bin/sh
# Set LIGHTHOUSE to the installed CLI. The student build has no dependency on Lighthouse.
set -eu
out=${ARTIFACTS:-.cache/quality}
mkdir -p "$out"
export CHROME_PATH=${CHROME_PATH:-/usr/bin/chromium}
measure(){
 "${LIGHTHOUSE:-lighthouse}" "http://localhost:3000$2" --chrome-flags="${CHROME_FLAGS:---headless --disable-dev-shm-usage}" --output=json --output-path="$out/lh-$1.json" --only-categories=performance,accessibility,best-practices,seo --quiet
 node --input-type=module - "$out/lh-$1.json" <<'END'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync(process.argv[2]))
console.log(data.finalDisplayedUrl || data.finalUrl, data.lighthouseVersion, Object.fromEntries(Object.entries(data.categories).map(([k,v])=>[k,Math.round(v.score*100)])), 'LCP ms',Math.round(data.audits['largest-contentful-paint'].numericValue))
END
}
measure home /
measure board /boards/msbshse
measure reader /learn/mh-gravity
measure exam /exams/jee-main
