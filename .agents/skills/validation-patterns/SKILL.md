---
name: validation-patterns
description: Apply validation methods from a 30-method catalog — smoke tests, concierge MVPs, five-second tests, and more. Use when the user says "how should I validate this", "cheapest way to test demand", "run a smoke test on my concept", or invokes /validation-patterns before committing engineering resources.
metadata:
  version: "2.0"
  last_updated: "2026-07-20"
---

# Validation Patterns — Method Selection & Execution

## What this skill does

Searches the 30-method validation catalog (`methods.csv`) and applies the best-fit validation pattern to test a product hypothesis before building. Covers smoke tests, concierge MVPs, customer discovery interviews, A/B test design, and more.

## Persona delegation

This skill delegates to `@founder`. The founder selects and executes the validation method. The skill file provides the method catalog and selection logic; `@founder` provides the PROCEED/HOLD/REFRAME/STOP judgment, challenge stance, and decision logging.

## When to use

- "How should I validate this idea?"
- "What's the cheapest way to test demand?"
- "Run a smoke test on my concept"
- Pre-build validation before committing engineering resources

## Workflow

### Step 1: Understand the hypothesis

Ask the user: what are you trying to validate? What's the hypothesis? What would count as validation vs. invalidation?

### Step 2: Select method

Run:

```bash
node .agents/scripts/match_methods.js --source validation --context "{user's hypothesis}"
```

Return the top 3-5 matching methods with relevance scores. Recommend the best one with reasoning. Let the user choose or accept the recommendation.

### Step 3: Design the validation

Load the selected method from `methods.csv`. Design the validation:
- Define the test (what will you do?)
- Define the signal (what result validates the hypothesis?)
- Define the duration and sample size
- Identify confounds and edge cases

### Step 4: Execute and record

Guide the user through execution. Record results with the **Record template** below. It is the shape `validation_record_check.js` gates, so use it as written instead of a shorter form.

## Output artifacts

- Validation design and results written to `artifacts/memory/active-decisions.md`
- If the validation produces a structured output (survey results, A/B data), write to `artifacts/output/02-research/validation-results.md`

## Done when — checked mechanically

```bash
node .agents/scripts/validation_record_check.js check \
  --file artifacts/output/02-research/validation-results.md --json
```

**The gate applies to a structured validation record, and that file is optional.** Step 4 writes the
result to `active-decisions.md`; `validation-results.md` is produced only when the validation yields
structured output (survey results, A/B data). If there is no structured output, there is no record to
check and the gate does not apply; say so in the memory entry rather than creating an empty file to
satisfy a checker.

| Rule | What is checked |
|---|---|
| **Record hygiene** | no unfilled template placeholders; a date in the declared `[date: YYYY-MM-DD]` form |
| **Hypothesis** | stated, and substantive — the record format is `[VALIDATION] {method} — {hypothesis}` |
| **Method exists** | exact match to one of the 30 in `methods.csv` |
| **The signal, BOTH directions** | what validates **and** what invalidates |
| **A measure** | a duration or sample size containing a number |
| **A confound** | at least one named confound, alternative explanation, or edge case |
| **Verdict** | present, and from the declared `PROCEED` / `HOLD` / `REFRAME` / `STOP` set |

### The signal is the centrepiece

Define **both** what validates and what invalidates the hypothesis. A test that defines only a
success threshold cannot fail, so it cannot justify advancing.

### What this gate does not check

Whether the test is a good test, whether the signal is the right signal, whether the confounds were
the right confounds, or whether the verdict is correct. Those need a researcher.

### Record template

```markdown
@memory-controller write active-decisions.md
### [VALIDATION] {method} — {hypothesis} [date: YYYY-MM-DD] [agent: @founder]

**Hypothesis:** {the claim, in enough detail that a result could contradict it}

**Method used:** {one of the 30 method_name values in methods.csv}.
Test: {what you will actually do, with whom, over how long}

**Signal.** This validates the hypothesis if {measurable result}. It invalidates the hypothesis if
{the result that would make you stop} — in which case we are wrong about {what} and should not build.

**Confounds.** {what else could explain the same result; selection bias; seasonal; promo; sample
already engaged}

**Verdict:** `[PROCEED|HOLD|REFRAME|STOP]` — {the plain reason}

**Status:** active
```

Exit 0 conformant · 1 failures · 2 usage/IO error, fail-closed.

## State machine integration

This skill writes a memory entry, not an artifact file, so there is no `complete` call.

## Handoff

- Hypothesis validated → load `/shape-up` or `/design`
- Hypothesis invalidated → load `/validate-idea` (re-scope)
- Need more research → load `/explore-idea`
