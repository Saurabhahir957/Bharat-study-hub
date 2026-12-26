# Bharat Study Hub agent instructions

These instructions apply to the repository root and its descendants. The shared source repository is GitHub at Saurabhahir957/Bharat-study-hub. The Cloud preview is a serving instance. Keep the project usable from a clean clone.

## Start a session

1. Run `git status --short --branch`, `git remote -v`, and `git fetch --prune origin`. Check the fetched branch and compare it with local HEAD. If fetch fails, preserve local work and record the error.
2. Read PROJECT_STATUS.md, HANDOVER.md, TASKS.md, MH_TRACKER.md, and any narrower instructions in the paths you edit.
3. Preserve uncommitted files. Inspect diffs before applying changes. If branches have diverged, inspect both histories, coordinate with the owner as needed, and integrate both sets of changes. Use ordinary pushes. Never reset or force-push shared branches as a shortcut.
4. Work from the last verified checkpoint. Maharashtra State Board has priority. Start with Class 8 gaps, then remaining Maharashtra classes and streams. Keep other board development paused.

## Content and privacy

Use current Balbharati, MSCERT, or Maharashtra Board evidence. For each edition, preserve the official URL, medium, index order, session evidence, and status. Keep lesson and solution keys tied to that edition. Document provenance and review status in MH_TRACKER.md. A reachable PDF confirms a link at check time. Session applicability, academic accuracy, and educator approval each need their own evidence.

Keep publisher textbooks and papers at their source. Write independent notes, worked explanations, and exercises. Mark mock papers and sample responses as independent. Translation and alternative-medium content require their own review. Retain accessible labels for green answers, blue concepts, purple formulas, orange tips, and red common mistakes.

Commit only reviewed project data and redistributable assets. Exclude credentials, environment values, private reports, real student data, dependencies, build output and caches. The staff editor stays on loopback. Never send credentials through chat, issue text, logs, browser code, or Git remote URLs.

## Verify and checkpoint

Run `npm run lint`, `npm run typecheck`, `node tests/mh-content.mjs`, and `npm run test:data`. Run the production build and checks in [RESUME.md](RESUME.md). For interface changes use `npm test`, `node tests/mh-ui.mjs`, and the chapter sweep when applicable. Record exact commands and real results in TEST_REPORT.md.

After a verified milestone update TASKS.md, PROJECT_STATUS.md and HANDOVER.md, then commit and push. Verify the remote branch tip. Record blocked checks and partial coverage. Retain the authorized preview endpoint and use the staged build process in DEPLOYMENT_GUIDE.md. Keep hosting and tools free. The live preview may need manual updates after a verified GitHub commit.
