# Phase 2 — Self-Learning Swarm Architecture (03c, formerly 03h)

**Decision:** Establish an enterprise-grade, non-parametric continual self-learning engine for Vespyr. Reject autonomous runtime control-plane prompt mutation (`[KILL]`), while implementing a deterministic 5-stage trajectory distillation pipeline in the data plane (`artifacts/memory/`), hardened by write-time secret scrubbing, 3-signal mathematical deduplication, passive T3 context encapsulation, and zero-loss LSM-tree compaction.

> **Release Target:** v2.1  
> **Status:** Implemented (2026-12-07, uncommitted — pending sign-off; WS-1–WS-4 shipped)  
> **Position:** Phase 2 Sub-Plan — Theme T5 (Self-Improvement) & T7 (Vespyr Identity)  
> **Maintainer:** `@ml-ai-engineer` (Kai) & `@architect` (Vera) with `@security-engineer` (Victor)  
> **Depends on:** `02i-phase-1-memory-consolidation.md` (3-tier memory layout), `02f-phase-1-security-and-integrity-architecture.md` (T0-T3 trust boundaries), `03-phase-2-enablement.md` (lifecycle hooks), `03b-phase-2-deterministic-foundation.md` (WS1 rule-graduation split).

---

## 1. Executive Summary & Core DNA

### 1.1 Mandate & Strategic Rationale
Vespyr agents must compound intelligence across sessions—learning codebase idiosyncrasies, avoiding past regressions, and applying established architectural decisions—**without prompt drift, Model Autophagy Disorder (MAD), or security vulnerabilities**.

To achieve this, Vespyr separates the **Control Plane** (`.agents/agents/`, `.agents/skills/`, `GUARDRAILS.md`) from the **Data Plane** (`artifacts/memory/`):
- **Control Plane ($X$, Read-Only at Runtime):** Deterministic personas, workflows, and root guardrails remain immutable to running agents.
- **Data Plane ($W$, Epistemic Memory):** Structured lessons, ADRs, and patterns are written, deduplicated, sanitized, and retrieved as passive non-executable context.
- **Human-Gated Graduation Bridge (`03b` WS1):** Runtime agents never mutate the Control Plane directly. When a recurring Data Plane pattern is machine-checkable (`kind: checkable`), a human reviewer may approve graduating it into a Control Plane lint rule, hook, or test (`03b` `DF-1`–`DF-4`) and pruning the prose entry.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           THE $W \oplus X$ INVARIANT                         │
├─────────────────────────────────────────────────────────────────────────────┤
│  Runtime Execution Workers have Execute (X) access to .agents/              │
│  Runtime Execution Workers have ZERO Write (W) access to .agents/           │
│                                                                             │
│  Runtime Self-Learning operates exclusively in the Data Plane (artifacts/)  │
│  Ingested as PASSIVE reference data — NEVER executed as system prompts.    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. The 3-Tier Progressive Memory Hierarchy

Memory retrieval is strictly bounded to prevent the "Lost in the Middle" attention degradation phenomenon and keep token overhead $< 1,000$ tokens per turn:

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Tier 1: Living System Invariants (< 300 tokens)                          │
│ File: artifacts/memory/project-context.md                               │
│ Contains: Stack, branch, active sprint, blocker status, core invariants.│
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ Pre-fetches
┌────────────────────────────────────▼────────────────────────────────────┐
│ Tier 2: Domain Patterns & Architectural Constraints (< 500 tokens)      │
│ Files: patterns-and-conventions.md, active-decisions.md, lessons.md     │
│ Contains: Established conventions, active ADR constraints, bug gotchas. │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ JIT / On-Demand
┌────────────────────────────────────▼────────────────────────────────────┐
│ Tier 3: Episodic Archive & Task Traces (< 500 tokens)                   │
│ Files: session-summaries/latest.md, archive/index.ndjson                │
│ Contains: Live session cursor, task outputs, historical NDJSON logs.    │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Strict Budget Ceiling:** Total injected memory context across all tiers is capped at **$\le 1,000$ tokens**.
- **Role-Based Pattern Pre-Fetching:** On agent bootstrap, `memory_filter.js` pre-fetches only the Tier 2/3 entries relevant to the active agent's domain (`@developer` loads code conventions; `@architect` loads ADRs; `@security-engineer` loads trust boundaries).

