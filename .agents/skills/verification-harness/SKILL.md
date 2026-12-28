---
name: verification-harness
description: Create or maintain a project-local verification skill that launches the app, drives a real user path, captures evidence and cleans up. Use when a project has no scripted way to prove UI, CLI or service behavior, or when an existing verification skill has drifted from the app.
metadata:
  version: "1.0"
  last_updated: "2026-12-10"
---

# Verification Harness

## What this skill does

Builds and maintains the project-local skill that drives the real application the way a user does. The generated harness has five parts: launch, doctor, drive, evidence and cleanup. It also seeds a feature map so later runs cover the product, not one convenient entry point.

Two modes:

- **Create** — interview the repo, generate `.agents/skills/verify-<app>/SKILL.md`, seed the feature map, then prove the harness on one feature.
- **Maintain** — read the feature map against source, run one live pass over every feature, fix proven drift, and prepare at most one change set for the coordinator to ship.

This is not a test runner. Unit and integration tests stay in the test suite. This harness proves the app actually works from the outside.

## When to use

- A project has no scripted way to drive its UI, CLI or service.
- A change is runtime-visible and a test report alone cannot prove it.
- An existing `verify-*` skill names stale routes, selectors or commands.
- A reviewer asks for a live reproduction, screenshot, recording or transcript.

Do not use it for library-only changes, pure refactors, or work whose behavior is fully covered by a deterministic unit test.

## Create mode

### Step 1: Interview the repo

Answer from the codebase; ask only what cannot be observed:

- **Surface:** what the user touches — web UI, CLI/TUI, desktop app, API or mobile app. Pick the primary surface and note the rest.
- **Run:** the exact local start command, ports, environment, seed data and auth.
- **Drive:** existing Playwright or Cypress specs, PTY helpers, tmux, HTTP endpoints or a debug port. Prefer existing harnesses.
- **Observe:** screenshots, terminal transcripts, response bodies, logs, exit codes or database state.
- **Isolate:** whether two instances can run side by side. If not, say so; never double-drive a shared instance.

If the checkout cannot build or start, record the exact failure and stop. Do not edit product code to make the harness start; that is a product gap for its owner.

### Step 2: Generate the skill

Write `.agents/skills/verify-<app>/SKILL.md` with:

- frontmatter naming the app, surface and trigger;
- **Launch** — exact command and readiness signal, including migrations and seed data;
- **Doctor** — one read-only check for process, version, port and auth;
- **Drive** — real selectors or commands from this repo, not examples;
- **Evidence** — what to capture, where it goes, and the proof standard;
- **Cleanup** — tear down only what the run started; keep the evidence.

No placeholder paths. Every command must run in this repo.

### Step 3: Seed the feature map

Create `.agents/skills/verify-<app>/features/README.md` and one file per user-facing feature, starting with the top three to five. Each file states:

- sub-features;
- how a user reaches it;
- how to drive it;
- what observable end state proves it works;
- gotchas and prerequisites.

Use `.agents/templates/product/feature-map-template.md` as the shape. Never weaken a journey to make it pass.

### Step 4: Prove the harness

Run the generated instructions end to end once: launch, doctor, drive one mapped feature, capture evidence, clean up. Confirm the evidence still exists after cleanup. A generated harness that was never run is a draft.

## Maintain mode

1. Locate the target `.agents/skills/verify-*` skill. If several exist, ask which one; if none exists, point to create mode.
2. Check the feature-map index for missing, extra, duplicate or dead entries.
3. Run one read-only source reader per feature. Each returns a summary, source entry points, likely drift and one live recipe.
4. Reconcile overlapping recipes. Spot-check cited drift; do not re-prove clean claims.
5. Run one live pass. Doctor before the first drive and after any failed drive. Cap the pass at 20 features or 30 minutes, whichever comes first, and list every unexercised feature as `unproven`. Evidence survives cleanup.
6. Triage: wrong description is doc drift; an unreachable feature is a harness gap; broken app behavior is a product gap. Keep product fixes out of this change.
7. Prepare one change set of proven corrections and hand it to the coordinator or user to ship. Do not open a PR. Report `clean` or `blocked` when nothing is safe to change.

## Evidence standard

A proof must show:

- the real user path, not an internal setter or test-only endpoint;
- the action and the resulting state, not only the final screen;
- side effects where they matter: rows written, files created, messages sent;
- the environment and the exact command or selector used.

A screenshot of a page is not proof that the action worked. Pair it with the state or side effect the action was supposed to produce.

## Browser verification mode (S10)

When verifying a web page, app, or Space after a change (do not use for static document checks; use `verify-skill` fixtures instead):

1. Open the page in a real browser and capture **console errors** and **failed network requests** first.
2. Exercise the **core user flow end to end** (buttons, timers, forms, saves), not just initial page load. A passing audit with a broken core interaction is a **fail**, stated plainly.
3. Check **phone (`375px`)** and **desktop (`1280px`)** widths: assert zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`), no clipped controls, and reachable touch targets.
4. Screenshot each state that matters: `initial`, `mid-flow`, `success`, `error`, and `empty`.
5. Report defects with exact reproduction steps and console output quoted.

Use `scripts/browser_check_template.js` as the starting Playwright check (exits `2` if Playwright is absent — never reports a silent pass).

## Boundaries

- Never edit product code to make the harness pass. Report the product gap.
- Never drive an instance you have not health-checked since it last behaved unexpectedly.
- Never kill processes by name. Kill what the run started.
- Never let cleanup delete the evidence.
- Do not claim a feature is verified when the map lists paths the run did not exercise.
