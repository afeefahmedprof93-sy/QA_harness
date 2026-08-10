# Checklist: Automation Review

Use this compact checklist for automation code review.

| Check | Result |
|---|---|
| Branch is inside `automation-repo/` only |  |
| Script follows local automation repo structure and naming |  |
| Script follows Reference Framework conventions or documents a local exception |  |
| Spec path is under `tests/<module>/` |  |
| Test titles include tracker test case IDs |  |
| Page object boundaries are clean |  |
| Reused selectors live in page objects |  |
| Selectors are stable enough |  |
| Assertions verify business-visible outcomes |  |
| No `test.only`, `page.pause`, or arbitrary waits |  |
| Test data is deterministic and parallel-safe |  |
| Cleanup is handled where product supports it |  |
| `npm run quality` passes or failure is explained |  |
| Relevant requirement test passed or blocker is documented |  |
| Tracker automation columns are updated |  |

Reviewer output format:

```text
Automation review: Pass
Gaps: None
Actions: None
```

If issues exist, list only file paths, test IDs, and required fixes.
