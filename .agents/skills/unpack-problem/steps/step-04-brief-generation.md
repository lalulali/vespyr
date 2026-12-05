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

Write `artifacts/output/02-research/problem-space-brief.md` from the template `.agents/templates/discovery/problem-brief.md` (`problem-brief.md`). Fill every section from the step 1-3 artifacts. In **Selected Solution Concept**, take the intervention, hypothesis and confidence from step 3. In **Decision Gate**, roll the selected concept's step-3 verdict up as the brief's final routing decision, using the bracketed token (`[GO]` with `When:`, `[RESHAPE]` or `[NO-GO]`) exactly as the template shows it, and present the `[HANDOFF: ...]` marker alongside it in the handoff.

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

**Write the brief first, then talk.** The brief is the document surface and carries the complete machine
record — the gate, the `[HANDOFF: …]` marker, and the whole Decision Gate card. The chat reply is the
human surface: one plain sentence saying whether the problem is worth solving and what happens next, plus
a link to the brief. Never paste the card into chat (`.agents/references/vespyr-dna.md` §Two surfaces).

The brief ends with a Decision Gate on the selected solution concept: **plain sentence first**, then the bracketed token — `VERDICT: [RESHAPE]` / `VERDICT: [NO-GO]`, or `VERDICT: [GO] — When: <NOW|GATED|NEXT-CYCLE>` — before the handoff marker.

- `[GO]` — "this problem is worth solving" → ready to stress-test
- `[RESHAPE]` — "the framing needs another pass" → re-run steps 1-3
- `[NO-GO]` — "this problem isn't worth solving" → document why and stop

A brief without a gate is a document, not a decision. Never emit the unbracketed `[GATE: …]` form — `tools/eval/lib/ast.js` matches only literal brackets, so that spelling reaches no telemetry and no safety invariant.

Present the brief to the user with a clear recommendation, recorded as a parseable marker — `[HANDOFF: validate-idea|shape-up|explore-idea]`:
- "This concept is ready to test → I recommend loading `/validate-idea`"
- "This needs more structure before design → I recommend loading `/shape-up`"
- "We need market validation → I recommend loading `/explore-idea`"

## Delegation
- **Memory:** @memory-controller for session-write
