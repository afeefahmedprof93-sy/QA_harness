# Phase Prompt: Execute

Use this prompt after the tracker or chat approval confirms test cases are approved.

## Read

- `qa-agent-system/RUNBOOK.md`
- `qa-agent-system/context/INDEX.md`
- `qa-agent-system/checklists/bug-verification.md` only if bugs are found

Open full skill docs only if execution rules are unclear.

## Do

1. Confirm row-level approval in the tracker. If the user approved tests in chat, update the corresponding rows to `Approved` before execution; workbook approval means every row is approved.
2. Execute only test rows whose `Approval Status` is `Approved`.
3. Update the same tracker:
   - Actual Result
   - Run Status
   - Finding Type
   - Finding ID
4. Create or update `qa-agent-system/output/REQ-ID/REQ-ID-findings.md`.
5. If bugs are found, run one compact bug-verification pass using the checklist.
6. Run tracker validation.

## Do Not

- Execute any row that is not marked `Approved`. A request to execute all tests must first be recorded by approving all applicable rows in the tracker.
- Create separate run reports.
- Start automation unless the user asks for execution plus automation.
