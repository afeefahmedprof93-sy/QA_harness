# Skill: Automation Scripting

Use this skill after approved tests are executed or selected for regression automation.

## Goal

Create maintainable Playwright TypeScript automation in the shared automation folder:

`qa-agent-system/automation-repo/`

Then update the Excel tracker with automation status and file paths.

For every new requirement, create a requirement branch before scripting:

`codex/REQ-ID-automation`

Create that parent-repository branch while working from inside `qa-agent-system/automation-repo/`. Keep changes limited to `qa-agent-system/automation-repo/` plus required tracker and findings updates.

## Reference Framework

Follow the style of:

https://github.com/afeefahmedprof93-sy/playwright-ui-automation-lab

Key conventions:

- Playwright Test with TypeScript.
- Page Object Model.
- Page classes under `src/pages/`.
- Test data under `src/data/`.
- Custom fixtures under `src/utils/fixtures.ts`.
- Specs grouped by domain under `tests/<module>/`.
- Test titles include approved test case IDs.
- Generated emails are used for registration/account tests.
- Created accounts are cleaned up when the product supports cleanup.

## Required Actions

1. From inside `qa-agent-system/automation-repo/`, start from the parent repository main branch and create `codex/REQ-ID-automation`.
2. Create or update scripts under `qa-agent-system/automation-repo/`.
3. Keep selectors in page objects when reused.
4. Use Playwright assertions for business-visible outcomes.
5. Avoid arbitrary sleeps.
6. Keep tests deterministic and parallel-safe.
7. Run `npm run quality`.
8. Run the relevant Playwright tests.
9. Inspect the HTML report with `npm run test:report` after test execution when a report is available.
10. Run one automation reviewer pass from `qa-agent-system/workflows/loop-engineering.md`.
11. Apply valid review feedback.
12. Update the tracker:
   - `Automation Status`
   - `Automation Result`
   - `Automation File`
13. If any mandatory check cannot run, record a blocker in `REQ-ID-findings.md`; skipped checks are not passed checks.
14. Stop for user code review before pushing or merging.

## Quality Commands

Run these from inside `qa-agent-system/automation-repo/`:

```bash
npm run quality
npm run test:<module>
npm run test:report
```

`npm run quality` includes:

- `npm run check:deps`
- `npm run typecheck`
- `npm run lint`
- `npm run format:check`
- `npm run test:list`

Automation must not be marked `Verified` unless the relevant Playwright automation executed successfully.

## Automation Review Rules

- Run one reviewer pass only.
- Review Page Object Model boundaries, selector reliability, data setup, cleanup, assertions, retries, evidence settings, and branch scope.
- Ensure test titles include approved test case IDs.
- Ensure the tracker points to files in `qa-agent-system/automation-repo/`.
- Do not push or merge before user approval.

## Automation Status Meaning

- `Not Automated`: no automation exists.
- `Planned`: automation is recommended but not created.
- `Automated`: script exists but has not been verified.
- `Verified`: script was run successfully.

## Output Rules

- Do not create a separate automation summary file unless the user asks.
- Put run instructions in `qa-agent-system/automation-repo/README.md`.
- Keep generated dependency folders and test reports out of tracked source when possible.
