# Phase Prompt: Execute

Use this prompt after the tracker or chat approval confirms test cases are approved.

## Read

- `qa-agent-system/RUNBOOK.md`
- `qa-agent-system/context/INDEX.md`
- `qa-agent-system/checklists/bug-verification.md` only if bugs are found

Open full skill docs only if execution rules are unclear.

## Do

1. Confirm approval from the workbook or explicit user message.
2. Execute approved test rows only unless the user asks otherwise.
3. Update the same tracker:
   - Actual Result
   - Run Status
   - Finding Type
   - Finding ID
4. Create or update `qa-agent-system/output/REQ-ID/REQ-ID-findings.md`.
5. If bugs are found, run one compact bug-verification pass using the checklist.
6. Run tracker validation.

## Do Not

- Execute unapproved rows unless explicitly requested.
- Create separate run reports.
- Start automation unless the user asks for execution plus automation.
