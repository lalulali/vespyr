---
step: 5
name: Launch Log
prerequisites:
  - step-04 completed
output_contract:
  citations: not-required
---

# Step 5 — Launch Log

Write the final launch report, record completion, and close the session.

> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill launch --step 5`
## Launch retrospective
`@product-manager` conducts a quick launch retro:
- What went well in the launch process?
- What could be improved for next time?
- Were there any near-misses?
- Confirm the UTTERLY SATISFIED team gate passed and record any post-sign-off change that required revalidation.
- Update runbook and checklist based on learnings

## Memory persistence
Write learnings:
```
@memory-controller write lessons-learned.md
### [LESSON] {title} [date: YYYY-MM-DD] [agent: @product-manager]
{launch lesson}
**Status:** active
```

Write session summary:
```
@memory-controller session-write
Worked on: Product launch — {feature name}
Decisions made:
- {go/no-go decision and rationale}
- {any rollout decisions}
Next step: Monitor post-launch metrics for 24-72h, then load iterate
Blockers: {any issues found during launch, or "none"}
```

## Output
- `artifacts/output/06-launch/launch-log.md`, from `.agents/templates/launch/launch-log-template.md`. Put the retrospective answers above in its closing section.
- `artifacts/output/06-launch/post-launch-report.md`, from `.agents/templates/launch/post-launch-report-template.md`. The launch phase gate and `/iterate` both require it, and no earlier step writes it.

## State machine
Record only the artifacts actually produced. The post-launch report is the critical one — once recorded, `iterate` becomes the natural next skill.
```bash
node .agents/scripts/orchestrator_state.js complete --agent product-manager --artifact 06-launch/release-readiness.md
node .agents/scripts/orchestrator_state.js complete --agent product-manager --artifact 06-launch/go-nogo-decision.md
node .agents/scripts/orchestrator_state.js complete --agent devops-engineer --artifact 06-launch/launch-log.md
node .agents/scripts/orchestrator_state.js complete --agent product-manager --artifact 06-launch/post-launch-report.md
```

## Handoff
- For feature improvements → load `iterate`
- For process review → load `retro`
- For production incidents → load `incident`

## Delegation
- **Memory:** @memory-controller for lessons-learned and session-write

> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill launch --step 5`
