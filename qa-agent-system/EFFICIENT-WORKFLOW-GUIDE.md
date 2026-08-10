# Efficient Workflow Guide

Use these short prompts to keep QA tasks focused and reduce AI token usage.

## New Test Design

```text
Use qa-agent-system/RUNBOOK.md and qa-agent-system/prompts/design.md.

Requirement:
<paste requirement>

Target environment:
<url>

Create/update the Excel QA tracker with review-ready test cases, validate it, and stop for approval.
```

Expected output:

- `qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`
- No execution yet
- No automation yet

## Approve Test Cases

Approve by either:

- Setting selected test rows to `Approved`
- Setting workbook `Approval Status` to `Approved`, which means all test rows are approved
- Telling the agent: `The test cases for REQ-ID are approved.`

Row-level approval is authoritative. Chat approval must be recorded in the relevant tracker rows before execution, and rows not marked `Approved` must not be executed.

## Execute Approved Tests

```text
Use qa-agent-system/RUNBOOK.md and qa-agent-system/prompts/execute.md.

The test cases for REQ-ID are approved.
Execute approved rows only, update the tracker, update findings, validate the tracker, and stop.
```

Expected output:

- Updated `REQ-ID-QA-Tracker.xlsx`
- Updated `REQ-ID-findings.md`
- Bug verification checklist used only if bugs are found

## Create Automation

```text
Use qa-agent-system/RUNBOOK.md and qa-agent-system/prompts/automate.md.

Create/update automation for REQ-ID in qa-agent-system/automation-repo only.
Run npm run quality and npm run test:req -- req-id-001 --list.
Stop for my code review before push or merge.
```

Expected output:

- Playwright code under `qa-agent-system/automation-repo/`
- Tracker automation columns updated
- Automation review checklist completed
- No push or merge before user approval
- Any mandatory validation that cannot run is recorded as a blocker instead of treated as passed

## Combined Execute And Automate

Use this only when the tracker is already approved and you want execution plus automation in one request.

```text
Use qa-agent-system/RUNBOOK.md, qa-agent-system/prompts/execute.md, and qa-agent-system/prompts/automate.md.

The test cases for REQ-ID are approved.
Execute approved rows only, update the tracker and findings, then create/update automation in qa-agent-system/automation-repo only.
Run tracker validation, npm run quality, and npm run test:req -- req-id-001 --list.
Stop for my code review before push or merge.
```

## Manual Commands

Validate a tracker:

```bash
node qa-agent-system/scripts/validate-tracker.mjs qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx
```

Run automation quality:

```bash
cd qa-agent-system/automation-repo
npm run quality
```

List one requirement suite:

```bash
cd qa-agent-system/automation-repo
npm run test:req -- req-auth-001 --list
```

Run one requirement suite:

```bash
cd qa-agent-system/automation-repo
npm run test:req -- req-auth-001
```

Open the latest Playwright HTML report:

```bash
cd qa-agent-system/automation-repo
npm run test:report
```

## Token-Saving Rules

- Start with `RUNBOOK.md`, not the full operating prompt.
- Use only one phase prompt when possible.
- Use `context/INDEX.md` before full context files.
- Use checklists for reviewer passes.
- Let validation scripts catch structure issues.
- Open `SENIOR_QA_AGENT.md`, `ARCHITECTURE.md`, workflow, or skill files only when extra detail is needed.