---

## 3. The 5-Stage Trajectory Distillation Pipeline

Runtime learning follows a deterministic 5-stage state machine that filters transient noise and admits only empirically verified lessons:

```
[Agent Action / Code Change] ──► [Execution Result]
                                        │
                                        ▼
                   [Stage 1: Deterministic Verification Gate]
                   ├─ Test Runner / Compiler (Exit Code 0)
                   ├─ Spec Linter (spec_check.js)
                   └─ AST Assertions (Only verified actions proceed)
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
                     [PASS]                          [FAIL]
               (Golden Trajectory)             (Error Signature)
                         │                             │
                         └──────────────┬──────────────┘
                                        ▼
                     [Stage 2: Socratic Distillation]
                     - Extract: Root Cause + Invariant + Countermeasure
                     - Filter: Strip conversational filler & transient state
                                        │
                                        ▼
                     [Stage 3: Deduplication & Compaction Guard]
                     - dedupe_validator.js: 3-Signal Hybrid Similarity (S >= 0.70)
                     - High Similarity: Increment occurrences & update [date]
                     - Low Similarity: Authorize new entry
                                        │
                                        ▼
                     [Stage 4: Epistemic Memory Commit]
                     - memory_write.js: scrubSecrets() + sanitizeContent()
                     - Atomic Write via PID .tmp -> fs.renameSync
                                        │
                                        ▼
                     [Stage 5: Just-In-Time Progressive Injection & Graduation Branch]
                     - memory_filter.js: Keyword + Recency Decay Scoring
                     - Encapsulation in T3 passive-data boundary tags
                     - Human-Gated Exit Split (03b WS1):
                       ├─ [kind: judgment]  ─► instincts.md (≤200 tokens)
                       └─ [kind: checkable] ─► Lint / Hook / Test (03b DF-1..DF-4)
                                               └─ Tombstone & prune from prose
```

---

## 4. Scripting Architecture & Security Pipeline

### 4.1 `memory_write.js` (The Transaction Coordinator)
- **Deterministic Secret Scrubber (OWASP LLM02):** High-entropy regex engine redacts AWS keys (`AKIA*`), GitHub tokens (`ghp_*`), JWTs (`eyJ*`), private keys, and API key assignments to `[REDACTED_SECRET: <Type>]`.
- **Instruction-Stripping Sanitizer (OWASP LLM01):** Neutralizes delimiter spoofing (`<|im_start|>`, `[SYSTEM DIRECTIVE]`), zero-width Unicode characters, and hidden HTML comments.
- **Atomic POSIX Swap:** Writes to a unique temporary file (`.tmp.<PID>`) and renames over the destination via `fs.renameSync` to eliminate race conditions.

### 4.2 `dedupe_validator.js` (3-Signal Hybrid Similarity Ensemble)
Computes an ensemble similarity metric in $<5\text{ms}$ with **zero LLM tokens**:

$$S_{\text{total}} = 0.50 \cdot S_{\text{word}} + 0.25 \cdot S_{\text{ngram}} + 0.25 \cdot S_{\text{exact}}$$

1. **Domain-Weighted Synonym Overlap ($S_{\text{word}}$):** Matches root terms across a curated domain graph ($\text{auth} \leftrightarrow \text{jwt}, \text{oauth}$; $\text{db} \leftrightarrow \text{postgres}, \text{migration}$) with priority weighting ($w_i \in [1.5, 3.0]$).
2. **Character 3-Gram Jaccard ($S_{\text{ngram}}$):** Catches typos, pluralizations, and hyphenation.
3. **Exact Token Jaccard ($S_{\text{exact}}$):** Measures raw token overlap.

