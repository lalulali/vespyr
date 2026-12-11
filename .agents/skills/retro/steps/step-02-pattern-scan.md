---
step: 2
name: Pattern Scan
prerequisites:
  - step-01 completed
output_contract:
  citations: not-required
---

# Step 2 — Pattern Scan

Scan memory for recurring patterns — episodes that appear 3+ times across 2+ agents. Surface repeated issues, not one-off incidents.

> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill retro --step 2`
## Goal
Find structural patterns in agent notes, lessons learned, and memory files. A single bug is a fix. The same bug across 3 cycles is a process failure.

## Agent invocation
`@product-manager` loads memory for deep review:

```
@memory-controller load product-manager [retrospective pattern scan]
@memory-controller load-full lessons-learned.md
@memory-controller load-full patterns-and-conventions.md
@memory-controller load-full active-decisions.md
```

Also review:
- Incident post-mortems from `artifacts/output/08-incidents/`
- User feedback and support tickets (if applicable)
- Blockers that recurred across cycles

## Pattern detection criteria
Flag when an episode appears:
- 3+ times across any combination of agents/memory files
- With the same root cause (not same symptom)
- Under different contexts (different features, different cycles)

Classify each candidate as either:
- `judgment` — requires human/agent discretion (candidate for `instincts.md` via `/self-learning`).
- `checkable` — verifiable by a lint rule, hook, or test (`--kind=checkable --enforced-by=<path>`); graduate to deterministic enforcement instead of leaving it in prose.

## Output
A "Patterns" section of `artifacts/output/09-retro/retro-digest.md` (written in step 4) — list of recurring patterns with source references. No separate file: nothing reads one.


> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill retro --step 2`
