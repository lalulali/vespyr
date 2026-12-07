# Deterministic Guardrails & Runtime Verification Foundation (03b)

> **Release:** v2.1  
> **Status:** Planned (Next up — blocks `03f` Multi-Agent Orchestration)  
> **Date:** 2026-12-05  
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

- [ ] **DF-1** — Extend `.agents/scripts/self_learn.js` pattern records with a `kind` classification (`judgment` | `checkable`) and `enforced_by` metadata field (path to lint rule, hook, or test). `judgment` patterns follow the normal `patterns-and-conventions.md → instincts.md` path; `checkable` patterns target deterministic enforcement.
- [ ] **DF-2** — Add `self_learn.js graduate-check` command: flags any active pattern or instinct marked `checkable` that lacks a verified `enforced_by` check, and proposes pruning/archiving any prose instinct once its `enforced_by` check exists and passes in tests.
- [ ] **DF-3** — Update `.agents/skills/self-learning/SKILL.md` and `.agents/skills/retro/steps/step-01-collect.md` (plus compaction review) so recurring technical mistakes are routed to lints/hooks/tests first and removed from prose once enforced.
- [ ] **DF-4** — Add unit tests in `tests/test_self_learn_graduation.test.js` covering `judgment` vs `checkable` routing, missing `enforced_by` detection, and safe prose pruning without dropping `judgment` instincts.

### WS2 (`DF-5`–`DF-8`, ~5–7h) — Corpus Gardening & Excuse-Comment Hygiene

**Goal:** Keep stale conventions and workaround rationalizations out of the repository so agents do not copy dead patterns [2].

- [ ] **DF-5** — Add a machine-readable legacy-pattern blocklist (e.g., `.agents/scripts/lib/banned_legacy_patterns.json`) listing retired symbols and stale doc conventions (such as `@reader`/`@writer`/`@executor` dispatch targets, phantom `ml-engineer`, retired `witness.js` script refs, and stale Phase 2 plan codes) with scope exemptions for historical changelogs/reconciliation records.
- [ ] **DF-6** — Extend `.agents/scripts/check_corpus_invariants.js` (or add a companion corpus hygiene subcheck invoked by it) to fail with actionable diagnostics when banned legacy patterns appear in active `.agents/` skills, agents, references, or templates.
- [ ] **DF-7** — Add an excuse-comment detector (integrated into the `stop:check-console-log` family or a dedicated `stop:check-excuse-comments` warning/strict-block check) that flags newly added workaround comments (`HACK`, `FIXME`, `workaround`, `temp fix`, or timer-deferral excuses like `setTimeout`/`requestAnimationFrame` workarounds) unless linked to a tracked issue/ADR ID, while allowing invariant/why comments.
- [ ] **DF-8** — Add fixture tests in `tests/test_corpus_gardening.test.js` verifying positive/negative matches for legacy-pattern checks and excuse-comment vs invariant-comment handling.

### WS3 (`DF-9`–`DF-12`, ~7–10h) — Runtime Behavioral Verification (Feature Map + Reusable Driver + Statechart Review)

**Goal:** Make `@developer` and `@qa-engineer` verify the running application and capture user-facing proof before human sign-off [2].

- [ ] **DF-9** — Create `.agents/templates/product/feature-map-template.md` mapping user-facing features to entry points, key states/transitions, expected invariants, and the reusable CLI or browser command (`driver`) used to exercise them [2].
- [ ] **DF-10** — Update `/develop` (implementation + completion steps) and `/test` to require a **Behavioral Proof** section in `qa-report.md` for runtime/UI changes: command/driver run, exit status, and captured evidence (test trace, CLI output, or screenshot path) exercising the changed feature against its feature map.
- [ ] **DF-11** — Extend `.agents/scripts/qa_check.js` and `.agents/scripts/develop_completion_check.js` so `qa_check.js` validates the presence and non-placeholder evidence links of the Behavioral Proof section when the project changes runtime/UI code (preserving backwards compatibility for pure doc/plan tasks).
- [ ] **DF-12** — Add a lightweight user-facing state-transition summary block (inspired by Tan's statechart view [2]) to `/design` and `/develop` review handoffs so humans review *what transitions the user can reach* alongside runtime proof, rather than only raw diffs.

### WS4 (`DF-13`–`DF-16`, ~6–9h) — Target-Repo Guardrail Scaffolding

**Goal:** Bring Tan's codebase-boundary philosophy to arbitrary user repositories without hardcoding a single stack.

- [ ] **DF-13** — Add a stack-agnostic **Guardrail Scaffolding** checklist and template (`.agents/templates/architecture/repo-guardrails-template.md`) covering three universal boundary classes: (a) module/process import boundaries, (b) banned footgun APIs (`eval`, raw dangerous hooks/effects outside approved wrappers), and (c) fast pre-PR verify command (`lint + typecheck + test`).
- [ ] **DF-14** — Update `@architect` (`.agents/agents/architect.md`), `@tech-lead` (`.agents/agents/tech-lead.md`), and `/plan` (`SKILL.md`) so new projects or major modules scaffold or verify repo-local linter/boundary rules *before* `@developer` writes feature code.
- [ ] **DF-15** — Update `@code-reviewer` (`.agents/agents/code-reviewer.md`) so any review finding that repeats twice triggers a required recommendation to either fix the API boundary or add a deterministic lint/test rule, rather than writing another prose reminder.
- [ ] **DF-16** — Add contract tests in `tests/test_deterministic_foundation.test.js` verifying template presence, skill/agent contract updates, and end-to-end guardrail-scaffolding references.

---

## 4. T8 Satisfaction Control Plane & Sequencing Gate

Per `08-cross-cutting-utter-satisfaction-dna.md`, no automated lint, runtime driver, or fuzzer may convert `BLOCKED`, `CHANGES REQUESTED`, or missing behavioral proof into `SATISFIED`. Runtime proof informs human and agent sign-off; it never bypasses the T8 gate.

### Done-When Gate (Entry Gate to `03f` Multi-Agent Orchestration)

`03f-phase-2-multi-agent-orchestration.md` MUST NOT begin execution until all of the following pass:

1. All 16 tasks (`DF-1`–`DF-16`) are implemented and verified by `npm test`.
2. `node .agents/scripts/check_corpus_invariants.js` exits `0` with legacy-pattern hygiene checks enabled.
3. `node .agents/scripts/self_learn.js graduate-check` runs cleanly and flags ungraduated `checkable` patterns.
4. `qa_check.js` enforces Behavioral Proof for runtime/UI changes in `/develop` and `/test`.
5. Active T8 satisfaction record confirms `SATISFIED` across `@architect`, `@developer`, `@code-reviewer`, and `@qa-engineer`.

---

[^1]: Vespyr repository implementation state as of 2026-12-05 (`artifacts/docs/strategy/development-plan/03-phase-2-enablement.md`, `.agents/scripts/`).
[^2]: Lauren Tan (SpaceXSI / Grok Bot), *"All Code Is Slop (Except Mine)"*, AI Engineer Code Summit (17:31): https://www.youtube.com/watch?v=O_zcc6Xl12g and official chapter transcript: https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine
[^3]: Lauren Tan personal upload, *"why your AI code is slop (and how to fix it)"*: https://www.youtube.com/watch?v=hlmqHG-KDtw
