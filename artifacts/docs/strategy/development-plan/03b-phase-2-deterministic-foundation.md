# Deterministic Guardrails & Runtime Verification Foundation (03b)

> **Release:** v2.1  
> **Status:** Implemented (2026-12-07) — sign-off blocked on gate 2 (pre-existing scanner re-baseline). Follow-on harness-skill adoption is implemented in `03k-phase-2-harness-skill-adoption.md` (2026-12-10).  
> **Date:** 2026-12-05 (Implemented 2026-12-07)  
> **Themes:** T3 (Artifact rigor), T4 (Harness contracts), T5 (Self-improvement), T8 (UTTERLY SATISFIED culture)  
> **Depends on:** `03-phase-2-enablement.md` (13 hooks, `self_learn.js`, `qa_check.js`), `03a-phase-2-external-skills-research-and-ingestion.md`, `08-cross-cutting-utter-satisfaction-dna.md`  
> **Precedes:** `03c-phase-2-self-learning-architecture.md`, `03f-phase-2-multi-agent-orchestration.md`  
> **Estimate:** 24–34 hours across 4 workstreams (`DF-1`–`DF-16`)

---

## 1. Problem Statement & Core Principle

Vespyr already enforces process rules through 81 scripts in `.agents/scripts/`, 13 fail-closed lifecycle hooks, SHA-256 artifact checks (`memory_check.js`), and gated QA/delegation checks (`qa_check.js`, `delegation_audit.js`) [1]. Even so, three structural gaps remain before scaling autonomous multi-agent execution (`03f`):

1. **Checkable rules stay trapped in prose.** `self_learn.js` promotes recurring lessons from episodes into `artifacts/memory/patterns-and-conventions.md` and `artifacts/memory/instincts.md` (~200-token cap) [1]. When a checkable coding or boundary rule stays in prose, agents must remember it on every run, burn prompt tokens on it, and still drift.
2. **Stale patterns and excuse comments linger in the repo.** Agents imitate whatever patterns exist in the codebase [2]. Retired conventions (such as deleted personas or renamed scripts) and workaround comments justifying hacks act as bad examples that future agents copy.
3. **Verification proves process compliance, not app behavior.** Existing gates (`qa_check.js`, `validate_satisfaction.js`) check that sign-off files, verdicts, and witness hashes match, but they do not require running the target app or capturing behavioral proof.

In Lauren Tan's AI Engineer Code Summit talk (*"All Code Is Slop (Except Mine)"*), she models agent reliability as an inverse trust pyramid [2][3]:

- **Strongest (widest layer):** Codebase APIs, types, directory boundaries, and lint/static rules that make mistakes impossible or fail the build before review [2].
- **Middle:** Runtime verification, tests, and state-transition checks against a running app [2].
- **Weakest (narrowest layer):** Prose rules, skills, and comments, reserved for genuine judgment calls that cannot be checked by code [2].

Her core operational warning applies directly to Vespyr's Phase 2 roadmap: if one agent's edit-and-verify loop still ships unverified changes, running parallel agents (`03f`) only multiplies repair tokens [2]. Fix the single-agent deterministic loop first; fan out concurrency second.

---

## 2. Explicit Non-Goals (What Vespyr Will NOT Copy)

Vespyr drops into arbitrary user repositories and owns upstream product discovery as well as code delivery. Copying Tan's SpaceXSI setup wholesale would break Vespyr's core model:

| SpaceXSI Pattern | Why Vespyr Rejects It | Vespyr Alternative |
|---|---|---|
| **Single custom framework (*Dune*)** banning React `useEffect` everywhere [2] | Vespyr is stack-agnostic and cannot hardcode one framework across user repos. | Teach `@architect` + `@tech-lead` to scaffold repo-local lints and boundaries per project (`WS4`). |
| **Automerge for bot-generated fix PRs** [2] | Automerge assumes months of domain-specific formal and UI checks; Vespyr serves general teams. | Keep the explicit T8 `UTTERLY SATISFIED` gate (`08-cross-cutting-utter-satisfaction-dna.md`) before release-affecting handoffs. |
| **Ban 99% of code comments** [2] | Removing all comments strips non-obvious invariants, protocol quirks, and regulatory constraints that linters cannot infer. | Ban *excuse/workaround* comments that rationalize hacks without an ADR or issue link; keep *why-this-invariant-exists* comments (`WS2`). |
| **Gutting prose instructions across the board** | Upstream thinking (`@founder`, `@product-manager`, `@product-designer`, Socratic DNA) requires human-style judgment that static checks cannot replace. | Keep prose personas for product/design judgment; move *checkable* implementation and repo rules down into deterministic checks (`WS1`). |

