---
name: arena
description: Run several complete candidates for one artifact, cross-judge them against a shared rubric, pick a base and graft the strongest parts into one result. Use for a non-trivial design, document or implementation where one attempt would lock in the wrong shape.
metadata:
  version: "1.0"
  last_updated: "2026-12-10"
---

# Arena

## What this skill does

Runs several independent attempts at the same artifact, judges them against one rubric, picks a base and folds the best parts of the losers into it. The output is one synthesized artifact with a short record of why it won.

This is not a debate. All candidates get the same brief. The value comes from independent attempts, not from agents reacting to each other.

## When to use

- A design, document, API shape or implementation has more than one credible form.
- One attempt would lock in a choice that is expensive to reverse.
- The user asks for a bakeoff, arena, several options, or "try it more than one way".
- A cross-model second opinion is useful and the work can be judged against a rubric.

Do not use it for a trivial edit, a task with one obvious answer, or work that is primarily execution rather than judgment.

## Workflow

### Phase 1: Frame

1. State the artifact and the exact deliverable.
2. Write a rubric with three to six concrete, gradeable criteria. The candidates do not see the rubric; the judge does.
3. Pick at least two candidates. Prefer different models or different method families when available. Use one candidate per independent approach, not one per style preference.
4. Give each candidate its own output path. For implementation artifacts, give each candidate its own worktree (`worktree.js` or `worktree_create`) or run candidates serially; a shared tree is not an arena. For design or document artifacts, one path per candidate is enough.

### Phase 2: Fan out

Spawn all candidates in one dispatch. Each brief contains:

- the same task and constraints;
- the shared grounding or source paths;
- its own output path;
- a request for a short rationale naming the alternatives it rejected.

If a candidate fails to produce output, continue with the rest and record the dropout.

### Phase 3: Cross-judge

When a cross-judge is available, use a model or agent from a different model family than the one that produced the strongest candidate. A different persona on the same model counts as a single-model review, not a cross-model check. Label candidates A, B and C and hide which model or agent produced each one from the judge. The judge scores each candidate on each rubric criterion and recommends a base. If no independent judge is available, say so and judge manually.

### Phase 4: Pick a base

Read every candidate end to end. Score each against the rubric, not on overall feel. Pick the base a future maintainer can extend without breaking its invariants. When two are tied, prefer the cleaner boundary or smaller API. The independent judge's recommendation is the default. Override it only by naming the rubric criterion the recommended base failed.

### Phase 5: Graft

Walk each losing candidate once for what is worth porting into the base. Usually one or two things per candidate, not most of it. Fold each graft in by hand so the result stays coherent under one model. Do not paste mechanically.

If the candidates converge on one shape, note the agreement and skip the graft. If they diverge wildly, the frame was underspecified; reframe and rerun rather than averaging.

### Phase 6: Verify

Verify the synthesized artifact like any other output. Use the project's tests, behavioral proof or review. If verification finds a problem the arena missed, either the frame was wrong or a candidate caught it and the graft lost it. Fix the cause, not the symptom.

## Output

One synthesized artifact plus a short synthesis note:

- the base and why it won;
- the judge's verdict, or that no independent judge ran;
- each graft and its source candidate;
- what was rejected and why;
- any convergence or dropouts;
- the verification result.

## Boundaries

- Do not let candidates see each other's work.
- Do not average divergent candidates into a compromise.
- Do not pick a base from a holistic impression after ignoring the rubric.
- Do not claim a cross-model check when only one model ran.
- Do not use the arena to avoid a decision the user should make. Product direction stays with the user.
