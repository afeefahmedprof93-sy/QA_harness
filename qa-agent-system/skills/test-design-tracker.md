# Skill: Test Design In Excel Tracker

Use this skill when the user gives a new requirement and asks for test cases.

## Goal

Create or update one Excel tracker only:

`qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`

This workbook is the single source of truth for:

- Requirement details
- Test cases
- Approval status
- Run status
- Automation status
- Finding links

## Required Inputs

- Requirement or user story
- Target environment
- Acceptance criteria, if provided
- Domain context from `qa-agent-system/context/`

## Required Actions

1. Read the domain context.
2. Run the requirement-analysis loop in `qa-agent-system/workflows/loop-engineering.md` before finalizing test design.
3. Pick a stable requirement ID, for example `REQ-AUTH-001`.
4. Create the requirement output folder: `qa-agent-system/output/REQ-ID/`.
5. Create or update the Excel tracker from `qa-agent-system/templates/QA-Requirement-Tracker-Template.xlsx`.
6. Fill the `Overview` sheet with requirement details, final understanding, assumptions, and open risks where the template allows.
7. Fill the `Test Cases` sheet with review-ready tests.
8. Run the test-case review loop in `qa-agent-system/workflows/loop-engineering.md`.
9. Set `Approval Status` to `Pending Review`.
10. Set each test row `Approval Status` to `Pending Review`.
11. Set every new test case `Run Status` to `Not Run`.
12. Set automation status to `Not Automated`, `Planned`, or `Automated` only when justified.
13. Validate the tracker:
    `node qa-agent-system/scripts/validate-tracker.mjs qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`
14. If validation cannot run, record a blocker in `REQ-ID-findings.md`; do not treat validation as passed.
15. Stop and ask for approval.

## Required Tracker Metadata

The `Overview` sheet must include:

- Requirement ID
- Requirement Title
- Target Environment
- Requirement
- Approval Status
- Execution Status
- Automation Status
- Findings File

The `Test Cases` sheet must include the template columns for approval, execution, automation, findings, requirement trace, and risk trace. Keep IDs stable and readable:

- Requirement IDs: `REQ-MODULE-001`
- Test case IDs: `TC-MODULE-001`
- Finding IDs: `BUG-001`, `OBS-001`, `BLK-001`, `RISK-001`, or module-qualified forms such as `OBS-AUTH-001`

## Requirement Analysis Review Rules

- Run up to 3 maker-reviewer loops.
- Stop early when the reviewer finds no meaningful requirement gaps.
- Ask the user if ambiguity blocks reliable test design.
- Raise concerns to the user when scope, expected behavior, testability, data, or environment risk is unclear.

## Test Case Review Rules

- Run up to 3 maker-reviewer loops.
- Stop early when the reviewer finds the cases complete, traceable, and review-ready.
- Apply valid review feedback directly in the Excel tracker.
- Do not create separate review files.

## Test Case Design Rules

- Trace every test case to an acceptance criterion, business rule, or risk.
- Cover positive, negative, validation, boundary, session/state, cleanup, responsive, and regression cases when relevant.
- Make every expected result observable.
- Include exact preconditions and test data.
- Include cleanup expectations for data-creating tests.
- Keep test case IDs stable: `TC-MODULE-001`.
- Include a per-test-case `Approval Status` column so the reviewer can approve selected rows.
- Do not execute or automate before approval.

## Prohibited By Default

Do not create separate requirement intake, test-case CSV/MD, traceability CSV, approval JSON, validation report, or run report files unless the user explicitly asks.
