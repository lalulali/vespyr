---
step: 4
name: Completion
prerequisites:
  - step-03 completed
output_contract:
  citations: not-required
---

# Step 4 — Completion

Produce the final test report and close the QA cycle.


> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill test --step 4`
## Workflow

### 4a. Compile test report

`@qa-engineer` synthesizes all findings into a single report. Run `node .agents/scripts/req_to_impl_check.js` once here (the sweep is repo-wide, so per-track runs return the same result) and list every orphan AC under "Orphan ACs" in the report; an unreferenced AC is a defect, not a detail. Write `artifacts/output/05-execution/quality/test-report.md`:

```markdown
# Test Report
**Date:** YYYY-MM-DD
**Agent:** @qa-engineer
**Scope:** {feature/product name}

## Test Summary
| Track | Passed | Failed | Skipped | Coverage |
|-------|--------|--------|---------|----------|
| Feature (02a) | {n} | {n} | {n} | {n}% |
| Full-Cycle (02b) | {n} | {n} | {n} | N/A |

## Orphan ACs
{output of `req_to_impl_check.js`, or "none"}

## Behavioral Proof (required for runtime/UI changes)
- **Driver:** {reusable command/script run against feature map, or "N/A — doc-only"}
- **Exit:** {exit code / status}
- **Evidence:** {path to screenshot, trace, or captured CLI output}

## Enrichment Summary
- Scenarios discovered: {n}
- Scenarios backported to AC: {n}
- Spec gaps flagged: {n}
- Unreachable (documented): {n}

## Open Defects
| # | Severity | Description | Story Ref | Blocker? |
|---|----------|-------------|-----------|----------|

## Release Recommendation
- [ ] PROCEED — All criteria pass, no blocking defects
- [ ] HOLD — Unblock conditions with owners and dates must close before shipping
- [ ] STOP — Blocking defects or coverage gaps

**Recommendation:** {PROCEED / HOLD / STOP}
**Rationale:** {brief explanation}
```

### 4b. Memory closeout

```
@memory-controller session-write
Worked on: QA cycle — {feature/product name}
Key findings:
- {enrichment discoveries}
- {test results}
- {release recommendation: PROCEED / HOLD / STOP}
Next step: {if PROCEED → PM verification / if NOT → fix cycle}
Blockers: {any blocking defects, or "none"}
```

### 4c. State machine

Run:
```bash
node .agents/scripts/orchestrator_state.js complete --agent qa-engineer --artifact 05-execution/quality/test-report.md
```
## Delegation
- **Memory:** @memory-controller for session-write

> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill test --step 4`
