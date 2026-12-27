# Project status

## Linear equations checkpoint

Practice Sets 1.3–1.5 added 20 worked answers. The two SSC books now have 66 solutions. Next is Problem Set 1 on PDF pages 37–39. The staged build passed with 167 routes, along with data, import, lint and Class 8 content checks. The Chromium test in tests/ssc-linear.mjs checked 36 answers and source links, with layout at 320, 768 and 1440 pixels. Educator review pending.

## 27 December 2026 · SSC update

The current priority is Class 10 SSC English Mathematics. Both volumes have study room materials. No subject has full verified coverage. See QUALITY_REPORT.md, PROGRESS.json, MISSING_CONTENT.json and DEPLOYMENT_REPORT.md. Older Class 8 work remains available.


| Area | Status |
|---|---|
| Project | Bharat Study Hub. Vite, React and TypeScript frontend, generated static routes, Node preview and private editorial server, optional PostgreSQL schema |
| Repository | Public main is published and tracks origin. See HANDOVER.md for verification |
| Preview | Existing Cloud port 3000. See DEPLOYMENT_GUIDE.md for staging and rollback |
| Focus | Maharashtra State Board. Other boards are outside the current content scope |
| Class 8 | Five English-medium editions have 84 structured guides and 149 selected solutions or reading responses. Eight Marathi mathematics chapters add notes, eight selected answers, 40 interactive items and eight printable chapter papers. The combined Class 8 library now has 92 guides, 157 selected answers, 460 interactive items, 184 written prompts and 129 printable arrangements |
| Source evidence | 27 added Balbharati PDF links returned HTTP 200 with PDF signatures at the 26 December check |
| Verification | Session applicability and educator review remain open. See MH_TRACKER.md and TEST_REPORT.md |
| Other Maharashtra classes | Reachable in the class picker. Coverage varies by edition, subject, stream and medium |

## Active priorities

1. Close Class 8 edition and medium gaps. Verify current prescriptions, remaining exercise coverage, curriculum alignment, translations and official exam material with publisher evidence and an educator.
2. Expand Classes 1–7 and then the Classes 9–12 subject, medium and stream sets from verified sources.
3. Retain the release evidence and run the checks in AGENTS.md before updating the preview.

## Migration verification

Recovered the eight uncommitted documents and added the shared workflow files. Formatting, TypeScript, staged build, browser regression, content, editor, database role checks, SEO and dependency audit passed. The owner approved public access. The full source tree and Git history were pushed to the previously empty main branch. The first remote commit and its 118-file tree matched the verified local checkpoint. The existing Class 8 preview responded with 200 on port 3000 in the Cloud workspace.
