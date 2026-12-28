---
name: verify-skill
description: Verify a skill against sample-input fixtures and report each check separately. Use when a skill is created or edited, before release, or when a claim about Vespyr needs evidence. Do not use for general code tests; use the project's test runner instead.
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Verify Skill

## What this skill does

Runs sample-input fixtures for a single skill in isolation and reports pass or fail per check, naming the violated assertion and the failing output excerpt. One failed check fails the run. It never prints a bare "passed" summary.

This complements `bin/vespyr-eval.js` (which runs suite benchmarks in `evals/suites/`). It does not replace a project's unit or integration test runner.

## When to use

- After creating or editing any skill.
- Before claiming a skill works or releasing a change.
- After an approved `skill-audit` merge or delete batch.

Do not use this skill for ordinary application unit or integration tests; use the project's test runner (`npm test`).

## Fixture layout

Each skill stores one or more cases under `.agents/skills/<skill>/fixtures/<case>/`:

- `input/` — small, self-contained sample input.
- `expected.md` — what a correct output must contain, must not contain, and must label.
- `checks.json` — deterministic assertions (`mode: "command"` or `mode: "output"`).

Every skill's fixtures should include at least one case the skill must refuse, label as `unverified`, or hand to another skill.

## Workflow

### Step 1: Select skill and fixture case

Pass an explicit skill directory (never scan the whole repo implicitly):

```bash
node .agents/scripts/verify_skill_fixtures.js --skill .agents/skills/<skill> [--case <case>] [--json]
```

### Step 2: Inspect every check separately

- Exit `0`: every deterministic check ran and passed.
- Exit `1`: at least one check failed; inspect the failing assertion and output excerpt.
- Exit `2`: the check could not run (missing fixture, missing `expected.md`, bad `checks.json`, zero assertions, or tool fault). Never report exit `2` as a pass.

### Step 3: Run judgment checks against `expected.md`

For items in `expected.md` that cannot be checked mechanically, run the skill on `input/` in isolation (no extra session context) and compare the output item by item against `## Must contain`, `## Must not contain`, and `## Must label`.

### Step 4: Name the smallest fix on failure

When a check fails, name whether the fix belongs in the skill text, the fixture, or the check script. Do not silently edit the fixture to make a failing run pass.

## Self-check fixture

`.agents/skills/verify-skill/fixtures/broken-skill/` contains a deliberately broken sample output that violates its `expected.md`. The runner must exit `1` and name the violated item. A runner that passes this fixture is itself broken.
