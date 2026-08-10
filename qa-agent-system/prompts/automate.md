# Phase Prompt: Automate

Use this prompt after test cases are approved and selected for automation.

## Read

- `qa-agent-system/RUNBOOK.md`
- `qa-agent-system/context/INDEX.md`
- `qa-agent-system/checklists/automation-review.md`
- The Reference Framework section in `qa-agent-system/skills/automation-scripting.md`
- Existing relevant page objects and specs

Open full automation skill docs only if framework rules are unclear.

## Do

1. Work from inside `qa-agent-system/automation-repo/`.
2. Create or switch to parent-repository branch `codex/REQ-ID-automation` while working from inside `qa-agent-system/automation-repo/`.
3. Inspect the local automation repo structure before scripting, including relevant `src/pages/`, `src/data/`, `src/utils/fixtures.ts`, existing specs under `tests/<module>/`, and config/package scripts.
4. Add/update Playwright TypeScript code using the repo's existing Page Object Model boundaries, naming, folder layout, fixtures, data helpers, selectors, and command conventions.
5. Follow the Reference Framework conventions from `skills/automation-scripting.md`; if the local repo and reference appear to disagree, prefer the local repo and document the reason.
6. Keep test titles linked to tracker test case IDs.
7. Avoid arbitrary waits and brittle selectors.
8. Run:
   - `npm run quality`
   - `npm run test:req -- req-id-001` when a requirement spec exists
   Record a blocker in findings if a mandatory check cannot run; do not treat skipped checks as passed.
9. Update the tracker automation columns.
10. Run one compact automation-review pass using the checklist.
11. Stop for user code review before push or merge.

## Do Not

- Make unrelated changes outside `qa-agent-system/automation-repo/`; only required tracker/findings updates may be outside it.
- Push or merge before user approval.
- Create separate automation summaries unless requested.
