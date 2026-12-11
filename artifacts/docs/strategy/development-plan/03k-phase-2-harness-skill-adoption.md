# Harness-Coupled Skill Adoption (03k)

> **Release:** v2.1
> **Status:** Implemented (2026-12-10; documentation surfaces synced 2026-12-11) — authored and suite-verified; five live proofs pending (see §7)
> **Themes:** T3 (Artifact rigor), T4 (Harness contracts), T5 (Self-improvement), T8 (UTTERLY SATISFIED culture)
> **Depends on:** `03b-phase-2-deterministic-foundation.md` (`DF-1`–`DF-16` implemented), `03f-phase-2-multi-agent-orchestration.md` (worker contracts), `04-phase-3-observability.md` (telemetry surface, `F3.8`/`F3.10`), and the `backnotprop/pstack` audit in `external-skills-deep-audit.md`.
> **Precedes:** `03f` worker-isolation and evidence contracts.
> **Estimate:** 30–42 hours across 4 workstreams (`HS-1`–`HS-16`).

---

## 1. Problem Statement & Principle

The pstack audit kept 28 skills, but several of the strongest ideas are trapped inside Cursor, Slack, Grok Bot, Tailscale or a shipped executable tree. Installing those skills would add a second runtime to Vespyr and give two owners to work that Vespyr already owns.

The principle is: **adopt the pattern, not the runtime.**

- If an existing Vespyr skill or script already owns the job, merge the useful rule into that owner.
- If two pstack skills are two modes of one lifecycle, merge them into one native skill.
- If no Vespyr owner exists, create one native skill with the same intent and a different, auditable implementation.
- If the skill is a persona, a Slack automation pack or a pipe-to-shell installer, do not adopt it.

`03b` already implemented the deterministic layer: rule graduation (`DF-1`–`DF-4`), corpus gardening (`DF-5`–`DF-8`), behavioral proof (`DF-9`–`DF-12`) and target-repo guardrails (`DF-13`–`DF-16`). This plan extends those seams. It does not rebuild them.

---

## 2. Explicit Non-Goals

| Non-goal | Why |
| :--- | :--- |
| No Slack or Cursor Automations runtime | Vespyr does not run either surface. The useful evidence rules belong in `/test`, `/develop`, `/review` and `03f`. |
| No second model or config file | `setup-pstack` writes `~/.cursor/rules`, `~/.claude/rules` or `~/.agents/`. Vespyr already has a config and agent override layer. |
| No persona or response-style engine | `poteto-mode` duplicates DNA 7/8 and imposes a competing control protocol. |
| No shell helper or binary template inside a skill | `show-me-your-work` failed the gate on `scripts/log.sh` and a `.tsv` fixture. Native skills stay prose plus Markdown or project-owned tooling. |
| No full TLA+/Lean bundle | `statechart` shipped roughly 500 files. Vespyr will call an installed tool if present, not ship the toolchain. |
| No video pipeline | `ketchup-video` needs a renderer and frame verification. The useful part is the decision briefing, not the video. |
| No Grok Bot or Tailscale UI | `make-bot-ui` depends on Cursor routines and a pipe-to-shell install. Revisit only if Vespyr needs a generic approval surface. |

---

## 3. Adoption Map

### 3.1 Merge into an existing owner

