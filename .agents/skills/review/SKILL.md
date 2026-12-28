---
name: review
description: Standalone code review on current changes against the whole codebase — outside the dev loop. Use when the user says "review my changes", "check this PR", "is this code following our patterns", or invokes /review. Do not use for auditing Vespyr's own skills (use skill-audit) or speed audits (use performance-audit).
metadata:
  version: "1.1"
  last_updated: "2026-12-10"
---

# Review — Standalone Code Review

## Persona delegation
This skill delegates to `@code-reviewer`. The code-reviewer performs the review (correctness, security, performance, patterns, tests). The skill file provides the review checklist; `@code-reviewer` provides the depth, failure-mode awareness, and the 15-item false-positive guard.

## What this skill does

Reviews code changes for correctness, security, performance, and adherence to project patterns. Use when you need a review without running the full `develop` workflow.

## When to use

- "Review my recent changes"
- "Check this PR for issues"
- "Is this code following our patterns?"
- Standalone review outside the development cycle

## Workflow

### Step 1: Load context

```
@memory-controller load code-reviewer [standalone code review]
```

Load `patterns-and-conventions.md` to understand project conventions.

### Step 2: Identify changes

Use git to find changed files:

```
Run git diff --name-only HEAD~1 (or appropriate range)
```

Then read what the change touches across the whole codebase: **callers, shared types, and existing helpers** that may already do what the new code does. Do not review the diff in isolation.

### Step 3: Orphan-AC sweep (parity)

Run the same coverage sweep the in-loop reviewer runs at `develop` **step 06a (fidelity review)**, so a standalone review is not weaker than the in-loop one:

```bash
node .agents/scripts/req_to_impl_check.js
```

Report every acceptance criterion that no implementation and no test references. An unreferenced AC is a defect, not a detail — a criterion nothing implements is a promise the code does not keep. Label the sweep honestly in the report; it is a reference, not a phase-advance gate.

### Step 4: Review

Check each changed file for:
- **Correctness:** Logic errors, edge cases, null handling, and broken contracts for callers
- **Duplicated logic:** New functions duplicating an existing helper elsewhere in the repo (cite both locations)
- **Security:** Input validation, auth flows, data exposure
- **Performance:** N+1 queries, unnecessary allocations, hot paths
- **Patterns:** Adherence to project conventions from `patterns-and-conventions.md`
- **Deterministic Guardrails & Hygiene:** Verify adherence to the repo's filled guardrails file (scaffolded from `.agents/templates/architecture/repo-guardrails-template.md`), confirm the `stop:check-console-log` hook's excuse-comment findings (`.agents/scripts/lib/excuse_comment_check.js`), and if a finding recurs twice, recommend an API boundary fix or deterministic lint/test rule instead of prose
- **Frontend UI Polish (when UI/CSS files changed):** Confirm repo-local frontend lint and `375px` DOM guardrails (`.agents/templates/architecture/repo-guardrails-template.md` §4: `svh`, `focus-visible`, compositor-only motion + reduced motion, zero horizontal overflow, single-line buttons, non-shifting active states, OG meta on public pages) and review rendered desktop + mobile views for optical craft (minimal shared alignment edges, eased gradients, hue-tinted shadows, group fades, urgency stated in words not red alone).
- **Tests:** Coverage of new/changed logic (plus Behavioral Proof for runtime/UI changes)
- **Comment debt:** Comments that restate the code, and workaround or timer-deferral comments with no ADR or issue link. Constraint comments (`do not remove`, `talk to X`) stay until the constraint is encoded or resolved.
- **Bug-fix evidence:** A fix PR must show baseline-broken evidence, a root-cause note, fix evidence and a link to the repro. Re-run the repro when it is cheap; otherwise mark the claim `unverified` in the finding. A green suite alone is not proof the bug was fixed.
- **Measurement claims:** A performance or cost claim must name the limiter, run count, range and whether the work actually ran. A single unqualified number is not evidence.

### Step 5: Report

Return findings organized by severity:
- **Blocking:** Must fix before merge
- **Non-blocking:** Should fix, but can defer
- **Nit:** Style/preferences

Include specific file:line references for each finding. Open with one plain sentence stating the overall disposition and the blocking count (DNA 8), then the findings as what's-wrong → why-it-matters → consequence.

Always include:
- **Unreviewed areas:** generated files, vendored code, or paths not read, and why.
- **Sign-off:** exactly one of `approve`, `approve with findings`, or `block` (with blocking findings named). Silence is not approval.

## Halt conditions

Any one halts the review and escalates to `@tech-lead`:
- **No changes to review.** `git diff --name-only` over the chosen range returns nothing. A review of
  an empty diff is a green with nothing behind it.
- **A security finding rated Critical or High.** Report it and stop; do not continue the checklist
  past it as though it were one finding among many.
- **A bug-fix PR has no baseline-broken proof or no fix proof.** Report it as blocking and stop;
  a green suite is not a reproduction.
- **The orphan-AC sweep cannot run.** `req_to_impl_check.js` exits **2** in two cases, and both are
  fail-closed rather than a pass: `artifacts/output/03-strategy/user-stories.md` is **absent**, or it
  is present but contains **no `AC-###` ids at all** — a sweep over zero criteria is not a clean
  sweep. Report that the sweep did not run; never omit it silently, because "no orphan ACs" and "the
  sweep never ran" read identically in a report that does not say which happened.

## Done when

- Every changed file reviewed against the five axes in Step 4
- Every finding carries a `file:line` reference
- The orphan-AC sweep has either reported its result **or** reported that it could not run
- The report opens with the disposition sentence and the blocking count (DNA 8)
- `@memory-controller session-write` has run

**Not gated mechanically, and stated rather than implied.** This skill produces a *review*, not an
artifact, so there is nothing on disk for a checker to read. Whether the review was thorough is a
human judgement — the same limit `/code-reviewer` carries in the `develop` loop.

**At completion:** Write session summary — mandatory:
```
@memory-controller session-write [agent: @code-reviewer]
Worked on: Standalone code review — {files or feature reviewed}
Decisions: {blocking findings count}, {non-blocking findings count}. Key issues: {1-2 sentence summary}
Next step: {fix blocking issues then re-review, or merge if clear}
Blockers: {any blocking findings or "none"}
```

