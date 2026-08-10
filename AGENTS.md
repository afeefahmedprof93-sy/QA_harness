# Senior QA Agent Workspace Instructions

Use `qa-agent-system/RUNBOOK.md` first for QA work in this workspace. Open `qa-agent-system/SENIOR_QA_AGENT.md` only when the compact runbook and phase prompts are insufficient.

For each requirement, keep tracking simple:

1. Read `qa-agent-system/context/INDEX.md` before full context files.
2. Use one phase prompt at a time: `qa-agent-system/prompts/design.md`, `qa-agent-system/prompts/execute.md`, or `qa-agent-system/prompts/automate.md`.
3. Use compact checklists in `qa-agent-system/checklists/` for reviewer passes.
4. Use validator scripts for structural checks instead of narrative review.
5. Create or update one Excel tracker: `qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`.
6. Stop for review until the tracker's `Approval Status` is set to `Approved`.
7. After approval, execute approved tests and update the same tracker.
8. Put bugs, observations, blockers, and risks in `qa-agent-system/output/REQ-ID/REQ-ID-findings.md`.
9. If bugs are found, run one compact reviewer verification pass.
10. Create runnable automation in the nested repo: `qa-agent-system/automation-repo/`.
11. For automation, create `codex/REQ-ID-automation` inside `qa-agent-system/automation-repo/` only, run one reviewer pass, then stop for user code review before push or merge.

Do not create separate requirement, test-case, traceability, approval, validation, or run-report files unless the user explicitly asks.
