# Master task tracker — Maharashtra completion

Baseline branch: `main`  
Baseline commit: `08d3fb0d8d6189fb372479431be427be74020ba2`  
Working branch: `work/maharashtra-completion-2026-12`  
Checkpoint date: 2026-12-27

This tracker records verified repository facts and the next implementation queue. It is not a completion claim.

## Verified starting point

- Repository is public and writable by the connected GitHub account; default branch is `main`.
- A non-destructive work branch was created from the inspected main commit.
- The existing React, TypeScript and Vite application, data catalogue, Maharashtra modules, tests and project documentation are present.
- Class 8 Marathi Mathematics textbook `mh-801020004` has 17 ordered chapter headings in `data/chapters.json`.
- `docs/mhClass8Session.md` verifies the publisher PDF URL and chapter sequence, but explicitly leaves 2026–27 prescription/session applicability unassigned.
- Existing Marathi Mathematics learning data covers chapters 1–8 in notes, extra activities, solutions and papers. `data/mhRegionalCoverage.json` records only chapters 1–8.
- Existing `tests/mh-marathi.mjs` intentionally expects chapter 9 to remain textbook-only. Do not weaken that assertion to disguise missing content.
- `PROJECT_STATUS.md`, `TASKS.md`, `MH_TRACKER.md`, `MH_PROGRESS.md`, `CONTENT_COVERAGE.md`, `TEST_REPORT.md`, `SECURITY_REPORT.md`, `KNOWN_LIMITATIONS.md` and `DEPLOYMENT_GUIDE.md` already exist. Read their complete current versions before changing them.

## Priority queue

| ID | Priority | Work | Status / evidence |
|---|---:|---|---|
| MH-001 | P0 | Reconcile latest main and inspect repository tree/history before implementation | Branch created from main SHA above; no local checkout or working-tree diff available through the connected GitHub interface |
| MH-002 | P1 | Class 8 Marathi Mathematics chapters 9–17: author original notes, practice, answer keys and papers only after chapter content and exercise references are verified | Open; currently textbook-only |
| MH-003 | P1 | Extend Class 8 exercise coverage; independently recalculate every numerical answer and retain official PDF page anchors | Open; current selected-answer collection is not complete exercise coverage |
| MH-004 | P1 | Verify 2026–27 prescribed editions, subject combinations and rollout notices per class, medium and book | Open; session evidence explicitly unassigned for Class 8 examples |
| MH-005 | P1 | Review all Class 8 notes, solutions, diagrams and marking keys with a Maharashtra educator | Open; no human approval asserted |
| MH-006 | P2 | Expand Classes 9–10 SSC subjects and verified assessment references | Open; existing catalogue mappings are not full curriculum coverage |
| MH-007 | P2 | Expand Classes 11–12 HSC by verified stream and subject combination | Open; existing catalogue mappings are not full curriculum coverage |
| MH-008 | P3 | Build Classes 1–7 from verified publisher indexes and applicable subject sets | Open; current tracker records one Mathematics book per class, with sparse contents for Classes 3–7 |
| MH-009 | P3 | Verify regional-medium indexes and author/review each medium independently | Open |
| MH-010 | P1 | Run all available lint, type, data, build, browser, SEO, security and dependency checks in a Node 24 checkout | Not run in this GitHub-only session; do not report as passing |
| MH-011 | P2 | Verify preview/deployment configuration and perform a staged deployment only after tests pass | Not run; hosting guide says preview is private and manual update may be required |
| MH-012 | P1 | Keep task, status, handover, coverage and test evidence synchronized at every verified milestone | In progress |

## Execution constraints

- Preserve `main`; use this branch and ordinary fast-forward/PR workflows.
- Never force-push, overwrite uninspected changes, or publish unreviewed content.
- Do not invent syllabus/session facts, exercise references, answer keys, paper patterns or educator approval.
- Official textbook PDFs remain at the publisher; write independent explanations.
- Keep non-Maharashtra board work unchanged.
- No local Node/browser execution or live deployment is claimed from GitHub API inspection alone.

## Next exact action

Fetch the latest `main` ref again, compare it with this branch, then obtain a reproducible Node 24 checkout and run the existing baseline checks before modifying the Class 8 Marathi Mathematics data and its tests. If a local checkout is unavailable, continue only with source-grounded GitHub edits and clearly mark build/browser verification blocked.