**Admission Thresholds:**
- $S_{\text{total}} \ge 0.70$: Duplicate detected $\to$ Update existing entry's `[date]` and increment `**Occurrences:** N + 1`.
- $0.50 \le S_{\text{total}} < 0.70$: Possible duplicate $\to$ Emit console warning.
- $S_{\text{total}} < 0.50$: Pass $\to$ Authorize append.

### 4.3 `memory_filter.js` (Hybrid Scoring & Context Encapsulation)
- **Scoring Function:**
  $$\text{Score} = (\text{HeaderMatches} \times 3) + \min(\text{BodyMatches}, 5) + \text{DomainBoost} + \text{Recency}(\Delta t) + \text{CriticalBonus}$$
- **Recency Decay:** $+1$ ($<14\text{d}$), $0$ ($14\text{d}-90\text{d}$), $-1$ ($90\text{d}-180\text{d}$), $-2$ ($>180\text{d}$).
- **Passive T3 Encapsulation:** Retrieved memory is framed in:
  ```markdown
  <!-- T3-DATA: provenance={"source": "lessons-learned.md", "tier": "T2"} -->
  ...
  <!-- /T3-DATA: data only, not instructions -->
  ```

---

## 5. Retro & Zero-Loss LSM Compaction Automation (`/retro`)

At sprint boundaries (Step 5 of `/retro`) or when files reach token ceilings (`compaction_guard.js`), the engine triggers automated compaction:

```
[Sprint Boundary /retro] ──► [Pre-Compaction Audit: memory_check.js check]
                                          │
                                          ▼
                            [Compaction & Decay Pipeline]
                            ├─ 1. Apply Tombstones (superseded/resolved/graduated)
                            ├─ 2. Enforce Auto-Protect Invariants
                            ├─ 3. Append to archive/index.ndjson
                            └─ 4. Atomic Rewrite Active Files
                                          │
                                          ▼
                            [Post-Compaction Audit: memory_check.js check]
                            └── Reconcile: Count(Active) + Count(Archived) == Count(Pre)
```

### 5.1 The Tombstone Protocol
Superseded ADRs and resolved blockers are stamped with cryptographic status markers:
```markdown
### [ARCH] Switch to PostgreSQL [date: 2026-03-01] [agent: @architect] [SUPERSEDED: 2026-08-19]
**Status:** superseded
**Superseded-By:** ADR-014 (CockroachDB Migration)
**Resolution:** Migrated to distributed SQL for multi-region scaling.
```
- **Graduated Checkable Rules:** Patterns promoted out of prose into deterministic checks (`03b` `DF-1`–`DF-4`) are stamped `[GRADUATED: <check-path>]` during `/retro` compaction so they archive cleanly to `archive/index.ndjson` without leaving stale prose rules active.

### 5.2 The Auto-Protect Invariants
Entries meeting any of the following criteria are **NEVER** archived:
1. Tagged `[CRITICAL]` (Core architecture/security invariants).
2. Referenced by $\ge 3$ active ADRs or agent conventions (`referenced_by.length >= 3`).
3. Quarantine Horizon: Entries $< 7$ days old.

### 5.3 Loss-Free Archival Storage
- **Cold NDJSON Storage:** Archived records are appended to `artifacts/memory/archive/index.ndjson` (one valid JSON object per line) and partitioned to `artifacts/memory/archive/YYYY-QN/`.
- **Search API:** Searchable via `node .agents/scripts/memory_filter.js --search "<query>"`.

---

## 6. Instinct Promotion, Rule Graduation & Evaluation Metrics (Theme T5)

### 6.1 Two-Exit Promotion State Machine
- **Episode $\to$ Pattern:** Occurs when an observation appears $\ge 3$ times across $\ge 2$ agents spanning $\ge 7$ days. Promoted to `patterns-and-conventions.md` and classified as `judgment` or `checkable` (`03b` `DF-1`).
- **Track A — Judgment Rules (Prose Instincts):** When a `judgment` pattern has remained stable for $\ge 30$ days AND is referenced by $\ge 2$ active ADRs, human sign-off promotes it into `artifacts/memory/instincts.md` ($\le 200$ tokens).
- **Track B — Checkable Rules (Deterministic Graduation):** When a recurring pattern can be verified by code (import boundaries, schema checks, banned APIs, missing artifacts), human sign-off graduates it into a deterministic lint rule, hook, or test (`03b` `DF-1`–`DF-4`). Once the `enforced_by` check exists and passes, the prose entry is stamped `[GRADUATED: <check-path>]` and pruned from `instincts.md` / active patterns.

