---
name: statechart
description: Review and draw a system's states, events, guards and failure paths as Mermaid, then check the chart against behavioral proof. Use when a design spans multiple states or transitions, when a feature map needs review, or when a formal model such as TLA+ or Lean is already present.
metadata:
  version: "1.0"
  last_updated: "2026-12-10"
---

# Statechart

## What this skill does

Turns a state-transition summary into a readable chart and a review. It names the states, events, guards, invariants and failure paths, then flags what the chart cannot support: unreachable states, missing transitions, unhandled failures and unproven invariants.

It has two layers:

1. **Review** — always. Build the chart from the design handoff, the feature map or a supplied model, then check it against Behavioral Proof.
2. **Formal check** — only when the repo already has a verifier. Run TLC or Lean if installed and turn its counterexamples into plain paths. Never install a toolchain.

The chart is not proof. It is a model a reviewer can inspect.

## When to use

- A feature has several states, modes or transitions.
- `/design` produced a User-Facing State Transitions summary.
- `/develop` or `/test` needs to show which transitions have behavioral proof.
- A TLA+ or Lean model already exists and a human needs to read its result.
- A reviewer asks "what can happen after this?" or "which path is missing?".

Do not use it for a single-state command or a pure data transformation with no transitions.

## Workflow

### Step 1: Collect the model

Use the most authoritative source available:

- the design handoff's state-transition summary;
- the project feature map;
- a supplied TLA+ or Lean file;
- the code path, read directly, when no summary exists.

Record the source and the revision. If the sources disagree, stop and report the conflict; do not merge them silently.

### Step 2: Name the parts

Write down:

- **states** — what a user or system can observe;
- **events** — what triggers a transition;
- **guards** — conditions that must hold;
- **invariants** — what must never be true in a reachable state;
- **failure paths** — timeout, rejection, retry, cancel and partial failure;
- **terminal states** — success, failure, cancelled and abandoned.

Use the operator's words, not variable names. A state called `S3` is not a state a reviewer can check.

### Step 3: Draw the chart

Emit a Mermaid `stateDiagram-v2` or `flowchart` with:

- one node per observable state;
- labeled transitions with event and guard;
- failure paths drawn, not implied;
- a legend for any shorthand;
- a separate note for invariants.

Keep the chart small enough to read. If it exceeds roughly 20 transitions, split it by feature or phase rather than shrinking the text.

### Step 4: Review

Build two artifacts before judging:

1. A **state × event matrix**. Rows are states, columns are events. Each cell is the target state, `guard: …`, `—` (event not accepted) or `?` (unknown). A `?` is a finding, not a blank.
2. A **reachable set**. Start from the named start state and walk the matrix breadth-first, recording each state the first time it is reached. Any state outside the set is unreachable, and the path that was expected to reach it is the finding.

Then check:

- every state is in the reachable set;
- every non-terminal state has an exit for each event it accepts;
- every failure path ends in a named state;
- every invariant is stated once and linked to the evidence that checks it;
- every transition that changes user-visible behavior has Behavioral Proof, or is marked `unproven`;
- no transition depends on an implicit state that is not drawn.

Report findings as:

- **Missing transition** — what event has no path.
- **Unreachable state** — why it cannot be reached.
- **Unproven invariant** — what check is absent.
- **Ambiguous guard** — what condition is unclear.
- **Proof gap** — which transition lacks evidence.

### Step 5: Optional formal check

Only when the repo already has a `.agents/skills/check-*` record from `/formal-verification`:

- Run the record's documented command and revision. Do not write a second model or a second command for the same property.
- TLC: report each invariant violation as the shortest path in the operator's words.
- Lean: report the target theorem, unproven gaps, failing steps and custom axioms.
- If no record exists, say `formal check not run — no verification record` and keep the review layer. Do not install a toolchain or hand-write a TLC config for this review.

Do not copy tool commands from another machine. Use the record's command and revision.

### Step 6: Hand off

Return:

- the chart in a Mermaid code block;
- the source and revision it describes;
- the invariants and where each is checked;
- missing transitions, unreachable states and proof gaps;
- the formal result, or that no formal check ran.

Link each transition to the Behavioral Proof record when one exists.

## Boundaries

- Do not present a chart as proof that the system is correct.
- Do not hide a failure path to make the chart cleaner.
- Do not merge two sources that disagree.
- Do not install TLC, Lean or a renderer. Use what the project already has.
- Do not claim a formal result when no verifier ran.
