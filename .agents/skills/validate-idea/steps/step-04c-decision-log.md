---
step: 4c
name: Decision Log
mode: validate
prerequisites:
  - step-03 completed
output_contract:
  citations: not-required
---

# Step 4 — Decision Log

Write resolved decisions to persistent memory. The Socratic session produces important choices that must survive this session.

## Goal
Persist every resolved branch decision, contradiction resolution, and verdict so future agents can build on this foundation.

## Process
> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill validate-idea-validate --step 4`
For each resolved item, write to active decisions:

```
@memory-controller write active-decisions.md
### [VALIDATE] {branch name}: {decision summary} [date: YYYY-MM-DD] [agent: @founder]
{what was decided, why, what evidence supported it, what alternatives were rejected}
**Status:** active
```

Prioritize writing when:
- A branch had a 🔴 score that was resolved
- A cross-branch contradiction was reconciled
- A premise was confirmed or rejected
- The validation verdict (`[PROCEED]` / `[HOLD]` / `[REFRAME]` / `[STOP]`) was affirmed or changed

## Cardinality
At least one decision per 🔴 branch. At least one decision per contradiction found.

## Verdict reaffirmation

Validate mode must **re-emit the plain sentence, concrete rationale, and one `VERDICT: [...]` line** —
it never leaves the prior verdict as bare prose (`.agents/references/vespyr-dna.md` §Decision Gate).

- **Unchanged:** "Still holds — nothing new contradicts the original call." + rationale, then `VERDICT: [PROCEED]`.
- **Changed:** state the new plain sentence ("Keep the problem, change the approach."), name the specific branch evidence that forced the change, then `VERDICT: [REFRAME]`.

**A `[STOP]` reaffirmed or newly issued obeys the same ban as create mode** (`step-06a`): the
Stop Autopsy is the only legal body. Do not append options, architecture, or a "smaller version we
could still build" to a brief being closed as `[STOP]`.

## Output
Decisions persisted to `active-decisions.md`. Verdict reaffirmed or revised with rationale.

> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill validate-idea-validate --step 4`