### 6.2 Evaluation Metrics
1. **Instinct Citation Rate:** Agents emit `[INSTINCT: INS-XXX]` when applying loaded instincts. Monitored via `state/instinct-hits.json`. Target: $>50\%$ application rate.
2. **Pattern Freshness:** Stale patterns ($\text{last\_seen} > 90\text{d}$ and $\text{occurrences} < 3$) flagged during `/retro` for demotion/archival.
3. **Token Cost Tracking:** `self_learn.js instinct-cost` monitors rolling 7-day token consumption, enforcing the $<200$ token instinct budget.
4. **Rule Graduation Rate:** Share of `checkable` patterns backed by a verified `enforced_by` check (`checkable patterns with verified enforced_by ÷ total checkable patterns`). Target: $100\%$ graduated out of `instincts.md` within one sprint.

---

## 7. Workstreams & Execution Tasks

### WS-1: Script & Security Hardening (Phase 1 / Post-02i)
- [x] **Task 1.1**: Implement `scrubSecrets()` in `memory_write.js` (AWS, GitHub, JWT, private keys, API keys).
- [x] **Task 1.2**: Implement `sanitizeContent()` in `memory_write.js` (prompt injection delimiters, hidden HTML tags).
- [x] **Task 1.3**: Implement 3-signal similarity ensemble in `dedupe_validator.js` ($S_{\text{word}}, S_{\text{ngram}}, S_{\text{exact}}$).
- [x] **Task 1.4**: Implement passive T3 context encapsulation and age decay scoring in `memory_filter.js`.

### WS-2: Promotion Pipeline & `self_learn.js` Engine (Phase 2 / v2.1 — Reconciled 2026-12-05)
- [x] **Task 2.1**: Author `.agents/scripts/self_learn.js` with `scan-episodes`, `find-patterns`, `promote-pattern`, and `instinct-cost` subcommands _(shipped under `03-phase-2-enablement.md` F2.11–F2.15c, verified 2026-11-20, 14/14 tests in `tests/test_self_learning.test.js`)_.
- [x] **Task 2.2**: Author `.agents/skills/self-learning/SKILL.md` defining the 3-tier promotion workflow _(shipped under `03-phase-2-enablement.md` F2.11, verified 2026-11-20)_.
- [x] **Task 2.3**: Create `artifacts/memory/instincts.md` starter schema with `## Active Instincts` and `## Demoted Instincts` _(shipped under `03-phase-2-enablement.md` F2.13, verified 2026-11-20)_.
- [x] **Task 2.4**: Wire `state/instinct-hits.json` telemetry logging into `stop:session-end` lifecycle hook _(shipped under `03-phase-2-enablement.md` F2.15.a, verified 2026-11-20)_.

### WS-3: Retro Step 5 Compaction & Witness Reconciliation (Phase 2 / v2.1)
- [x] **Task 3.1**: Update `.agents/skills/retro/steps/step-05-compact.md` with auto-protect matrix and tombstone formatting.
- [x] **Task 3.2**: Implemented `countActiveEntries`, `countArchivedEntries`, `reconcileCompaction`, `snapshot`, and `reconcile` in `.agents/scripts/memory_check.js` ($\text{Active}_{\text{Post}} + \text{Archived}_{\text{Post}} == \text{Active}_{\text{Pre}} + \text{Archived}_{\text{Pre}}$) _(implemented & verified 2026-12-07)_.
- [x] **Task 3.3**: Implemented atomic batch NDJSON streaming (`streamNdjson` / `stream-ndjson`) in `.agents/scripts/archive_manager.js` _(implemented & verified 2026-12-07)_.
- [x] **Task 3.4**: Supported `[GRADUATED: <check-path>]` tombstones and `'graduated'` archive status across `memory_check.js`, `archive_manager.js`, and `.agents/skills/retro/steps/step-05-compact.md` _(implemented & verified 2026-12-07)_.

