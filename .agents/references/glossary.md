# Vespyr Glossary — Locked Terminology

**Rule:** One definition per term. No synonyms. No aliases. If you mean "user story," write "user story" — not "ticket," "issue," "feature," "spec," "story," or "requirement."

## Pipeline terms
- **Phase** — A numbered stage in the development pipeline (Phase -1 through Phase 9). See `phase-table.md`.
- **Step** — A sub-stage within a skill. Loaded sequentially in step-file architecture.
- **Skill** — A multi-step workflow defined in `.agents/skills/<name>/SKILL.md`.
- **Sub-agent** — A single-purpose persona (e.g., @memory-controller) invoked for a narrow task.

## Agent terms
- **Reasoning agent** — A persona that thinks and decides. Frontmatter is the authority on permissions: some agents are denied `edit` and must delegate writes, while `@developer`, `@tech-lead`, `@qa-engineer` keep full I/O as the recommended pattern. `bash` access is broadly allowed — never claim a denial without grepping frontmatter first. See `skills.md` §Subagent Permissions.
- **Memory sub-agent** — A specialized sub-agent (@memory-controller) that handles state persistence, memory reads/writes, progressive context loading, and archival.
- **Channeled mentor** — A real-world expert whose principles inform the agent's persona. See agent frontmatter.
- **Persona** — The full character definition of an agent, including role, principles, voice, and decision tree.

## Artifact terms
- **PRD** — Product Requirements Document. The output of `/design` after PRD sign-off.
- **ADR** — Architecture Decision Record. The output of `@architect` for any non-trivial decision.
- **User story** — A small, testable feature description with ACs. Output of `@product-manager` during `/design`.
- **Acceptance criterion (AC)** — A testable condition that defines "done" for a user story.
- **Change request (CR)** — A formal request to revise an upstream artifact. Filed in `artifacts/output/05-planning/change-requests.md`.
- **Decision log** — A running record of resolved decisions, written to `artifacts/memory/active-decisions.md`.

## Verdict terms
- **Decision Gate** — Single-axis verdict for commitment calls (validated concepts, shaped briefs, proposals, releases). Answers *what happens next*. Tokens: `[PROCEED]` / `[HOLD]` / `[REFRAME]` / `[STOP]`. Never applied to exploration sessions (`/brainstorming`, `/unpack-problem`) or claims about existing state.
- **Review Gate** — Verdict on a claim about existing state (implementation report, record, checkbox, sign-off). Answers *does the evidence reproduce the claim*. Tokens: `[CONFIRMED]` / `[PARTIAL]` / `[FALSIFIED]`. Never applied to an idea.
- **Honesty Check (Exploration)** — Lightweight check used by `/brainstorming` and `/unpack-problem` in place of a formal Decision Gate: at least one concrete risk, trade-off, or unknown (or an explicit statement of what was checked and not found), plus a plain shortlist and suggested next step.
- **`[PROCEED]`** — Ready to advance to the next stage, with named evidence. Plain wording always names that stage's actual step (*"Move to research"*, *"Ready to build"*, *"Ready to ship"* — never a blanket "Build this").
- **`[HOLD]`** — Blocked on one specific, checkable condition (owner, test/number, and event or date). Replaces missing-evidence pivots, deferred timing, and legacy conditional release labels. Plain: *"Hold until \<condition\>."*
- **`[REFRAME]`** — The problem is real, the proposed approach is wrong. Plain: *"Keep the problem, change the approach."* Never used merely because evidence is missing (use `[HOLD]`).
- **`[STOP]`** — Drop this path. Plain: *"Drop this — \<empirical proof\>."* No compromise blueprint or slimmed variant.
- **Verdict line** — Plain stage-scoped sentence and rationale followed by `VERDICT: [PROCEED | HOLD | REFRAME | STOP]` (Decision Gate) or `VERDICT: [CONFIRMED | PARTIAL | FALSIFIED]` (Review Gate) in the saved document; never shown in chat.
- **Stop Autopsy** — The empirical proof recorded when a premise is ruled `[STOP]`. No compromise blueprint or slimmed variant may accompany it. A `Surviving follow-ups` list (owned open questions and blockers, no gate tokens) may accompany it.
- **One object, one verdict** — A verdict line rules on exactly one proposal as stated. Never emit competing tokens side-by-side on the same object. Fold conditions into `[HOLD]` with a checkable unblock condition.
- **Satisfaction states (owner: `utter-satisfaction.md`)** — Per-agent handoff states, not idea verdicts. `SATISFIED` (plain: "my area is good, evidence filed"), `CHANGES REQUESTED` (plain: "fix this gap, then I re-check"), `BLOCKED` (plain: "I cannot sign off — named reason stops the handoff"), `NOT ACTIVATED` (plain: "out of my scope, reason filed — not approval"). Only these four stop or clear a handoff.
- **Bare forms (`PROCEED` / `HOLD` / `REFRAME` / `STOP` in prose and tables)** — Shorthand for the gate family. Bracketed form is required on `VERDICT:` lines and release sign-offs.
- **Progress words are not verdicts** — `complete`, `done`, `approved`, `verified`, `executed` describe work progress. Only gate tokens (`[PROCEED]`/`[HOLD]`/`[REFRAME]`/`[STOP]`, `[CONFIRMED]`/`[PARTIAL]`/`[FALSIFIED]`, `SATISFIED`/`BLOCKED`) decide handoffs and releases.
- **Lowercase `blocking` vs uppercase `BLOCKED`** — Lowercase "blocking issue/concern" is a descriptive adjective. Only the recorded `BLOCKED` state stops a handoff.
- **Verdict voice (DNA 7 §5)** — Plain human words on a blunt spine: the token once, no emoji, no ceremony, no form-speak. Name the concrete cost (whose time, how much rework), ask the smallest unblocking question, stance in first person. Demystify inline per DNA 7 §3.
- **When NOT to emit a verdict** — Exploration sessions, clarifying questions, status updates, `Open before SATISFIED` lists, and satisfaction-state rows never take gate tokens. No gate object, no token.

