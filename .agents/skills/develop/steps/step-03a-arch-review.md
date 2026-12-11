---
step: 3a
name: Architecture Review
prerequisites:
  - step-02 completed OR ArchitectPhase: false
output_contract:
  citations: not-required
---

# Step 3a — Architecture Review

`@tech-lead` reviews the architecture for completeness and feasibility.

## Goal
Confirm the architecture (or strategy specs if architecture was bypassed) supports all user stories and requirements. Identify structural gaps before development starts.

## Agent invocation
`@tech-lead` reviews:
- If `ArchitectPhase: true`: ADRs in `artifacts/output/04-architecture/`
- If `ArchitectPhase: false`: strategy specs directly (`product-spec.md`, `requirements.md`)
- Regardless of `ArchitectPhase`, verify repo-local deterministic guardrails (`.agents/templates/architecture/repo-guardrails-template.md` — import boundaries, banned footgun APIs, fast verify command) are scaffolded or verified before `@developer` writes feature code
- Does the architecture/spec support all user stories?
- Are there missing interfaces or structural risks?

## Process
> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill develop --step 3a`
1. `@tech-lead` reads architecture artifacts and user stories.
2. Cross-checks capabilities (CAP-N) against architectural support.
3. Flags missing interfaces, structural risks, or feasibility issues. **AI features: a missing or incomplete AI-ADR block (fallback, 1x/10x/100x cost, vector/embedding policy, data/access boundary) is a blocking finding** — arch review fails and loops back to `@architect`.
4. Feeds findings back to `@architect` or `@product-manager` for resolution.

## Loop limit
Max 2 revision cycles. After 2 cycles with unresolved gaps, escalate to `@founder`.


## Output
Findings go in the Risk Register section of `artifacts/output/05-planning/execution-plan.md` (or `none`). No separate review file.


> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill develop --step 3a`
