# Workflow: Loop Engineering

Use this workflow for every new requirement unless the user explicitly asks for a faster single-pass flow.

## Purpose

Improve QA quality by using a maker-reviewer loop at the points where judgment matters most:

- Requirement understanding
- Test case design
- Bug validation
- Automation script quality

The loop should be helpful, not ceremonial. Stop early when the reviewer finds no meaningful issues.

## Roles

- Primary QA Agent: performs the main work and owns the final tracker, findings, and automation updates.
- Reviewer QA Agent: independently reviews the primary agent's output and challenges gaps, assumptions, ambiguity, missing risks, and weak evidence.
- User: answers unclear requirement questions and gives final test-case and automation approval.

When actual sub-agents are available, use a separate reviewer instance. When they are not available, simulate the reviewer as a separate review pass with a clearly different stance.

## Loop Limits

| Phase | Maximum Loops | Stop Early When |
|---|---:|---|
| Requirement analysis | 3 | Understanding is clear and no material gaps remain |
| Test case generation | 3 | Test cases are review-ready and traceable |
| Bug verification | 1 | Findings are confirmed, rejected, or reclassified |
| Automation review | 1 | Code is maintainable and matches framework conventions |

A loop means:

1. Primary agent drafts or updates the work.
2. Reviewer agent reviews it independently.
3. Primary agent applies valid feedback.
4. Primary agent decides whether another loop is needed, within the limit.

## Requirement Analysis Loop

Goal: produce a clear, testable understanding before test design.

Primary agent must:

- Read `qa-agent-system/context/`.
- Identify requirement scope, user flows, business rules, acceptance criteria, data needs, environment, assumptions, exclusions, and risks.
- Ask the user concise questions when ambiguity blocks reliable test design.
- Raise concerns to the user when the requirement has conflicts, missing rules, hidden risk, or testing constraints.

Reviewer agent must check:

- Misread or missing requirement intent
- Unsupported assumptions
- Unclear acceptance criteria
- Missing user roles, states, data, edge cases, integrations, or cleanup rules
- Risks that should shape test coverage

Loop behavior:

- Run up to 3 loops.
- Stop immediately if the requirement is clear enough and no blocking questions remain.
- If user input is needed, pause and ask before generating final test cases.

## Test Case Generation Loop

Goal: create review-ready test cases in the Excel tracker.

Primary agent must:

- Use `qa-agent-system/skills/test-design-tracker.md`.
- Create or update `qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`.
- Keep all requirement understanding, test cases, statuses, and traceability inside the tracker.
- Set workbook and row-level `Approval Status` to `Pending Review`.

Reviewer agent must check:

- Coverage against requirement, acceptance criteria, domain rules, and risk areas
- Positive, negative, boundary, validation, session/state, cleanup, responsive, and regression coverage
- Clear preconditions, test data, steps, and observable expected results
- Stable test IDs and traceability
- Duplicate, vague, untestable, or low-value cases

Loop behavior:

- Run up to 3 loops.
- Stop early when the test cases are review-ready.
- After this loop, stop for user approval. Do not execute or automate yet.

## Execution And Bug Verification

Goal: execute approved tests and make findings credible.

Primary agent must:

- Use `qa-agent-system/skills/execution-and-findings.md`.
- Execute approved tests only.
- Update the same tracker with actual result, run status, finding type, and finding ID.
- Add confirmed bugs, observations, blockers, and risks to `REQ-ID-findings.md`.

Reviewer agent must run one bug-verification pass when bugs are found:

- Re-check failed steps and evidence.
- Confirm whether each bug is reproducible.
- Reclassify weak bugs as observations or blockers when appropriate.
- Ensure severity, priority, expected result, actual result, and evidence are accurate.
- Ensure screenshots/videos/traces are referenced when useful.

Loop behavior:

- Bug verification loop runs once only.
- Do not loop execution itself.
- If no bugs are found, no reviewer bug-verification pass is required.

## Automation Branch And Review

Goal: keep all regression automation in one repo and review code before merge.

Canonical automation repo:

`qa-agent-system/automation-repo/`

For every new requirement:

1. From inside `qa-agent-system/automation-repo/`, create a new parent-repository branch from `main`.
2. Use branch name format: `codex/REQ-ID-automation`.
3. Add or update automation inside `qa-agent-system/automation-repo/`; only required tracker/findings updates may be outside that folder.
4. Keep test titles linked to tracker test case IDs.
5. Update the tracker `Automation File` with paths under `qa-agent-system/automation-repo/`.
6. Run `npm run quality`.
7. Run TypeScript validation, repo lint, ESLint, Prettier format checks, Playwright test discovery, and relevant Playwright tests.
8. Inspect the HTML report with `npm run test:report` after test execution when a report is available.
9. Use one reviewer pass for script quality.
10. Stop for user code review before pushing or merging.

Reviewer agent must check:

- Page Object Model boundaries
- Selector reliability
- Determinism and parallel safety
- Data setup and cleanup
- No arbitrary sleeps
- Assertions validate business-visible outcomes
- Test IDs match the tracker
- Evidence settings are configured
- Branch contains only related automation changes plus required tracker/findings updates
- `npm run quality` passes or any failure is explained
- Mandatory checks pass or produce recorded blockers; skipped checks are not passed checks

Loop behavior:

- Automation review loop runs once only.
- Primary agent applies valid review feedback.
- After that, automation is ready for user review, then push/merge.

## User Approval Gates

The agent must stop for user approval at these points:

- After test-case loop, before execution
- After automation review, before push or merge

Approval rules:

- Row-level test case `Approval Status = Approved` is authoritative for execution.
- Workbook `Approval Status = Approved` means all test rows are approved.
- Explicit user approval in chat must be written to the selected tracker rows before execution.
- Rows left `Pending Review` or `Changes Requested` must not be executed.

## Artifact Rules

For each requirement, still keep tracking simple:

- One Excel tracker: `qa-agent-system/output/REQ-ID/REQ-ID-QA-Tracker.xlsx`
- One findings file: `qa-agent-system/output/REQ-ID/REQ-ID-findings.md`
- Automation code in the shared repo: `qa-agent-system/automation-repo/`

Do not create separate requirement, test-case, traceability, approval, validation, or run-report files unless the user explicitly asks.
