---
step: 1a
name: Session Setup
mode: create
prerequisites: []
output_contract:
  citations: not-required
---

# Step 1 — Session Setup

Initialize the validation session. Load project context and determine the user's mode and maturity.

## Goal
Establish the validation environment: identify the user's context (memory is already loaded by the router in `SKILL.md`) (startup/company/personal) and product maturity (greenfield/brownfield).

## Process
> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill validate-idea-create --step 1`
1. Ask: **What's your context?** (startup / company / personal)
2. Ask: **Is this greenfield or brownfield?** (new thing / improving existing thing)

## Context modes
| Mode | You are | Evidence bar |
|---|---|---|
| **Startup** | Founder, indie hacker | High — need behavioral demand evidence |
| **Company** | PM at work, intrapreneur | Medium — need stakeholder pull and business case |
| **Personal** | Builder, learner, hobbyist | Low — clarity and excitement matter more than evidence |

## Product maturity routing
- **Greenfield** (no existing product) → full diagnostic, all questions relevant
- **Brownfield** (existing product/feature) → **Q1 is answered from product telemetry, never skipped.**

**Brownfield never skips Q1.** Step 06's `[PROCEED]` gate requires behavioral demand evidence, so a
route that drops Q1 makes `[PROCEED]` structurally unreachable and forces every brownfield idea to
`[HOLD]`, `[REFRAME]`, or `[STOP]`. Existing products are the *cheapest* place to get behavioral evidence —
ask for the instrumented version of Q1:

| Brownfield Q1 source | What it proves |
|---|---|
| Usage / retention / expansion data | People already spend behavior on the adjacent job |
| Support tickets, churn reasons, exit interviews | The pain is felt, not imagined |
| Internal workaround traffic (Slack threads, spreadsheets, shadow tools) | The status quo is expensive |
| Sales objections and lost-deal reasons | Someone will pay to remove it |

Record the source with the answer (`[^N]` per DNA 5). If no instrument exists, say so and route Q1
as a **named unblock condition** on `[HOLD]` in the next-action line — do not silently substitute interest for
behavior.

## Output
Context mode and maturity stored for use in subsequent steps.

> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill validate-idea-create --step 1`
