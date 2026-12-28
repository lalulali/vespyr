---
name: game-prototype
description: Prototype a playable browser game using system constraints, reference decomposition, core-loop-first iteration, and seeded levels. Use when asked for a playable game prototype. Do not use for a landing page with game styling; use design-polish instead.
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Game Prototype (Pattern Only)

## What this skill does

Guides browser game prototyping through strict systems and constraints instead of bloated agent crews or AI-slop visuals.

> **Pattern only — no external game-studio repo is adopted.** Any library or repo surfaced from social posts must pass `extract-and-verify-claims` (S07), `.agents/scripts/skill_ingestion_audit.js`, and explicit owner approval before being added as a dependency.

## When to use

- Asked for a playable browser game prototype (one mechanic done well).

Do not use this skill for a marketing or landing page that merely looks game-styled; use `/design-polish` instead.

## Workflow

### Step 1: Decompose the reference

Write down the underlying system that makes the reference feel good: **physics, camera, timing, feedback, and difficulty curve**. Reference screenshots alone do not reproduce feel.

### Step 2: Pick the engine by job (verify first)

- **Phaser** for 2D browser games.
- **Three.js** or **Babylon.js** for 3D browser games.
- **Godot** when native/desktop export matters.

Add physics or pathfinding libraries only when the design needs them, and verify license + maintenance via `extract-and-verify-claims` (S07) first. Mark any unverified dependency `unverified` and keep it out of production builds.

### Step 3: Crew pattern, not crew size

Map design, engine, world, action, and asset roles to existing Vespyr skills and personas (`@product-designer`, `@architect`, `@developer`, `@qa-engineer`). Do not invent a 49-agent crew without routing proof.

### Step 4: Build the core loop first

Ship **one playable mechanic** in the browser before content or polish. Save a `design-constraints.md` doc beside the prototype.

### Step 5: Verify deterministically and in a real browser

Check seeded level determinism (when levels are generated):

```bash
node .agents/skills/game-prototype/scripts/level_seed_check.js --spec <prototype-spec.json> --json
```

Then run the anti-slop pass using `design-polish` (S05) and `verification-harness` (S10) at phone (`375px`) and desktop (`1280px`) widths. Measure frame rate with real numbers and report input latency honestly — never guess.
