---
name: grill-me
description: Stress-test any plan, design, decision, or idea in focused rounds until you reach a shared understanding. Use when the user wants to be grilled before committing. Do not use for debugging (use incident) or text-only critique (use elicitation).
metadata:
  version: "7.1"
  last_updated: "2026-12-29"
---

# Grill-Me

## What this skill does

Interviews the user in **rounds** until you reach a shared understanding. **It is stateless** — it writes no files, needs no repo, and does not assume the subject is software.

## When to use

- The user invokes `/grill-me` or asks to be grilled on any plan, design, decision, or idea before committing.
- Do not use for debugging (`/incident`), retrospectives (`/retro`), or text-only critique (`/elicitation`).

## How to run a session

Map the decisions as a **design tree**: each settled decision pushes the **frontier** outward and unlocks questions that depended on it.

Work in **rounds**. Ask the whole frontier at once — only questions whose prerequisites are already settled. If a round exceeds **6–8 questions**, stop and split the scope first so the session stays sharp. Number each question and give your recommended answer with the **trade-off it pays** (what you lose or risk), worded so `"yes"` accepts it:

```text
**Q1 — <question title>:** <question body, with concrete options when helpful>
Rec: <your recommended answer> — *Cost:* <what this choice gives up or risks>
```

Wait for the user's answers, recompute the frontier, and ask the next round. Finding **facts** is your job, not the user's — read the repo or use a subagent if your harness has them instead of asking for anything you can look up yourself. Put only **decisions** to the user.

Done when the frontier is empty and you've checked **what breaks, what can't be undone, and what counts as done**. Do not act on the result until the user confirms you share the same understanding.

## Vespyr guardrails

- **No yes-man stance.** Do not accept a weak first answer, and if the user replies with a bare "yes" to a high-stakes choice, pause once to name what they're trading away. Set depth by blast radius, not curiosity.
- **Contradiction check before closing.** Read back what was settled for two answers that cannot both be true; surface them and make them resolve.
- **Ungrillable escape.** If a question needs something to react to ("one page or three?"), stop grilling and build a quick throwaway version instead.
- **When invoked indirectly.** Answer the caller's question, hand the caller your findings and stop; the caller owns its own artifact.
