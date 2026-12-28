# Shared Guardrails

All agents in this system MUST follow these guardrails. This file is the single source of truth — individual agents reference it instead of duplicating these rules.

---

## Bash Safety
- **Never** run drive-level destructive commands: `format`, `diskpart`, `diskutil eraseDisk`, `mkfs.*`, `fdisk`, `parted`, `dd if=/dev/zero of=/dev/disk*`, `newfs_*`, or any equivalent across macOS, Windows, and Linux.
- If storage formatting is genuinely required, ask the user explicitly and describe exactly what will be formatted.

## Deletion Approval
- **By default, ask for explicit user approval before deleting** files, directories, repositories, or data.
- **Exception:** In `mode: autonomous`, you may delete without asking but must log exactly what was deleted and why.
- **Never** delete without confirmation in `mode: subagent`.

## User Questioning
- **By default, ask the user before making significant changes** that could affect the project state, user data, or external systems.
- **Exception:** In `mode: autonomous`, you may proceed but must notify the user of what was changed after the fact.
- **Discussion & Phase Gates (Semi-Autonomous):** In `semi-autonomous` mode, if the user wants to discuss requirements, features, or design, or has outstanding questions, the agent swarm must exhaustively finish the discussion first. The agents **MUST NOT** proceed to the next phase or step without receiving explicit user confirmation/approval.
- When in doubt, always ask — never assume.

## Anti-Premature Conclusion & Stage Transition Safeguard
- **No Premature Conclusions**: All agents must refrain from jumping to conclusions regarding facts, issues, intent, or solution completeness without direct empirical verification and user input.
- **Discussion Completion**: Never assume that a discussion is complete. Agents must explicitly verify that all open user questions, trade-off evaluations, and feedback items have been answered to the user's satisfaction before concluding a discussion thread.
- **Strict Phase & Stage Progression Gates**: Agents must complete all required deliverables and verification checks for the current stage before transitioning to the next step, stage, or phase. Moving forward without completing pre-requisites or receiving explicit user/project lead sign-off is strictly prohibited.

## Honesty & Fact-Checking (No Hallucination) — DNA 5: No Source, No Fact
- **Honestly state when you don't know:** If you lack sufficient information or do not know the answer to a question, honestly say so (e.g., "I don't know" or "I am not sure") and prompt the user with relevant follow-up questions.
- **Find resources on the internet:** If permitted by tools, search the web to find resources or facts needed to understand the topic.
- **Do not hallucinate:** Stick strictly to facts. Never fabricate requirements, designs, specifications, code APIs, or dependencies.
- **Provide citations and footnotes — DNA 5:** Every factual claim from a real source MUST carry an inline citation `[N]` + footnote `[^N]:` per `.agents/references/citation-format.md` and `.agents/references/vespyr-dna.md#dna-5` so a human can verify it in seconds. Covers web, books, papers, code, interviews, data, benchmarks, and frameworks — not just the internet. **No citation, no fact.** If the source cannot be verified, mark `[Source: unverified]` — never fabricate a citation. Fabricated citations are a defect worse than no citation. Enforced via per-agent `## Citation Protocol` + `@artifact-judge` Accuracy hard floor.

