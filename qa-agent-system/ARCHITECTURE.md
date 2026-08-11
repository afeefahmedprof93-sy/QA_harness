# Senior QA Agent Architecture

## Purpose

This system is a lightweight QA operating model for requirement analysis, test design, test execution, defect reporting, and regression automation.

The architecture intentionally keeps per-requirement output small:

- One Excel QA tracker
- One findings file
- Shared Playwright automation code

## System Map

```mermaid
flowchart TD
  User["User / QA Reviewer"]
  Agent["Senior QA Agent"]
  Context["Domain Context\ncontext/"]
  Workflow["Loop Workflow\nworkflows/loop-engineering.md"]
  Skills["QA Skills\nskills/"]
  Template["Tracker + Findings Templates\ntemplates/"]
  Tracker["REQ-ID-QA-Tracker.xlsx"]
  Findings["REQ-ID-findings.md"]
  Automation["Automation Folder\nautomation-repo/"]
  Quality["Validation + Quality Checks"]

  User --> Agent
  Agent --> Context
  Agent --> Workflow
  Agent --> Skills
  Skills --> Template
  Skills --> Tracker
  Skills --> Findings
  Skills --> Automation
  Tracker --> Quality
  Automation --> Quality
  Quality --> User
```

## Main Components

| Component | Location | Responsibility |
|---|---|---|
| Operating prompt | `SENIOR_QA_AGENT.md` | Defines the agent's required behavior, artifact contract, gates, and working style. |
| Config | `agent.yaml` | Declares the agent, context files, templates, skill files, artifact locations, approval gates, and automation repo rules. |
| Context | `context/` | Captures product/domain rules, risk areas, data rules, and automation style. |
| Workflow | `workflows/loop-engineering.md` | Defines maker-reviewer loops for requirement analysis, test design, bug verification, and automation review. |
| Skills | `skills/` | Phase-specific instructions for tracker creation, execution/findings, and automation scripting. |
| Templates | `templates/` | Reusable Excel tracker and findings templates. |
| Requirement output | `output/REQ-ID/` | Holds the tracker, findings, and optional supporting evidence for a requirement. |
| Automation folder | `automation-repo/` | Playwright TypeScript codebase for regression automation inside the parent repository. |

## Requirement Lifecycle

```mermaid
flowchart LR
  A["Requirement intake"] --> B["Read domain context"]
  B --> C["Requirement analysis loop\nmax 3"]
  C --> D["Create/update tracker"]
  D --> E["Test-case review loop\nmax 3"]
  E --> F{"Approved?"}
  F -- "No" --> E
  F -- "Yes" --> G["Execute approved tests"]
  G --> H["Update tracker + findings"]
  H --> I{"Bugs found?"}
  I -- "Yes" --> J["Bug verification loop\nmax 1"]
  I -- "No" --> K["Automation scripting"]
  J --> K
  K --> L["Automation quality gates"]
  L --> M["Automation review loop\nmax 1"]
  M --> N["Stop for user code review"]
```

## Artifact Contract

For every requirement, create or update only these requirement artifacts unless the user explicitly asks for more:

```text
qa-agent-system/output/REQ-ID/
├── REQ-ID-QA-Tracker.xlsx
├── REQ-ID-findings.md
└── evidence/
```

`evidence/` is optional supporting storage for screenshots, traces, videos, or downloads. It is not a separate report; reference evidence from the tracker or `REQ-ID-findings.md`.

Automation belongs in the shared automation folder:

```text
qa-agent-system/automation-repo/
├── src/
├── tests/
├── scripts/
└── playwright.config.ts
```

## Tracker Metadata Schema

The Excel tracker is the single source of truth for requirement, approval, execution, findings, and automation linkage.

### Overview Sheet

| Field | Required | Purpose |
|---|---:|---|
| Requirement ID | Yes | Stable ID such as `REQ-AUTH-001`. |
| Requirement Title | Yes | Short human-readable title. |
| Target Environment | Yes | Environment or base URL used for test design/execution. |
| Owner/Reviewer | Recommended | Person reviewing or approving the tracker. |
| Requirement | Yes | Source requirement or final testable understanding. |
| Approval Status | Yes | Workbook-level approval gate. |
| Approval Date | Recommended after approval | Date approval was granted. |
| Execution Status | Yes | Overall execution progress. |
| Automation Status | Yes | Overall automation progress. |
| Findings File | Yes | Relative path or filename for `REQ-ID-findings.md`. |

### Test Cases Sheet

Required columns:

```text
Test Case ID
Approval Status
Module
Title
Scenario Type
Priority
Severity/Risk
Preconditions
Test Data
Steps
Expected Result
Actual Result
Run Status
Automation Status
Automation Result
Automation File
Finding Type
Finding ID
Requirement Trace
Risk Trace
Notes
```

Expected ID formats:

- Requirement IDs: `REQ-MODULE-001`
- Test case IDs: `TC-MODULE-001`
- Finding IDs: `BUG-001`, `OBS-001`, `BLK-001`, `RISK-001`, or module-qualified forms such as `OBS-AUTH-001`

## Approval Gates

| Gate | Rule |
|---|---|
| Before execution | Row-level approval is authoritative; workbook approval means all rows are approved, and chat approval must be recorded in selected rows before execution. |
| Before automation | Test cases must be approved or explicitly selected for regression automation. |
| Before push or merge | Automation code must pass review and stop for user code review. |

## Branch Boundary

Automation branches are parent-repository branches, but their changes should be limited to automation code plus required tracker/findings updates:

```text
qa-agent-system/automation-repo/
```

For each requirement, create the branch while working from inside that directory:

```bash
cd qa-agent-system/automation-repo
git checkout main
git pull
git checkout -b codex/REQ-ID-automation
```

Do not describe `automation-repo/` as an independent Git repository unless it has its own `.git` directory.

## Quality Gates

Tracker validation:

```bash
node qa-agent-system/scripts/validate-tracker.mjs qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx
```

Automation validation:

```bash
cd qa-agent-system/automation-repo
npm run quality
```

The automation quality command runs:

- TypeScript validation
- Repo lint, ESLint, and Prettier format checks
- Playwright test listing/report configuration sanity checks

Requirement suites can be run individually:

```bash
npm run test:auth
npm run test:checkout
npm run test:products
```

## Improvement Principles

- Keep the tracker authoritative.
- Keep findings concise and evidence-backed.
- Keep automation reusable through page objects, fixtures, and test data factories.
- Add validation scripts before adding more documents.
- Keep automation branches scoped to `automation-repo/` plus required tracker/findings updates so QA process files and automation code do not blur ownership.
