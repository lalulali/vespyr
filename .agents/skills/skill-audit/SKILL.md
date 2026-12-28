---
name: skill-audit
description: Audit Vespyr's personas and skills for routing overlap, missing boundaries, dead weight, and procedures trapped inside personas. Use when auditing Vespyr itself, before adding a skill, or when routing feels wrong. Do not use for reviewing a user's codebase; use review instead.
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Skill Audit

## What this skill does

Keeps Vespyr's skill catalog routable and honest. It inventories every persona and skill deterministically, then reviews routing overlap, missing boundary sentences, procedures trapped inside persona files, and dead weight without changing any file.

External-skill security and license scanning is a different job; run `.agents/scripts/skill_ingestion_audit.js` for that gate.

## When to use

- Before adding a new skill, to verify it does not duplicate an existing neighbor.
- When two skills seem to match the same request and routing feels wrong.
- During periodic maintenance to spot skills with no fixtures, no references, or embedded procedures inside personas.

Do not use this skill to review a user's codebase or pull request; use `/review` instead. Do not use it to scan external skills for prompt injection or shell safety; use `.agents/scripts/skill_ingestion_audit.js`.

## Workflow

### Step 1: Run the deterministic inventory

Run the read-only inventory script against explicit paths:

```bash
node .agents/skills/skill-audit/scripts/audit_inventory.js --agents .agents/agents --skills .agents/skills --json
```

If the script exits `2`, stop and report the error. Never claim a clean audit when the inventory could not run.

### Step 2: Review routing overlap and boundary sentences

Using the inventory output (not memory):

- Check every skill flagged `MISSING_BOUNDARY` (description lacks a boundary sentence stating what the skill must not be used for).
- Compare every pair flagged `ROUTING_OVERLAP_CANDIDATE`, plus any suspected neighbors, and decide whether a single user request could match both.

### Step 3: Review procedure trapped inside personas

For each persona flagged `PROCEDURE_IN_PERSONA`, read the cited heading and lines. Flag sections that spell out a reusable step-by-step method rather than role, judgment, or blocking authority. Name the existing or new skill that should own the method.

### Step 4: Identify dead weight

Review skills flagged `MISSING_FIXTURE` or `NO_PERSONA_REF`, plus duplicated methods across two skills. Distinguish genuinely standalone user-invoked skills from unused ones before recommending removal.

### Step 5: Emit one audit report and stop

Produce a single read-only report listing:

- Inventory summary (persona count, skill count, missing boundaries, missing fixtures).
- Every finding with cited `file:line` or script rule id from the inventory output.
- One recommendation per flagged item: `Keep`, `Merge`, or `Delete`, with a one-line reason.

Stop and wait for owner approval. Do not delete, rename, or merge any file during this audit. Changes happen only in a later approved phase, one batch at a time, re-running `verify-skill` after each batch.
