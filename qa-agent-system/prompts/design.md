# Phase Prompt: Design

Use this prompt when the user gives a requirement and wants test cases.

## Read

- `qa-agent-system/RUNBOOK.md`
- `qa-agent-system/context/INDEX.md`
- `qa-agent-system/checklists/requirement-review.md`
- `qa-agent-system/checklists/test-case-review.md`

Open full domain or skill docs only if the brief context is insufficient.

## Do

1. Identify or create `REQ-ID`.
2. Analyze scope, acceptance criteria, assumptions, exclusions, data needs, risks, and testability concerns.
3. Run a compact requirement-review pass using the checklist.
4. Create or update `qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`.
5. Add review-ready test cases to the tracker.
6. Run a compact test-case-review pass using the checklist.
7. Set workbook and test-row approval status to `Pending Review`.
8. Set new run statuses to `Not Run`.
9. Run tracker validation.
10. Stop for approval.

## Do Not

- Execute tests.
- Create automation.
- Create separate requirement, traceability, approval, validation, or run-report files.
