# REQ-POST-EVENT-CASH-FEE-001 Findings

Environment: `https://dev.attendstar.com/`

Event: `#11105 - New Cash Drawer flow test event - 05`

Execution date: `2026-08-05`

Automation: Not created per user instruction.

## Summary

- Executed approved non-print/non-CSV blocked cases after admin-access clarification.
- Used admin access through `https://dev.attendstar.com/admin`.
- Confirmed `POS -> Item Fee Settings` exposes `Post Event Cash Fee (%)`.
- Temporarily changed `Post Event Cash Fee (%)` from `0.00` to test values and restored it to `0.00`.
- Temporarily changed event end from `09/18/2026 9:00 PM` to `08/01/2026` to unlock ended-event reporting, then restored it to `09/18/2026 9:00 PM`.
- CSV and Print Report checks were moved out of scope per user instruction on `2026-08-05`.

## Result

- Passed: 18
- Failed: 1
- Blocked: 6
- Not Run: 7

## Active Bugs

### BUG-003 - Check payments are not included in Post Event Cash Fee basis

- Type: Bug
- Severity: Medium
- Priority: Medium
- Related test case: `TC-POSFEE-011`
- Location: `Reports -> POS Sales Report -> Check Payment Report` and `AttendStar Fees Report -> Post Event Cash Fee Report`
- Expected result: Approved test case expects check ticket purchases to be eligible for Post Event Cash Fee calculation.
- Actual result: Check Payment Report showed check payments totaling `$162.40`, but Post Event Cash Fee Report showed `Total Sold Amount $641.85` and `Total Fees $16.05`, matching the cash-ticket/discount-adjusted fee basis rather than cash plus check.
- Reviewer verification: Rechecked the same report after execution and compared the Check Payment Report amounts to the Post Event Cash Fee Report displayed basis.
- Recommendation: Confirm product intent. If check payments are eligible, include them in the Post Event Cash Fee basis or clarify the test/requirement that only cash-ticket report rows are eligible.

## Observations

### OBS-001 - Post Event Cash Fee relationship to report totals is not explained inline

- Related test case: `TC-POSFEE-031`
- Observation: The report displays `Post Event Cash Fee (%)`, `Total Sold Amount`, and `Total Fees`, but does not explain how `Total Sold Amount` maps to Cash Fees Report rows, discounts, refunds, or check payments.
- Recommendation: Add help text or a basis label such as `Eligible cash ticket sold amount after discounts`.

## Blockers

### BLK-002 - Controlled transaction data unavailable

- Related test cases: `TC-POSFEE-015`, `TC-POSFEE-016`, `TC-POSFEE-026`, `TC-POSFEE-029`
- Blocked because the current event data did not provide isolated merchandise-only, free/zero-dollar, refund-date, or split/mixed-payment scenarios.
- Recommendation: Seed or create controlled POS transactions for these cases before re-execution.

### BLK-003 - Date range filter could not be driven in this browser session

- Related test case: `TC-POSFEE-017`
- Actual result: The custom date range field remained `07/22/2026 - 08/05/2026`; direct fill was blocked by the browser wrapper.
- Recommendation: Re-run with a browser context that can operate the custom date-range picker, or provide an approved report URL/API path for date-range execution.

### BLK-004 - Authenticated smaller-viewport check unavailable

- Related test case: `TC-POSFEE-024`
- Actual result: The available resize tool did not resize the authenticated in-app browser session, so smaller-viewport admin report usability could not be verified.
- Recommendation: Re-run in an authenticated browser context with controllable viewport size.

## Passed Checks Added In This Pass

- `TC-POSFEE-002`: Valid decimal percentage persisted after save/reload.
- `TC-POSFEE-004`: Invalid non-numeric/special input was blocked; negative value did not persist.
- `TC-POSFEE-005`: Boundary and precision behavior matched approved expectations for `100`, over-100, and invalid precision values.
- `TC-POSFEE-009`: Ended event displayed the Post Event Cash Fee Report section.
- `TC-POSFEE-010`: Fee calculated as `$641.85 x 2.50% = $16.05`.
- `TC-POSFEE-012`: Discount-adjusted basis was reflected in the displayed fee calculation.
- `TC-POSFEE-014`: Card/online fee areas stayed separate from the post-event cash fee basis.
- `TC-POSFEE-018`: Displayed total reconciled to the displayed fee basis and rate.
- `TC-POSFEE-019`: Currency and percentage formatting/rounding displayed to two decimals.
- `TC-POSFEE-025`: Event-end availability behavior was validated by temporary before/after event-end state change.
- `TC-POSFEE-031`: Post Event Cash Fee is displayed as its own section, with observation `OBS-001`.

## Out Of Scope Per Latest Instruction

- `TC-POSFEE-007`: Print before event end.
- `TC-POSFEE-008`: CSV before event end.
- `TC-POSFEE-020`: Print after event end.
- `TC-POSFEE-021`: CSV after event end.

## Restored State

- Event end restored to `09/18/2026 9:00 PM`.
- `Post Event Cash Fee (%)` restored to `0.00`.
- No automation scripts created.