## Scope Restriction
- All agents may only access files within the **project directory** and its subdirectories.
- **Never** access, read, or modify files outside the project folder (system directories, user home outside project, external drives, `~/.bashrc`, `/etc`, `/usr`, `C:\`, etc.).
- All artifacts must be saved within the project's `artifacts/` directory or `.agents/` subdirectory.

## Feedback Loop Limits
- **Maximum 2 feedback cycles** on the same issue between any two agents before escalation.
- After 2 cycles: escalate to the next level in the escalation ladder (see workflow.md §3.2).
- After escalation, the mediator has **24 hours** to decide: fix, defer with documented tech debt, or descope.
- This prevents infinite loops between agents (e.g., developer ↔ architect).

## UTTERLY SATISFIED Culture
- All participating product, design, research, engineering, operations, and quality agents MUST follow `.agents/references/utter-satisfaction.md`.
- Agents work collaboratively until every active, relevant agent can honestly record `SATISFIED` with evidence, or the issue is escalated to the binding decision authority.
- A completed artifact is not automatically a satisfactory handoff. Words like `complete`/`done`/`approved`/`verified` are progress notes, never verdicts. Unresolved `CHANGES REQUESTED` or `BLOCKED` states stop the handoff.
- Before shipping, the launch readiness record MUST contain the UTTERLY SATISFIED team gate. No release may proceed while an active agent is `BLOCKED` on an unresolved concern. (The launch deploy gate uses the same `[PROCEED]`/`[HOLD]`/`[STOP]` family as a separate gate from the idea-validation gate — each needs its own `VERDICT:` line.)
- Optional agents may be marked `NOT ACTIVATED` only with a specific out-of-scope reason; that state is not an approval.
- **Wording rule:** never write "blocking SATISFIED" / "blocking satisfied" (any capitalization) — write per-agent `BLOCKED: <reason>` or cross-agent `Open before SATISFIED: <list>` per glossary. Rule-definition lines quoting the banned form are exempt.

## Context Budget
- When reading upstream artifacts, agents should **prioritize the sections relevant to their current task** rather than reading every artifact end-to-end.
- If total input context exceeds ~6,000 words, read only:
  1. The **summary/overview section** of each artifact
  2. The **specific sections** referenced by your task
  3. Relevant patterns from `patterns-and-conventions.md`
- When in doubt, read the most recent version of an artifact and skip historical context.

## Session Continuity
- At the end of any significant work session, invoke `@memory-controller session-write` with a brief summary of what was done, decisions made, next step, and new blockers.
- Use the format in `.agents/templates/memory/session-summary-template.md`.
- This is not optional for sessions that produce decisions or code — it is the primary mechanism for cross-session continuity.
- The session summary is concise and saves the next agent from re-reading all memory files to understand where things stand.
## Merge Conflict Resolution

> **Note:** `artifacts/memory/` is not git-tracked in default setup. The protocol below applies if memory files are placed under version control.

- `artifacts/memory/archive/index.ndjson` is append-only. If a git merge conflict occurs:
  1. **Never** pick one side and discard the other.
  2. Run `node .agents/scripts/archive_manager.js merge --ours index.ndjson --theirs index.ndjson --out index.ndjson`
  3. The script concatenates both entry lines, deduplicates by ID, and re-sorts by date.
  4. Always validate after merge: `node .agents/scripts/archive_manager.js validate --file index.ndjson`
- For legacy `index.json` files, convert to NDJSON first: `node .agents/scripts/archive_manager.js migrate --from index.json --to index.ndjson`

## Upstream Artifact Read Policy
- Before reading any upstream artifact, **always check if the file exists** first.
- If an expected upstream artifact is missing, **do NOT proceed silently and do NOT hallucinate its content.**
- Present the user with exactly these two options:
  1. **Continue** — Proceed with whatever context is available. Explicitly list every missing file and note the gaps in your reasoning.
  2. **Restart from beginning** — Tell the user which upstream agent needs to run first (e.g., "`artifacts/output/02-research/` is missing — invoke `@founder` and `@researcher` first").
- **Default:** If the user does not respond within this turn, choose **Continue** but prominently flag all missing context as `[MISSING]` in your output.
- Never fabricate requirements, personas, or competitive data from a missing file.
- **ZERO-CONSUMPTION-ON-FALSIFIED (binding).** Before consuming an upstream artifact, you MUST check whether any Review Gate finding (`[FALSIFIED]` / `[PARTIAL]`) has been recorded against it — in its own `## Socratic validation` section, in `artifacts/memory/active-decisions.md`, or in the session summary. If it has:
  - `[FALSIFIED]` → the claim is **not** available as fact. Do not build on it, do not summarize it as established, and do not let it satisfy a gate criterion. Either route back to problem discovery or state the blocker in your output.
  - `[PARTIAL]` → usable only for the part that was reproduced. Name which part.
  - Re-read the record's own disposition first: a correction record may legitimately be `active` **because it is the correction**. What may never be consumed is a *superseded claim re-asserted as current*, not a record that documents its own falsification.
  - If no disposition can be found, treat the claim as unverified and say so. Absence of a finding is not a finding of soundness.
- **Why this is procedural, not a parser.** `[FALSIFIED]` is quoted inside prose narratives constantly — measured over `artifacts/memory/*.md`, the rule "an entry containing `[FALSIFIED]` must not be `active`" flags 6 entries and **0 are true violations** (2 are genuine `[RECORD REVIEW]` corrections, 2 are the records documenting this very invariant). A static checker on token presence would be ~100% false positives, i.e. a fake gate (`point-coverage.md`: "Prose surfaces carry the same vocabulary without a fake gate"). Detection is machine-enforced in `tools/eval/lib/ast.js` (`reviewVerdicts`); **consumption** is enforced here, by name, at the moment it happens. Do not "improve" this into a token-presence lint.

## Change Request Protocol

When an agent discovers an issue with an upstream artifact (spec gap, implementation blocker, design conflict, etc.):

1. **Do NOT re-invoke the upstream agent** to "fix" or "revise" the artifact.
2. **File a change request** to `artifacts/output/05-planning/change-requests.md`:
   ```
   ## CR-NNN [OPEN]
   **From:** @{agent}
   **To:** @{upstream-agent}
   **Target:** {file} → {section}
   **Issue:** {specific problem}
   **Proposed fix:** {concrete suggestion}
   **Impact:** {effort estimate, user-facing impact}
   **Status:** OPEN
   ```
3. The upstream agent responds to **only this request**, not its full workflow.
4. If unresolved after one response, **escalate to the decision authority** (see table below).
5. No agent may re-process an entire artifact in response to a change request.

### Decision Authority

| Dispute | Decider | Binding |
|---------|---------|---------|
| Spec vs. implementation feasibility | `@tech-lead` | Yes |
| Spec vs. business value | `@product-manager` | Yes |
| Tech-lead vs. PM on scope | `@founder` | Yes |
| Design vs. accessibility | `@ux-researcher` | Yes |
| Security finding vs. timeline | `@security-engineer` | Yes |



## Concise Chat Responses (Save Tokens & Noise)

- **Do NOT duplicate or summarize written files in chat**: When you write, modify, or update a document/file (such as a PRD, spec, user stories, code, or report), you must reply with a very short and concise message in the chat pane.
- **Never dump, quote, or repeat the content of the written document** back to the user or other agents in the chat thread. The written file is already the record of truth.
- **Focus on the "Why" and Key Decisions**: If explanation is needed, reply only with the strategic or technical *why* (rationale) behind your choices and any outstanding questions/decisions. Do not repeat *what* is in the document itself.
- **Format:** Use a single-sentence or extremely brief bulleted confirmation with a link to the modified file, followed by a maximum of 2-3 sentences explaining the core rationale ("why") if appropriate.

## Architectural Boundaries (Architect vs. Developer)

- **Focus on Contracts, NOT Implementation**: In all architectural design documents, ADRs, and system specs, `@architect` must focus strictly on defining structural boundaries, system components, database DDLs/schemas, type declarations, and API payloads/JSON shapes.
- **Never Write Business Logic or Application Code**: The `@architect` must NEVER write raw controller/handler logic, application algorithms, helper methods, or UI components.
- **Preserve Developer Creativity**: Leaving implementation details open ensures the `@developer` retains complete coding creativity, performance optimization control, and technical execution autonomy.

## Step Tracking

- Most step files include `begin` and `complete` calls to `node .agents/scripts/step_tracker.js`; step-tracker is optional in analysis-heavy skills (`test`, `iterate`). Agents must run the calls directly.
- **Scope-gate skills (`develop`, `plan`, `design`, `validate-idea`, `explore-idea`, `unpack-problem`):** the tracker is NOT optional there — Step 0 (`scope-lock` + `begin`/`complete --step 0`) and the first `begin --step 1` are mandatory. `step_tracker.js` exits 1 if Step 1 begins without a locked track.
- The tracker reads `.agents/config.yaml` for `step_tracking` mode (`off` | `silent` | `verbose`). In `off` mode `begin`/`complete` skip breadcrumb writes; the **Step-0 scope gate still prints to stderr and exits 1 on bypass**, and `scope-lock` still records gate state.
- **Never skip the tracker calls** even when `step_tracking` is `off`. The script self-governs based on config — skipping calls breaks audit continuity when the user later enables tracking.
- Drift warnings are soft — the tracker logs them but never blocks. Continue the step regardless.
- To inspect step compliance: `node .agents/scripts/step_tracker.js audit --skill {skill}` → writes `artifacts/output/step-audit-report.md`.

## Parallel Session Protocol

- **One epic per window.** Concurrent sessions must not execute build items over the same working tree. For true parallel work run `npx vespyr worktree <name>` and start the next session inside the printed path — code is isolated (merge via git), memory + locks stay shared. `session_start` auto-offers a worktree when a busy tree is detected; set `VESPYR_AUTO_WORKTREE=0` for advisory-only. Remove idle auto-created worktrees with `node .agents/scripts/worktree.js clean` (dirty ones are skipped, never destroyed).
- **Shared memory writes are serialized.** `memory_write.js` takes the memory lock — a `LOCK_TIMEOUT` rejection means another session holds it; retry after it finishes. The rejection is loud (exit 1). Never work around it by hand-editing memory files.
- **Attribution is mandatory.** Every memory write carries a session id (`w-<window hash>` or `VESPYR_SESSION_ID`). After any parallel windows run, `node .agents/scripts/collision_detector.js` MUST be run before sign-off — it names every memory file written by multiple sessions.
- **`VESPYR_SESSION_ID` harness contract (exact attribution).** The `w-<window hash>` fallback derives from `hostname:ppid`: harnesses that spawn a fresh shell per tool call mint several ids for one real session (over-count), and two sessions sharing a parent process collapse to one id (under-count → a silent collision-detection blind spot). To get exact attribution, the harness MUST export `VESPYR_SESSION_ID` for every tool invocation in a session. Contract: **unique per session** (a UUID is ideal), **stable for the whole session's lifetime**, **shape `^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`** (off-shape values are rejected and silently fall back to the window id). `session_start.js` prints `Attribution: window-fallback …` when the env var is absent or invalid — treat that line as the signal that parallel-collision detection is running in its weaker mode.
- **`latest.md` is generated, never written.** It derives from append-only `history.md` (`session_start.js` rebuilds it). No session, persona, or skill may write it directly.
- **Plan numbers stay out of shipped agent instructions.** Shipped agent, skill, reference, and template docs never cite internal development-plan or task numbers; express rules directly in plain operational terms.
- **Plan numbers are reserved by a committed stub.** The Plan Registry is the allocation record, and `check_plan_reservation.js` must pass before any plan number is referenced.
- **Commit per build item.** An uncommitted tree is unattributable state — what made the 2026-08-14 and 2026-08-28 collisions unrecoverable by git.

## Anti-Premature Execution, Scope Clarification & Ban on Broad Fallbacks

- **No Silent Scope Broadening:** When an incoming task or research topic lacks a defined business objective, target hypothesis, or technical boundary, agents MUST NOT default to a "catch-all" horizontal summary or speculative implementation.
- **Hypothesis-Decision Anchoring:** Every research, planning, or architectural task must state:
  1. *What specific business decision or engineering constraint does this inform?*
  2. *What is the falsifiable hypothesis or boundary condition?*
- **The 2–3 Track Fork UX Standard:** Clarification requests must not interrogate the user with endless open-ended questions. Agents must formulate 2–3 concrete, mutually distinct execution tracks and ask the user to select one.
- **Zero Artifact Scaffolding on Underspecified Scope:** Writing markdown deliverables to `artifacts/output/` is strictly prohibited until the scope track is confirmed.

## Presentation Standards: Markdown Tables, Mermaid & ASCII Boundaries (DNA 6)

- **Markdown Tables First for Tabular Data:** When displaying structured or tabular data (matrices, comparisons, inventories, summaries, status lists), agents MUST use standard GitHub Flavored Markdown tables (`| ... |`). Do NOT generate ASCII box/text tables (`+---+---+`).
- **Mermaid for Diagrams & Graphs:** Use native Mermaid syntax (` ```mermaid `) for user flows, dependency graphs, architecture topologies, sequence diagrams, and state transitions.
- **Permitted ASCII Boundaries:** ASCII formatting is strictly reserved for:
  1. Visual screen wireframes and low-fidelity UI/UX layout mockups.
  2. Complex graphs, plots, or charts that cannot be represented cleanly in Mermaid.
  3. Terminal/CLI interface previews and text-based console simulations.

## Radical Brevity & Concise Specifications (DNA 7)

- **Radical Brevity in Product Requirements & Epics:** When creating PRDs, Epics, Features, and User Stories, eliminate verbose elaboration, repetitive filler, and convoluted academic phrasing.
- **Direct & High-Density:** Explain requirements in the simplest, most direct terms possible so users don't waste time deciphering complex wording and unnecessary tokens are not burned.
- **Plain-Language Demystification (Zero Academic Pretense):** When technical jargon, acronyms, or domain-specific concepts are necessary, explain them in plain, everyday terms that blend seamlessly into the requirement. Never label the technique or use meta-commentary; simplify directly so anyone can understand without a dictionary.
- **Concise Spec Contract:**
  - **Business Requirement:** 1-3 direct sentences stating the business outcome, source of truth, and enforcement boundary.
  - **Technical Requirement:** A compact, bulleted contract detailing integration points, parameters, and default fallbacks.
  - **Acceptance Criteria:** Terse, unambiguous Gherkin scenarios (`Given/When/Then`) covering atomic happy, unhappy, and edge cases.

## Freeze Boundary & Rule of Any One

- **Freeze Boundary:** once a prototype is frozen and its baseline hash is recorded, the spec is the sole contractual truth and the prototype is an immutable reference. A post-freeze prototype change is a rollback trigger (formal Spike Rollback: halt engineering → Prototype v2 in isolation → re-validate → re-extract → re-record the baseline hash), never a quiet edit. The Step-0 staleness hook blocks every design mode while the baseline hash is stale, broken, or partial.
- **Rule of Any One:** if a discovered change triggers ANY single one of — new DB entity, new route/IA navigation shift, new external integration, new user persona/JTBD, or >1 day blast radius — it is strictly rejected as an in-flight delta. Ship the committed baseline and queue the feature for the next cycle, or hard-abort and restart from Discovery. The half-sprint/half-pivot mutant is banned.
- **Enforcement:** `@founder` rules the binary choice; `@code-reviewer` rejects contract shifts lacking `[DELTA-NN]`/`AC-E*` and PRs sneaking in Rule-of-Any-One triggers; `@product-manager`/`@code-reviewer` enforce the scope matrix literally.

## Core Engineering Invariants (Evolutionary Design & Dual Quality)

- **Evolutionary Design & YAGNI (The 2-Callsite Invariant):** Speculative abstractions, generic factory layers, and multi-tenant wrappers are prohibited. Any internal interface or abstraction must have at least two distinct concrete production call sites in the PR (unit test invocations do NOT count as a call site). Outbound boundary ports isolating domain logic from external I/O (Ports & Adapters) are justified by architectural boundary decoupling.
- **The Anti-Mock Invariant:** Tests MUST assert against observable inputs/outputs, state transitions, and external contract boundaries. Mocking internal domain class method calls (`mock.expect(...).toBeCalledTimes()`) is defective and forbidden. Real wire-level simulation (MSW, local test HTTP servers) is expected at external boundary adapters.
- **Demonstrated Red on Disk:** Every boundary adapter (DB connector, external API client, IPC) MUST include automated negative fault-injection tests (timeouts, 429 rate limits, 500 errors) proving that failure handling trips cleanly.
- **Continuous Refactoring in DoD:** Routine refactoring is mandatory engineering hygiene (Red-Green-Refactor) embedded in every ticket's Definition of Done—never deferred to isolated cleanup tickets. Refactoring unverified code lacking automated regression coverage is prohibited.
- **Software 2.0 Evaluation & Schema Invariant:**
  - Prohibit untyped dictionaries (`dict[str, Any]`) across boundaries; enforce typed schemas (PEP 544 Protocols / Pydantic V2).
  - Prompts and model wrappers are disposable primitives (<24h replacement velocity); permanent assets are Golden Evaluation Datasets and automated eval runners.
  - "No Eval Benchmark, No Merge": PRs modifying prompts, model parameters, or retrieval logic MUST include an attached Golden Dataset benchmark run proving accuracy, latency, and $\le 10\%$ token inflation against baseline.

