---
step: 1c
name: Open Questions
mode: validate
prerequisites: []
output_contract:
  citations: not-required
---

# Step 1 — Open Questions

Surface every open question in the existing brief. This is the Socratic entry point.

## Goal
Before stress-testing, catalog everything that's unverified, assumed, or unclear. The 7-branch tree needs a complete question inventory.

## Process
> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill validate-idea-validate --step 1`
`@founder` reads the entire brief and extracts:

1. **Unverified claims** — statements presented as facts but lacking evidence.
2. **Assumptions** — things taken for granted (market size, user behavior, technical feasibility).
3. **Missing answers** — Q1-Q7 questions that were skipped or answered weakly.
4. **Logical gaps** — conclusions that don't follow from the evidence presented.

## Output
A list of open questions, ranked by severity (blocker / major / minor). Step 02c seeds each of its own branch questions with the top open question found here, so no per-branch tagging is needed.

> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill validate-idea-validate --step 1`
