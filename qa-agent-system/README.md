# Senior QA Agent System

This is a clean, Excel-first QA agent workflow for Automation Exercise and future software-under-test contexts. It now uses loop engineering: a primary QA agent creates the work, then a reviewer QA agent challenges it before the system moves forward.

For efficient day-to-day use, start with `RUNBOOK.md`, `EFFICIENT-WORKFLOW-GUIDE.md`, `context/INDEX.md`, and one phase prompt from `prompts/`. Use the longer skill and workflow documents only when extra detail is needed.

## Output Model

For each requirement, track only three things:

| Output | Purpose |
|---|---|
| `REQ-ID-QA-Tracker.xlsx` | Requirement, test cases, approval status, run status, automation status, finding links |
| `REQ-ID-findings.md` | Bugs, observations, blockers, and risks |
| `qa-agent-system/automation-repo/` | Shared runnable Playwright automation folder inside this repository |

The reusable instructions live in `qa-agent-system/skills/`. These files guide how the agent designs tests, executes them, reports findings, and writes automation. They are not per-requirement tracking files.

| Skill | Purpose |
|---|---|
| `skills/test-design-tracker.md` | Generate review-ready test cases inside the Excel tracker |
| `skills/execution-and-findings.md` | Execute approved tests, update the tracker, and write findings |
| `skills/automation-scripting.md` | Create Playwright automation and update automation status |
| `workflows/loop-engineering.md` | Maker-reviewer loop rules for analysis, test design, bug verification, and automation review |

Example:

```text
qa-agent-system/output/REQ-AUTH-001/
├── REQ-AUTH-001-QA-Tracker.xlsx
└── REQ-AUTH-001-findings.md

qa-agent-system/automation-repo/
├── src/
├── tests/
└── playwright.config.ts
```

## Loop Engineering

The system uses review loops where quality benefits most:

| Phase | Reviewer Loop | Maximum |
|---|---|---:|
| Requirement analysis | Another QA agent reviews understanding, assumptions, risks, and open questions | 3 |
| Test case generation | Another QA agent reviews coverage, traceability, data, steps, and expected results | 3 |
| Bug verification | Another QA agent confirms or reclassifies bugs after execution | 1 |
| Automation scripting | Another QA agent reviews the code before user review | 1 |

Loops stop early when the reviewer finds no meaningful issues. If the requirement is unclear, the agent should ask you concise questions before continuing.

## How To Use

### Step 1: Ask For Test Design

```text
Use qa-agent-system/RUNBOOK.md and qa-agent-system/prompts/design.md.

Requirement:
<paste requirement here>

Target environment:
https://automationexercise.com/

Task:
Analyze the requirement, create/update the Excel QA tracker, generate review-ready test cases, and stop for approval before execution or automation.
```

The agent creates:

```text
qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx
```

Before test cases are finalized, the agent runs the requirement-analysis loop and the test-case review loop. Review and edit the final test cases directly in this workbook.

### Step 2: Approve

Approve by either:

- Setting all intended test rows to `Approval Status = Approved`, or
- Setting workbook `Approval Status` to `Approved`, which means every test row is approved, or
- Telling the agent: `The test cases are approved.`

Row-level approval is authoritative for execution. If approval is given in chat, the agent must record it in the relevant test rows before executing. Rows left `Pending Review` or `Changes Requested` must not be executed.

### Step 3: Execute And Automate

```text
The test cases are approved.
Use qa-agent-system/prompts/execute.md and qa-agent-system/prompts/automate.md.
Execute the tests, update the Excel tracker, create findings if needed, and create automation scripts.
```

The agent updates:

- Run status in the same tracker
- Actual result in the same tracker
- Automation status in the same tracker
- Finding IDs in the same tracker
- Findings in `REQ-ID-findings.md`
- Scripts under `qa-agent-system/automation-repo/`

If bugs are found, the agent runs one reviewer verification pass before finalizing the bug list.

### Step 4: Review Automation Code

After automation is generated, the agent runs one code-review loop and stops for your review before push or merge.

For new requirements, create a parent-repository branch:

```text
codex/REQ-ID-automation
```

Keep the branch changes limited to `qa-agent-system/automation-repo/` plus the required tracker and findings updates. The agent should not push or merge until you approve the code.

## Tracker Template

Reusable workbook template:

```text
qa-agent-system/templates/QA-Requirement-Tracker-Template.xlsx
```

The workbook includes:

- `Overview` sheet for requirement, approval, execution, automation summary
- `Test Cases` sheet for review and execution tracking, including per-test-case `Approval Status`
- Status dropdowns for approval, run status, automation status, findings, and priority

## Current Example

Completed auth requirement:

```text
qa-agent-system/output/REQ-AUTH-001/REQ-AUTH-001-QA-Tracker.xlsx
qa-agent-system/output/REQ-AUTH-001/REQ-AUTH-001-findings.md
qa-agent-system/automation-repo/
```

## Shared Automation Repo

Canonical automation location:

```text
qa-agent-system/automation-repo/
```

Common commands:

```bash
cd qa-agent-system/automation-repo
npm install
npx playwright install chromium
npm run quality
npm run test
```

For one requirement branch:

```bash
git checkout main
git pull
git checkout -b codex/REQ-ID-automation
```

`qa-agent-system/output/REQ-ID/evidence/` may be used for supporting screenshots, traces, videos, or downloads. It is not a separate report; reference evidence from the tracker or `REQ-ID-findings.md`.

Run one requirement suite by ID:

```bash
npm run test:req -- req-auth-001
```

## Source References

- Automation Exercise: https://automationexercise.com/
- Official UI test cases: https://automationexercise.com/test_cases
- Official API list: https://automationexercise.com/api_list
- Automation framework reference: https://github.com/afeefahmedprof93-sy/playwright-ui-automation-lab
