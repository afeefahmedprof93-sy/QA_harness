# Skill: Execution And Findings

Use this skill after test cases are approved.

## Goal

Execute approved tests, update the same Excel tracker, and record findings in one findings file.

## Required Files

- Tracker: `qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`
- Findings: `qa-agent-system/output/REQ-ID/REQ-ID-findings.md`

## Entry Criteria

- The tracker exists.
- At least one test row has `Approval Status = Approved`, or the user explicitly approved the test cases in chat and that approval can be recorded in the relevant rows.
- Approved test cases are present in the `Test Cases` sheet.

## Required Actions

1. If the user approved in chat, update each selected test row `Approval Status` to `Approved`; set workbook `Approval Status` to `Approved` only when all rows are approved.
2. Execute only rows whose `Approval Status` is `Approved`. If the user asks to execute all tests, first record that approval by setting all applicable rows to `Approved`.
3. Update each test row:
   - `Actual Result`
   - `Run Status`: `Pass`, `Fail`, `Blocked`, or `Not Run`
   - `Finding Type`
   - `Finding ID`
4. Create or update `REQ-ID-findings.md`.
5. Separate confirmed bugs from observations, blockers, and risks.
6. If bugs are found, run one reviewer verification pass before finalizing bugs.
7. Do not create a separate run report unless explicitly requested.

## Bug Verification Review

When any bug is found:

- Run one reviewer pass only.
- Confirm reproducibility when possible.
- Verify expected result, actual result, severity, priority, and affected test IDs.
- Reclassify weak findings as observations, blockers, or risks when appropriate.
- Attach or reference screenshots, videos, traces, console evidence, network evidence, or explain why evidence is unavailable.
- Update only the same tracker and `REQ-ID-findings.md`.

## Finding Rules

- Bug: expected behavior is violated.
- Observation: behavior is surprising, risky, inconsistent, or unclear but not definitively wrong.
- Blocker: environment, access, tooling, or data prevents execution.
- Risk: future quality risk that should be tracked even without a current defect.

## Required Finding Details

For each bug or meaningful observation, include:

- Finding ID
- Type
- Severity
- Priority
- Related test case ID
- Environment
- Steps or context
- Expected result
- Actual result
- Evidence or reason evidence is unavailable
- Recommendation
