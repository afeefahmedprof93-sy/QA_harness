# QA Automation Repo

This is the shared automation repo for Senior QA Agent regression scripts.

## Branch Workflow

For each requirement:

```bash
cd qa-agent-system/automation-repo
git checkout main
git pull
git checkout -b codex/REQ-ID-automation
```

This directory is part of the parent repository. Create the branch while working from this directory, then keep changes limited to automation files plus required tracker/findings updates.

Add or update tests in this repo, then run:

```bash
npm install
npx playwright install chromium
npm run quality
npm run test
```

`npm run quality` performs the quick code-quality gate:

- Local dependency check
- TypeScript validation
- Repo lint, ESLint, and Prettier format checks
- Playwright test discovery through `playwright test --list`

Run migrated requirement suites individually:

```bash
npm run test:auth
npm run test:checkout
npm run test:products
npm run test:req -- req-auth-001
npm run test:req -- req-auth-001 --list
```

Inspect the latest HTML report when a suite has been run:

```bash
npm run test:report
```

After the agent's automation review pass, the code is ready for user review. Push and merge only after user approval.

## Conventions

- Playwright Test with TypeScript
- Page Object Model under `src/pages/`
- Test data under `src/data/`
- Fixtures under `src/utils/`
- Specs grouped under `tests/<module>/`
- Test titles include tracker test case IDs
- Generated accounts must use unique emails and be cleaned up where supported
- Keep screenshots, videos, traces, reports, and `node_modules/` out of source control
- Do not use `test.only`, `page.pause`, arbitrary `waitForTimeout`, or brittle `nth-child` selectors
- Keep screenshot, video, trace, and HTML reporter settings enabled in `playwright.config.ts`

## Tracker Linkage

The Excel tracker should point `Automation File` values to files under this repo, for example:

```text
qa-agent-system/automation-repo/tests/checkout/req-checkout-001.spec.ts
```