---

## 3. Workstreams (`DF-1`–`DF-16`)

### WS1 (`DF-1`–`DF-4`, ~6–8h) — Rule Graduation Pipeline (Prose → Deterministic Check)

**Goal:** Stop `self_learn.js` and `/self-learning` from keeping machine-checkable mistakes in `instincts.md`.

- [x] **DF-1** — Extended `.agents/scripts/self_learn.js` pattern records with `kind` (`judgment` | `checkable`) and `enforced_by` metadata (`--kind`, `--enforced-by` flags in `promote-pattern` and `loadPatterns` parser, implemented 2026-12-07).
- [x] **DF-2** — Added `self_learn.js graduate-check [--prune]` command: flags active `checkable` patterns/instincts lacking an existing `enforced_by` check and prunes enforced prose rules (`[GRADUATED: <path>]` + move to `## Demoted Instincts`) without touching `judgment` instincts (implemented 2026-12-07).
- [x] **DF-3** — Updated `.agents/skills/self-learning/SKILL.md`, `.agents/skills/retro/steps/step-02-pattern-scan.md`, and `.agents/skills/retro/steps/step-03-instinct-scan.md` so recurring technical mistakes route to deterministic checks and leave prose once enforced (implemented 2026-12-07).
- [x] **DF-4** — Added unit tests in `tests/test_self_learn_graduation.test.js` covering `judgment` vs `checkable` routing, missing `enforced_by` exit 1 detection, and `--prune` graduation without dropping `judgment` instincts (implemented 2026-12-07).

### WS2 (`DF-5`–`DF-8`, ~5–7h) — Corpus Gardening & Excuse-Comment Hygiene

**Goal:** Keep stale conventions and workaround rationalizations out of the repository so agents do not copy dead patterns [2].

- [x] **DF-5** — Added `.agents/scripts/lib/banned_legacy_patterns.json` listing retired symbols (`@reader`/`@writer`/`@executor` dispatch, phantom `ml-engineer`, `witness.js`, `delegation-log.json`) with line exemptions for explicit prohibition/history notes (implemented 2026-12-07).
- [x] **DF-6** — Created `.agents/scripts/lib/corpus_hygiene.js` and wired `checkCorpusHygiene` into `.agents/scripts/check_corpus_invariants.js` to flag banned legacy patterns across `.agents/skills/`, `.agents/agents/`, `.agents/references/`, and `.agents/templates/` (implemented 2026-12-07).
- [x] **DF-7** — Created `.agents/scripts/lib/excuse_comment_check.js` and integrated `findExcuseComments` into `.agents/scripts/hooks/stop-check-console-log.js` (preserving the 13-hook registry) to flag unlinked workaround/timer-deferral comments while allowing ADR/issue-linked and invariant comments (implemented 2026-12-07).
- [x] **DF-8** — Added fixture tests in `tests/test_corpus_gardening.test.js` covering legacy-pattern checks, live corpus scan, excuse-comment vs ADR/invariant handling, and stop-hook invocation (implemented 2026-12-07).

### WS3 (`DF-9`–`DF-12`, ~7–10h) — Runtime Behavioral Verification (Feature Map + Reusable Driver + Statechart Review)

**Goal:** Make `@developer` and `@qa-engineer` verify the running application and capture user-facing proof before human sign-off [2].

- [x] **DF-9** — Created `.agents/templates/product/feature-map-template.md` mapping user-facing features to entry points, key states/transitions, expected invariants, and reusable driver commands (implemented 2026-12-07).
- [x] **DF-10** — Updated `/develop` (`step-06-dev-loop.md`, `step-07-quality-gates.md`) and `/test` (`SKILL.md`, `step-04-completion.md`) to require `## Behavioral Proof` (`Driver`, `Exit`, `Evidence`) for runtime/UI changes (implemented 2026-12-07).
- [x] **DF-11** — Extended `.agents/scripts/qa_check.js` with `checkBehavioralProof` and `--require-behavioral-proof` (validated automatically when `Runtime-Change: yes` or `## Behavioral Proof` is present, preserving backwards compatibility for doc-only tasks) (implemented 2026-12-07).
- [x] **DF-12** — Added a **User-Facing State Transitions** summary requirement to `/design` (`step-04c-lock-handoff.md`) and `/develop` (`step-06-dev-loop.md`, `step-07-quality-gates.md`) handoffs (implemented 2026-12-07).

