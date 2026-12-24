# Resume Bharat Study Hub
Phase 2 in progress. Run npm run coverage after every import. Use BATCH_PER_HOST=60 npm run audit:links for bounded checks. Continue with TASKS.md.


The project lives at `/workspace/bharat-study-hub` on local branch main. There is no GitHub remote. The Cloud preview is configured to restart the built server on port 3000. Use the following steps in a fresh checkout or after changes.

```sh
cd /workspace/bharat-study-hub
git status --short --branch
git log -5 --oneline
npm ci
npm run admin -- validate
npm run audit:links
npm run coverage
npm run test:data
npm run build
npm run test:seo
```

The URL checker requires permitted internet access and Python 3. Its seven-day cache resumes from `data/checks.json`. To see unresolved records, run the following.

```sh
node -e "let c=require('./data/checks.json');for(let t of ['boards','resources'])for(let r of require('./data/'+t+'.json'))if(c[r.url]?.status!=='Reachable')console.log(t,r.id,c[r.url]?.status,r.url)"
```

If the server is already running, it reads newly built static files on the next request. Otherwise start `npm start` and leave that terminal open. Run the checks in another shell from the project folder.

```sh
npm test
node tests/exports.mjs
npm run test:sweep
npm run capture
npm audit
```

The Chromium executable defaults to /usr/bin/chromium. Override CHROMIUM and ARTIFACTS when needed. For content changes follow DATABASE_SCHEMA.md, then repeat validation, coverage, build and tests. Commit reviewed code and metadata only. Start with priority 1 in TASKS.md. For public deployment supply the actual HTTPS origin via SITE_URL as documented in DEPLOYMENT_GUIDE.md. The private preview disables indexing by design.
