# Senior QA Agent Runbook

Use this file first for normal QA work. Open the longer architecture, skill, and workflow files only when a phase is unclear or the user asks for deeper review.

## Token-Saving Read Order

1. Read this runbook.
2. Read `context/INDEX.md`.
3. Read only the phase prompt needed:
   - `prompts/design.md`
   - `prompts/execute.md`
   - `prompts/automate.md`
4. Use checklists in `checklists/` for reviewer passes.
5. Use scripts for structural checks instead of spending AI review tokens on format validation.

## Artifact Contract

For each requirement, create or update only:

- `output/REQ-ID/REQ-ID-QA-Tracker.xlsx`
- `output/REQ-ID/REQ-ID-findings.md`
- Automation code under `automation-repo/`

Do not create separate requirement docs, traceability files, approval files, run reports, or validation reports unless the user explicitly asks.

## Phase Flow

```text
Design:
  Read context/INDEX.md
  Use prompts/design.md
  Use checklists/requirement-review.md
  Use checklists/test-case-review.md
  Create/update tracker
  Run tracker validator
  Stop for approval

Execute:
  Use prompts/execute.md
  Execute approved rows only
  Update tracker and findings
  Use checklists/bug-verification.md only if bugs are found

Automate:
  Use prompts/automate.md
  Preserve automation-repo structure and framework conventions
  Create parent-repository branch codex/REQ-ID-automation
  Limit changes to automation-repo plus required tracker/findings updates
  Add/update Playwright code
  Run npm run quality and targeted tests
  Use checklists/automation-review.md
  Stop for user code review
```

## Key Commands

Validate a tracker:

```bash
node qa-agent-system/scripts/validate-tracker.mjs qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx
```

Run automation quality:

```bash
cd qa-agent-system/automation-repo
npm run quality
```

Run one requirement suite:

```bash
cd qa-agent-system/automation-repo
npm run test:req -- req-auth-001
```

List one requirement suite without executing it:

```bash
cd qa-agent-system/automation-repo
npm run test:req -- req-auth-001 --list
```

Show the Playwright report:

```bash
cd qa-agent-system/automation-repo
npm run test:report
```

## Escalation To Full Docs

Open these only when needed:

- `EFFICIENT-WORKFLOW-GUIDE.md`: copyable user prompts and command recipes
- `SENIOR_QA_AGENT.md`: full operating rules
- `ARCHITECTURE.md`: system design and schema details
- `workflows/loop-engineering.md`: full maker-reviewer rules
- `skills/*.md`: phase-specific deep instructions
