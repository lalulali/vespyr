---
step: 4
name: Brief Generation
prerequisites:
  - step-03 completed
output_contract:
  citations: not-required
---

# Step 4 — Brief Generation

> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill unpack-problem --step 4` at step start; `complete --skill unpack-problem --step 4` at step close.

`@product-manager` compiles the full problem-space brief and hands off to the next phase.

## Workflow

### 4a. Compile problem-space brief

Write `artifacts/output/02-research/problem-space-brief.md` from the template `.agents/templates/discovery/problem-brief.md` (`problem-brief.md`). Fill every section from the step 1-3 artifacts. In **Selected Solution Concept**, take the intervention, hypothesis and confidence from step 3. In **Honesty Check & Shortlist**, summarize the riskiest assumption, what was checked, and the recommended next workflow (`[HANDOFF: validate-idea|shape-up|explore-idea]`).

### 4b. Memory closeout

```
@memory-controller session-write
Worked on: Problem exploration — {problem summary}
Mode: {guided / automated / combination}
Key findings:
- Root cause: {finding}
- Solution concept selected: {concept}
Next step: {recommended workflow}
```

### 4c. State machine

Run:
```bash
node .agents/scripts/orchestrator_state.js complete --agent product-manager --artifact 02-research/problem-space-brief.md
```

## Handoff

**Write the brief first, then talk.** The chat reply is one plain sentence saying what the problem is, the riskiest assumption, and what happens next, plus a link to the brief.

In the brief's **Honesty Check & Shortlist**, name the readiness state plainly:
- Ready to stress-test → recommend `/validate-idea`
- Framing needs another pass → re-run steps 1-3
- Problem not worth solving → document why and stop (no manufactured candidate)

Record the next workflow in the brief as `[HANDOFF: validate-idea|shape-up|explore-idea]`:
- "This concept is ready to test → I recommend loading `/validate-idea`"
- "This needs more structure before design → I recommend loading `/shape-up`"
- "We need market validation → I recommend loading `/explore-idea`"

## Delegation
- **Memory:** @memory-controller for session-write