| pstack idea | Merge into | What changes |
| :--- | :--- | :--- |
| Repro evidence and before/after proof | `/test` + `/develop` behavioral proof (`DF-10`/`DF-11`) | Add baseline-broken proof, fix proof, same path twice, and a PR gate. No new skill. |
| Worker isolation, one poster, immutable coordinates, ownership gate | `03f` orchestration + `AGENTS.md` guardrails | Add the multi-agent contract. No skill. |
| `correct` and `no-prose` | `/self-learning` + `03b` WS1 | Route checkable lessons to `enforced_by` checks. No new skill. |
| `no-comments` | `/review` + `03b` `DF-7` | Add comment-debt review on top of the excuse-comment hook. |
| `benchmark-checklist` | `@performance-engineer` + `/review` | Add the pre-report measurement checklist. No new skill. |
| `technical-writing` | `@technical-writer` + `/humanize` (`documentation-and-adrs` #950 stays an external reference) | Add the sentence-level standard. No new skill. |
| `ketchup`, `recall` | `/status` | Add telemetry and the decision trail. `/memory` is unchanged in this plan. |
| `reflect` | `/self-learning` + `/retro` | Extend the existing lesson-mining loop. |
| `sharpen` | `/elicitation` or kept `prompt-optimizer` #835 | Keep one prompt-rewriting owner. |
| `how`, `teach` | `codebase-onboarding` + `/teach-me` | Extend the existing explanation skills. |
| `architect`, `figure-it-out` | `/design`, `/plan`, `/develop` | Extend the existing phase design. |
| `poteto-help` | `/help-me` | Extend catalog navigation. |
| `setup-pstack` model-role map | `/customize-agent` + existing config | Add per-role model and effort there, not a second file. |

### 3.2 Merge a pair into one native skill

| pstack pair | Native skill | Why one skill |
| :--- | :--- | :--- |
| `create-verification-skill` + `maintain-verification-skill` | `verification-harness` | Create and maintain share the feature map, driver contract and evidence rules. One skill with two modes. |
| `create-formal-verification-skill` + `maintain-formal-verification-skill` | `formal-verification` | Create and maintain share the property, coverage record and sync commit. One skill with two modes. |

### 3.3 Create alone

| Native skill | Source idea | Why no existing owner |
| :--- | :--- | :--- |
| `show-me-your-work` | `show-me-your-work` | No skill owns per-decision provenance for long or unattended runs. `/status` summarises project state, not choices and evidence. |
| `statechart` | `statechart` | No skill owns state-transition charts, invariant review or formal-model diagnosis. |
| `issue-triage` | `triage-issue-reports` | No core skill owns single-issue triage. `issue-review` #749 is a catalog skill, not installed. |
| `arena` | `arena` | Multi-candidate artifact synthesis is not `/round-table` debate and not `/develop`. |
| `in-your-own-words` | `in-your-own-words` | No core skill forces one explicit restatement of intent. `/grill-me` asks the user; this mirrors the agent's understanding. |

### 3.4 Do not adopt

| Skill | Reason |
| :--- | :--- |
| `make-bot-ui` | Grok Bot routines, Tailscale and a pipe-to-shell install. |
| `setup-benny` | Cursor Automations pack. |
| `poteto-mode` | Competing persona and control protocol. |
| `ketchup-video` | External video renderer; the briefing belongs in `/status`. |

---

## 4. Workstreams and Tasks

### WS1 (`HS-1`–`HS-4`, ~6–9h) — Telemetry and Decision Provenance

**Goal:** Make telemetry readable and give long runs a native decision trail.

- [x] **HS-1 — Surface telemetry in `/status`.** Add a "Telemetry" step that calls `hot_path_analyzer.js` and `dispatch_ledger.js summary` now, and switches to `telemetry_surface.js` when `04` `F3.8` lands. Show total tokens, top three agents by cost, top three hot paths and the latest dispatch summary. Keep raw NDJSON out of the reply.
- [x] **HS-2 — Create `show-me-your-work` as a native skill.** `.agents/skills/show-me-your-work/SKILL.md` plus `.agents/templates/quality/run-log-template.md`. One row per decision: timestamp, phase, decision, why, evidence pointer, result. Append-only. No `scripts/log.sh`; the agent writes the file directly or uses an existing project command. Link rows to telemetry spans and behavioral-proof artifacts when they exist.
- [x] **HS-3 — Add a `/status` decision summary.** Read the active `run-log.md` (or the sectioned `decision-log.md`) and show the latest three decisions with their evidence. If the log is absent, say so; do not invent one.
- [x] **HS-4 — Cross-model review of the trail.** For long runs, have `@code-reviewer` or a second reviewer agent scan the log for weak evidence, skipped checks and risky choices. Report "no flags" when clean; never block on a missing review when the run was trivial.

### WS2 (`HS-5`–`HS-8`, ~10–14h) — Verification and Formal Review

**Goal:** Turn 03b's behavioral proof and feature map into reusable harnesses.

- [x] **HS-5 — Create `verification-harness`.** `.agents/skills/verification-harness/SKILL.md`. Two modes: `create` and `maintain`. Create writes `.agents/skills/verify-<app>/SKILL.md` with launch, doctor, drive, evidence, cleanup and a seeded feature map. Maintain runs the source and live sweep and prepares at most one change set for the coordinator to ship; it does not open a PR. Reuse `DF-9` and `DF-10`; do not ship a driver script.
- [x] **HS-6 — Create `formal-verification`.** `.agents/skills/formal-verification/SKILL.md`. Two modes: `create` and `maintain`. Detect TLC or Lean only when already installed; otherwise produce a static model, mark it unverified and stop. Record the property, tool version, bounds, coverage files and last sync commit in `.agents/skills/check-<area>/SKILL.md`. No shipped toolchain.
- [x] **HS-7 — Create `statechart`.** `.agents/skills/statechart/SKILL.md`. Phase 1 reads the `DF-12` state-transition summary and the `DF-9` feature map, then emits a Mermaid chart with named states, events, guards, invariants, failure paths and missing transitions. Phase 2 optionally runs the recorded `check-*` command from `formal-verification` and adds shortest failing paths; it does not run TLC or Lean directly. No scripts in the skill.
- [x] **HS-8 — Wire statechart into `/design`, `/develop` and `/test`.** `/design` hands off the transition summary; `/develop` links each transition to behavioral proof; `/test` flags an unproven transition. Do not make a formal tool mandatory.

### WS3 (`HS-9`–`HS-12`, ~8–11h) — Issue Evidence and Worker Contracts

**Goal:** Port the useful Benny discipline into Vespyr's own surfaces.

- [x] **HS-9 — Extend `/test` and `/develop` with a repro gate.** For bug-fix work, require baseline-broken evidence, a root-cause note, a fix, and the same path passing twice. If a cheap test exists, require the failing test first. If the path is expensive, allow a scripted or live repro and say why the test was skipped.
- [x] **HS-10 — Create `issue-triage`.** `.agents/skills/issue-triage/SKILL.md`. One verdict per issue, dedupe before filing, fail closed on missing facts, never create a ticket that cannot link back to the source, and never race a human who owns the fix. Use `gh` when authenticated; accept pasted issue text with `source: pasted` when no tracker is available. Reuse the untrusted-content rules from `issue-review` #749.
- [x] **HS-11 — Add the PR evidence gate.** `/review` and `@code-reviewer` reject a fix PR that has no baseline-broken proof, no fix proof, or no link to the repro. A green suite alone is not proof of the bug being fixed.
- [x] **HS-12 — Add worker-isolation contracts to `03f` and `AGENTS.md`.** One coordinator posts externally; children get no external-write credentials, while coordinator-scoped local writes (each candidate's own file or worktree) are allowed; every child prompt forbids write tools; source coordinates are immutable; a child that needs write access is not launched. This is a contract, not a skill.

### WS4 (`HS-13`–`HS-16`, ~6–8h) — Merge Cleanups and Configuration

**Goal:** Close the remaining pstack ideas without adding duplicate owners.

- [x] **HS-13 — Merge `correct` and `no-prose` into `/self-learning` and `03b` WS1.** Add a `checkable` route that turns recurring mistakes into architecture, types, lints or tests, and a prose-ablation check that only runs when prose survives. No new skill.
- [x] **HS-14 — Merge `no-comments` and `benchmark-checklist`.** Add comment-debt review to `/review` and `@code-reviewer`; add the measurement checklist to `@performance-engineer` and the perf path in `/review`. No new skills.
- [x] **HS-15 — Merge `technical-writing`; keep `in-your-own-words` standalone.** Add the sentence-level writing standard to `@technical-writer` and `/humanize`; the external `documentation-and-adrs` #950 stays a reference, not an installed target. Keep `in-your-own-words` as a standalone native skill, not a merge into `/grill-me`; `/grill-me` asks the user, this restates the agent's understanding.
- [x] **HS-16 — Create `arena` and close the merge map.** Create `.agents/skills/arena/SKILL.md` for multi-candidate synthesis using Vespyr subagents. Record the merge map for `ketchup`, `recall`, `reflect`, `sharpen`, `how`, `teach`, `architect`, `figure-it-out` and `poteto-help`; no new skills for those.

---

## 5. Sequencing

```mermaid
flowchart LR
  A[HS-1 telemetry status] --> B[HS-2 show-me-your-work]
  B --> C[HS-3 decision summary]
  C --> D[HS-4 trail review]
  E[HS-5 verification-harness] --> F[HS-6 formal-verification]
  F --> G[HS-7 statechart]
  G --> H[HS-8 wire into design/develop/test]
  I[HS-9 repro gate] --> J[HS-10 issue-triage]
  J --> K[HS-11 PR evidence gate]
  K --> L[HS-12 worker isolation]
  M[HS-13 merge correct/no-prose] --> N[HS-14 merge comments/benchmark]
  N --> O[HS-15 merge writing/intent]
  O --> P[HS-16 arena + merge map]
```

Start with `HS-1` and `HS-9`: telemetry gives the decision log something to link to, and the repro gate is the smallest change that improves evidence quality. `HS-5` and `HS-6` can run in parallel after `HS-1`.

---

## 6. Done-When Gate

1. `/status` reports telemetry from real data (window wide enough to include the newest event) and never prints raw NDJSON.
2. `show-me-your-work` passes `skill_audit.js`, produces an append-only run log using the shipped template, and is exercised on one long run. The exercise is pending; see §7.
3. `verification-harness` generates a `.agents/skills/verify-<app>` skill with launch, doctor, drive, evidence and cleanup, and proves one feature live.
4. `formal-verification` records a property, tool version, bounds, coverage files and sync commit; when no tool is installed, it says so and does not claim a proof.
5. `statechart` produces a Mermaid chart from a real `DF-12` summary, names missing transitions and links to behavioral proof.
6. A bug-fix PR without baseline-broken proof fails `/review` or `/develop`, and `qa_check.js --require-bugfix-proof` rejects a report with no Bug-Fix Evidence section.
7. `issue-triage` handles a synthetic issue, dedupes it, and makes no external write without an explicit flag.
8. `03f` and `AGENTS.md` contain the one-poster, no-child-external-write, immutable-coordinate contract.
9. `correct`, `no-prose`, `no-comments`, `benchmark-checklist` and `technical-writing` are owned by existing owners with no duplicate skills. `correct`/`no-prose` and `no-comments` have deterministic checks; `benchmark-checklist` and `technical-writing` are prose rules.
10. `in-your-own-words` and `arena` pass `skill_audit.js`; the merge map is recorded.
11. No new scripts ship inside a skill; no second config file; no Slack or Cursor runtime; no video renderer.

---

## 7. Validation Status

- The full suite passes: 1,987 tests, 0 failures (`node tests/run-all.js`).
- All seven new skills pass `skill_audit.js` with zero errors.
- `verify` passes against the regenerated manifest.
- `qa_check.js --require-bugfix-proof` rejects a report with no Bug-Fix Evidence section (covered by `tests/test_harness_skill_adoption.test.js`).
- Documentation surfaces were synced on 2026-12-11: `README.md`, `README_CN.md`, `QUICK-REFERENCE.md`, both guides, `.agents/workflow.md`, `.agents/skills.md`, `.agents/TROUBLESHOOTING.md` and `CHANGELOG.md` all list 53 skills and the new evidence workflows.
- `/status` reads `hot_path_analyzer.js --days=90`; the newest telemetry event on disk is 2026-11-25, so the wide window is what makes the data visible.
- Live proof is still pending for `show-me-your-work` on a real long run, `verification-harness` on a real app, `formal-verification` with an installed TLC or Lean tool, `statechart` on a real design handoff, and `issue-triage` against a synthetic tracker issue. The skills are authored and audited; the live exercises are the next acceptance step.

## 8. Open Decisions

1. **Telemetry timing.** Decided 2026-12-10 — ship the existing-data version now against `hot_path_analyzer.js` and `dispatch_ledger.js`; switch the adapter when `04` `F3.8` lands.
2. **Decision-log format.** Decided 2026-12-10 — Markdown table with stable column names so `/status` and `retro` can parse it. NDJSON stays a later option only if a machine consumer needs it.
3. **Formal toolchain.** Decided 2026-12-10 — TLC first; Lean is a separate adapter. The skill supports both, but it installs neither and requires an explicit user decision before adding one.
4. **Issue tracker.** Decided 2026-12-10 — `gh` first, with pasted issue text as the no-tracker fallback. Linear stays an adapter boundary, not a shipped dependency.
