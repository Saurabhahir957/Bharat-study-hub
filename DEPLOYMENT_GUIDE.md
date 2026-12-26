# Free-first deployment

The built site is static. The private Cloud preview serves `dist` on port 3000 and restarts on workspace wake. No public site, paid domain, database, payment account or remote repository has been provisioned.

## What to deploy

The supplied Phase 2 production ZIP contains the files from inside dist. Unzip at the root of an HTTPS static host. It is built in private mode with indexing disabled. For an indexable release rebuild from source with the final HTTPS origin. The source ZIP expands into bharat-study-hub. QA artifacts and the Git bundle stay outside the deployed directory.

Preserve the catalog directory, all versioned files ending in .json.txt, the service worker, font assets and _headers. Enable Brotli or gzip for text, JS, CSS, HTML and JSON. Set immutable caching for fingerprinted assets and catalogue shards only. Revalidate HTML, sw.js and the manifest. Serve each directory's index.html and return 404.html with HTTP 404 for unknown paths. A catch-all redirect to the homepage will break address handling.

## Build and verify

Use Node 24, npm and Python 3 for the link checker. Use an HTTPS origin at the root of a host. Subdirectory deployment needs a base-path change. Start from the repository directory.

```sh
npm ci
npm run test:data
npm run coverage
npm run build
npm run test:seo
npm start
```

The server binds to all interfaces on port 3000. Keep it behind the private Cloud preview or on a trusted development network. Use the static output and a managed HTTPS front end for a public release. The local server has no editorial routes.

In a second shell, run `npm run test:editor`, `npm run test:phase2`, `npm test`, `npm run test:sweep`, `node tests/exports.mjs` and `npm run capture`. Set CHROMIUM to an installed Chromium executable if it is not at `/usr/bin/chromium`. Set ARTIFACTS to a writable screenshot and log directory.

## Public mode

1. Review content rights, board scope, the policies and the editorial backlog. Provide a real operator feedback channel. No personal student information should be required.
2. Pick a static host that supports clean directory URLs, a custom 404 page, HTTPS and security headers. Use only a free plan with no metered upgrades. The release can use a host-provided subdomain.
3. Set `SITE_URL` to the actual HTTPS origin in the build environment. Set the build command to `npm ci && npm run build`, output directory to `dist` and Node version to 24. For a manual build use the following commands with the real origin already in the environment.

```sh
test -n "$SITE_URL" && npm run build
grep 'Sitemap:' dist/robots.txt
grep 'rel="canonical"' dist/index.html
```

4. Deploy only the generated `dist` folder. Hosts that support a Netlify-style `_headers` file can consume the generated rules. Otherwise copy the policies from `scripts/headers.mjs` to the host configuration. Set HTML, the service worker and manifest to revalidate. Cache hashed `assets/` for one year. Enable gzip or Brotli. Do not route missing pages to the homepage. Verify a nonexistent URL responds with 404 and the custom HTML.
5. Test a fresh browser and an existing PWA installation. Save a chapter, go offline, open `/offline`, follow the lesson link and check the equation. Confirm exam and reader routes load no advertising. Verify official links manually from the intended region.
6. Keep the last working build and its content commit. A rollback should redeploy that complete build. A new build changes the service-worker version.

## Free static hosting example

A Cloudflare Pages project can serve the root of dist with a provider-assigned subdomain. Use a free static project with no paid add-ons, functions, usage-based upgrades or external storage. For a connected Git build, use the root containing package.json, set NODE_VERSION to 24, run the build command above and publish dist. For direct upload use a local build and upload only the extracted output. Verify quota terms at deployment time. Review the real HTTP responses for the 404 status, CSP, caching and redirects. Keep the editor bound to the operator's loopback device. No account or host project was created in this workspace.

## Search Console

The private build disables crawling and has an empty sitemap. The release fixture generated 69 eligible routes at the current snapshot. Reader routes require explicit educator approval in the review field. The standalone NCERT course and original exercise sheets stay excluded pending review. The release build creates canonical URLs, an XML sitemap, structured data and English/Hindi alternates where available. Board pages with no directly checked resources, student state pages and search results are excluded. A single sitemap is sufficient at this size.

After publishing, add the site as a URL-prefix property in [Google Search Console](https://search.google.com/search-console/about) using an authorized operator account. Verify ownership using the provider’s supported method. If using an HTML verification file, include the supplied file in `public/` and rebuild. Submit `sitemap.xml`. Check the homepage, one board, the Hindi page and a lesson with URL Inspection. Confirm Google sees the intended canonical and no accidental noindex. Indexing is not guaranteed.

## Costs and optional integrations

No paid component is required. Free plans can cap bandwidth, builds, number of files, custom domains, logs and uptime. Check current terms and disable metered overage before deploying. A custom domain, email delivery, a database or traffic exceeding free limits can cost money later. None is enabled.

The sponsorship component returns nothing by default. It is limited to the ends of the homepage and library. Only after eligibility, privacy and editorial approval can a build supply both VITE_CONTEXTUAL_APPROVED and a public VITE_EDUCATIONAL_SPONSOR name. That renders labelled text only. No ad script, publisher ID, personalized ad slot or payment mechanism is integrated. A future AdSense integration requires separate review, provider consent controls and a CSP review.

To use PostgreSQL later, see [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md). For GitHub, use an approved empty repository and push the existing main branch only after the owner supplies the destination. Keep private reports, caches, build files and environment files out of version control.

## Maharashtra update · 26 December 2026

The Maharashtra dist ZIP is a fully built, non-indexed static snapshot. It contains the existing website and the Class 8 experience. Unpack the entire archive at the root of the origin. Do not upload only the class directory or edit the hashed asset names. Preserve queries on /class/8 for individual book links and support clean paths as described above.

For a replacement in the existing checkout, run node tests/mh-content.mjs and npm run coverage, then sh scripts/build-preview.sh. This script builds in a unique local staging folder. It retains the previous dist and .build folders in the logged workspace before switching the server output. A failed compilation leaves the running preview intact. Do not serve .cache. The two directory moves are not an atomic switch. For managed hosting, use a complete release upload and the provider’s rollback feature.

Test /class/8, /class/8?board=MSBSHSE&book=mh8-science&chapter=3 and /boards/msbshse. Use node tests/mh-ui.mjs and node tests/mh-chapters.mjs against port 3000. The personal Cloud address requires access to the owning environment. Its gateway can return 503 while that environment is unavailable even if the local tests passed.