### WS4 (`DF-13`–`DF-16`, ~6–9h) — Target-Repo Guardrail Scaffolding

**Goal:** Bring Tan's codebase-boundary philosophy to arbitrary user repositories without hardcoding a single stack.

- [x] **DF-13** — Created `.agents/templates/architecture/repo-guardrails-template.md` covering module/process import boundaries, banned footgun APIs outside wrappers, and fast pre-PR verify commands (implemented 2026-12-07).
- [x] **DF-14** — Updated `@architect` (`.agents/agents/architect.md`), `@tech-lead` (`.agents/agents/tech-lead.md`), `/plan` (`SKILL.md`), and `/develop` (`step-02-architecture.md`) to scaffold/verify repo-local boundaries before feature coding (implemented 2026-12-07).
- [x] **DF-15** — Updated `@code-reviewer` (`.agents/agents/code-reviewer.md`) so findings recurring twice require a recommendation to fix the API boundary or add a deterministic lint/test rule (implemented 2026-12-07).
- [x] **DF-16** — Added contract tests in `tests/test_deterministic_foundation.test.js` verifying templates, `checkBehavioralProof`, and skill/agent contract updates (implemented 2026-12-07).

---

## 4. T8 Satisfaction Control Plane & Sequencing Gate

Per `08-cross-cutting-utter-satisfaction-dna.md`, no automated lint, runtime driver, or fuzzer may convert `BLOCKED`, `CHANGES REQUESTED`, or missing behavioral proof into `SATISFIED`. Runtime proof informs human and agent sign-off; it never bypasses the T8 gate.

### Done-When Gate (Entry Gate to `03f` Multi-Agent Orchestration)

`03f-phase-2-multi-agent-orchestration.md` MUST NOT begin execution until all of the following pass:

1. All 16 tasks (`DF-1`–`DF-16`) are implemented and verified by `npm test`.
2. `node .agents/scripts/lib/corpus_hygiene.js` exits `0` **and** `node .agents/scripts/check_corpus_invariants.js` exits `0`. As of 2026-12-10 the second check is red on pre-existing scanner SHA drift (`security-scan.js` changed after the frozen baseline). This is not caused by 03b. The gate stays blocked until an owner-reviewed re-baseline lands; do not swap the check for a weaker one.
3. `node .agents/scripts/self_learn.js graduate-check` runs cleanly and flags ungraduated `checkable` patterns.
4. `qa_check.js` enforces Behavioral Proof for runtime/UI changes in `/develop` and `/test`.
5. Active T8 satisfaction record confirms `SATISFIED` across `@architect`, `@developer`, `@code-reviewer`, and `@qa-engineer`.

---

## 5. Follow-on — Harness-Coupled Skill Adoption (03k)

The pstack audit (2026-12-10) kept 28 skills. The useful ideas that sit inside Cursor, Slack or a shipped executable tree are not installed as skills. They are adopted in `03k-phase-2-harness-skill-adoption.md`:

- Repro evidence and before/after proof extend `DF-10`/`DF-11`.
- Comment, prose and repo-hardening rules extend `DF-1`, `DF-2`, `DF-7` and `DF-13`–`DF-15`.
- `verification-harness`, `formal-verification`, `statechart`, `show-me-your-work`, `issue-triage`, `arena` and `in-your-own-words` are native skills.
- `ketchup`, `recall`, `reflect`, `sharpen`, `how`, `teach`, `architect`, `figure-it-out`, `poteto-help`, `correct`, `no-prose`, `no-comments`, `benchmark-checklist` and `technical-writing` merge into existing owners.
- `make-bot-ui`, `setup-benny`, `poteto-mode` and `ketchup-video` are not adopted.

`DF-1`–`DF-16` remain closed. `03k` adds new work; it does not reopen this plan.

---

[^1]: Vespyr repository implementation state as of 2026-12-05 (`artifacts/docs/strategy/development-plan/03-phase-2-enablement.md`, `.agents/scripts/`).
[^2]: Lauren Tan (SpaceXSI / Grok Bot), *"All Code Is Slop (Except Mine)"*, AI Engineer Code Summit (17:31): https://www.youtube.com/watch?v=O_zcc6Xl12g and official chapter transcript: https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine
[^3]: Lauren Tan personal upload, *"why your AI code is slop (and how to fix it)"*: https://www.youtube.com/watch?v=hlmqHG-KDtw