## Process terms
- **Operating mode** — `autonomous`, `semi-autonomous` (default), or `manual`. Controls pause points.
- **Open before SATISFIED** — The cross-agent list of items preventing the UTTERLY SATISFIED gate (missing promotion, evidence, or re-review). Distinct from per-agent `BLOCKED` state (one agent's verdict). Banned phrasing (any capitalization): never write "blocking SATISFIED" / "blocking satisfied" — write per-agent `BLOCKED: <reason>` or cross-agent `Open before SATISFIED: <list>`. Rule-definition lines quoting the banned form are exempt.
- **Owner-gated** — A `BLOCKED` item resolvable only by human action (permission lock, fork with no technical winner, human-gated baseline). Filed with an owner card per `utter-satisfaction.md`; max 6 items per card.
- **Halt condition** — An explicit condition under which a skill stops and surfaces the issue.
- **Escalation ladder** — The named-decision-authority chain for resolving agent disputes.
- **Memory write-back** — The contract by which an agent commits patterns to shared memory.
- **Preflight check** — A check that runs before high-risk tasks to verify required context is loaded.
- **Citation Protocol** — The contract by which reasoning agents cite real sources inline with footnotes. See `references/citation-format.md`. Execution spec for DNA 5.
- **Footnote** — A markdown footnote (`[^N]:`) at the end of an artifact, providing source details for an inline citation `[N]`. The only permitted citation format.
- **Citation** — An inline `[N]` marker linking to a footnote. Required for every factual claim from a real source.
- **DNA 5: No Source, No Fact** — The Vespyr Core DNA that makes verifiable facts mandatory: every factual claim from a real source MUST carry an inline citation + footnote so a human can verify it. See `references/vespyr-dna.md#dna-5`.
- **Explainer mode** — The DNA 10 rule for documents a non-expert reads (research, analyses, teaching, onboarding): connected sentences, every term defined where it first appears, tables for comparison only. Never confused with DNA 7 brevity, which governs requirement statements. Passing state requires the `--explainer` linter run and the cold-reader three-list check. See `references/vespyr-dna.md` (DNA 10).
- **Cold reader** — A sub-agent with no project context that reads only the document and returns three lists (undefined terms, claims with no nearby reason, unusable explanatory table cells). Its ignorance is the measurement. Prompt: `references/explainer-cold-reader-prompt.md`.
