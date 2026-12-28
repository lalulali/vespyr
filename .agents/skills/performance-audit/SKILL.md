---
name: performance-audit
description: Audit a slow app or verify a speed claim using baseline measurements, evidence-backed findings, and one-fix-at-a-time re-measurement. Use when an app or page is slow, or a speed claim needs checking. Do not use for design polish (use design-polish) or general code review (use review).
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Performance Audit

## What this skill does

Makes a slow path faster using measured evidence instead of folklore fixes. Pairs with `@performance-engineer` for deeper profiling.

## When to use

- A user reports a slow page, endpoint, or workflow.
- A speed or cost-reduction claim needs baseline-to-after evidence.

Do not use this skill for visual polish (`design-polish`) or general PR correctness reviews (`review`).

## Workflow

### Step 1: Measure baseline first

Record timing on the real slow path with the same dataset before changing any code. No baseline, no audit.

Use the timing script template to save reproducible baseline/after records:

```bash
node .agents/skills/performance-audit/scripts/record_timing.js --label baseline --cmd node --args "script.js" --out timing-baseline.json
```

### Step 2: Back every finding with evidence

Treat N+1 queries, missing indexes, unlazy images, and blocking work as hypotheses until proven by a query log, profile, network trace, or timing output.

### Step 3: One fix at a time, re-measure on the same data

Apply one change, re-run `record_timing.js --label after --compare timing-baseline.json`, and compare both numbers. A fix that does not move the measurement is reverted or reported as `no-effect` — never kept on faith.

### Step 4: Separate real speed from perceived speed

Label skeletons, optimistic UI, and progressive loading as **perceived speed**. Never report them as reduced server or compute time.

### Step 5: Justify caches and indexes

Never add Redis, a cache layer, or an index without measured evidence linking it to a finding. State the invalidation or write cost when adding one.

### Step 6: Report both numbers

Percentage claims without both before and after measurements (plus run count and dataset note) are forbidden.