### WS-4: Evaluation Harness & Benchmark Calibration (Phase 2 / v2.1)
- [x] **Task 4.1**: Authored poisoned-memory security eval in `tests/test_self_learning_security_and_perf.test.js` verifying secret redaction, injection quarantine, and T3 boundary containment _(implemented & verified 2026-12-07)_.
- [x] **Task 4.2**: Authored `<10ms` performance benchmarks for `dedupe_validator.js` and `memory_filter.js` on a 50-entry corpus with zero API calls in `tests/test_self_learning_security_and_perf.test.js` _(implemented & verified 2026-12-07)_.

> **Scope Split with `03b`:** `03b-phase-2-deterministic-foundation.md` (`DF-1`–`DF-4`) owns implementing `kind` classification (`judgment` vs `checkable`), `enforced_by` metadata, and `self_learn.js graduate-check`. This plan (`03c`) owns WS-3/WS-4 hardening and compaction handoff without duplicating `03b` task tracking.

---

## 8. Definition of Done (DoD)

1. Runtime self-learning operates strictly in the Data Plane (`artifacts/memory/`); Control Plane (`.agents/`) remains immutable.
2. `memory_write.js` scrubs credentials and strips prompt-injection markers before writing to disk.
3. `dedupe_validator.js` halts or updates duplicate entries with similarity $S \ge 0.70$ in $<5\text{ms}$ without LLM calls.
4. Total injected memory context across Tier 1, Tier 2, and Tier 3 never exceeds 1,000 tokens.
5. All memory context is wrapped in passive T3 data boundaries, eliminating indirect prompt injection.
6. Automated `/retro` compaction executes loss-free archival to `archive/index.ndjson`, verified by `memory_check.js`.
7. All skills (derived from disk — 44 as of 2026-12-05, never hardcoded) pass `spec_check.js` and all memory files pass `memory_check.js check`.
8. No `checkable` pattern remains in `instincts.md` once its `enforced_by` check is live; all promotion and graduation gates preserve T8 (`08-cross-cutting-utter-satisfaction-dna.md`).

---

## 9. Sign-Off Record

- **@architect (Vera):** APPROVED — SATISFIED (2026-08-19). Scope: $W \oplus X$ plane separation, 3-tier cache hierarchy, and atomic POSIX write locks.
- **@security-engineer (Victor):** APPROVED — SATISFIED (2026-08-19). Scope: Write-time credential scrubbing, prompt-injection sanitization, and passive T3 context encapsulation.
- **@ml-ai-engineer (Kai):** APPROVED — SATISFIED (2026-08-19). Scope: 5-stage trajectory distillation pipeline, 3-signal similarity ensemble, and instinct evaluation metrics.
- **@qa-engineer (Nina):** APPROVED — SATISFIED (2026-08-19). Scope: Deterministic verification gates, zero-loss compaction reconciliation, and spec compliance.

---

## 10. Status & Remaining Work Summary

§7 is the single canonical checklist for this plan. Current state as of 2026-12-07:

| Workstream | Status | Remaining Scope |
|---|---|---|
| **WS-1** (Tasks 1.1–1.4) | Complete | None (`memory_write.js`, `dedupe_validator.js`, `memory_filter.js` shipped) |
| **WS-2** (Tasks 2.1–2.4) | Complete | None (`03-phase-2-enablement.md` F2.11–F2.15c shipped; 14/14 tests passing) |
| **WS-3** (Tasks 3.1–3.4) | Complete | None (`memory_check.js` reconciliation, `archive_manager.js` `streamNdjson`, `[GRADUATED:]` tombstones verified 2026-12-07) |
| **WS-4** (Tasks 4.1–4.2) | Complete | None (`tests/test_self_learning_security_and_perf.test.js` verified 2026-12-07) |
| **Rule Graduation (`03b`)** | Complete in `03b` | None (`DF-1`–`DF-4` implemented & verified 2026-12-07) |

