# Changelog

All notable changes to the Vespyr project will be documented in this file.

---

## [Unreleased]

## [2.1.1] - 2026-12-29

### Persona `## Toolbox (Skills)` wiring (2026-12-30)
- **Added 1-line skill pointers across 17 persona files (`.agents/agents/*.md`):** Wired all 13 S01–S14 new/extended skills (`0/13` → `13/13`) and missing primary existing skills (`19/62` → `49/62` total skills linked) with no copied workflows and no `capabilities:` frontmatter edits. Remaining 13 unlinked skills are cross-cutting, authoring, or separate-lane engine skills. Re-pinned `.agents/manifest.json` (`583` files).

### Lean redesign of `/in-your-own-words` (`v1.4`) and `/grill-me` (`v7.1`) (2026-12-29)
- **`/in-your-own-words` (`v1.4`, `75` → `25` lines):** Dropped the rigid 4-field form (`Goal / Constraints / Out of scope / Done means`), 4-step workflow, duplicated trigger, canned closing question, and contradictory boundary line. Reframed around natural prose that avoids parroting while keeping exact names, paths, numbers, and constraints verbatim, mentioning adjacent non-goals and unverified assumptions only when present. Now acts as a **hard-stop checkpoint** at the start of the turn — asks for confirmation and permission before any edit, fix, or command (never proceeds in the same turn) — plus keeps the Track Fork boundary and regression fixture `fixtures/no-rigid-form/`.
- **`/grill-me` (`133` → `45` lines):** Replaced the bloated table/essay format and self-contradicting single-question ban with stateless design-tree **frontier rounds** (`**Q1 — Title:**` / `Rec: ... — *Cost:* ...`, capped at 6–8 questions per round before splitting scope, look up facts yourself, stop when frontier is empty). Added Vespyr improvements beyond upstream: mandatory trade-off cost on every recommendation, one push-back line on bare `"yes"` answers for high-stakes choices, a 1-line check for what breaks / can't be undone / counts as done, no emoji chrome, closing contradiction scan, and ungrillable stop/prototype escape. Updated `tests/skills/grill-me.test.js` (`<= 60` lines) and added `fixtures/frontier-round/`.
- **Synced generated surfaces:** Updated `.agents/commands/{in-your-own-words,grill-me}.md`, `skills-catalog.json`, `.agents/manifest.json` (`583` files), and catalog descriptions across `README*`, `QUICK-REFERENCE.md`, `Guide/**`, `.agents/skills.md`, and `.agents/workflow.md`.

## [2.1.0] - 2026-12-28

### Phase 4 capability skills: `procedural-pixel-landscape`, `video-production`, `game-prototype` (2026-12-28)
- **Added `/procedural-pixel-landscape` (S09):** New `.agents/skills/procedural-pixel-landscape/` with JSON-spec-only authoring, `references/scene-spec-template.json` (`sakura-shrine` 32×32 MVP), `scripts/render_check.js` (SHA-256 hash determinism, blocking-tile occupancy, overlay invariance), `fixtures/sakura-seed/`, and command stub.
- **Added `/video-production` (S12):** New `.agents/skills/video-production/` with script→storyboard→render workflow, asset licensing rules, `scripts/video_check.js` (fails closed exit `2` if `--video` is passed without `ffprobe`), `fixtures/explainer-10s/`, and command stub. No external candidate repos adopted.
- **Added `/game-prototype` (S13 — pattern only):** New `.agents/skills/game-prototype/` with reference decomposition, crew-as-skills pattern, core-loop-first workflow, `scripts/level_seed_check.js` (seeded determinism + refuses unverified dependencies), `fixtures/one-mechanic-seeded/`, and command stub. No external game-studio repos adopted.
- **Catalog at 62 skills:** Regenerated `skills-catalog.json`, synced `opencode.json` and its template, added `tests/test_phase4_capabilities.test.js`, and updated catalog docs across `README*`, `QUICK-REFERENCE.md`, `Guide/**`, `.agents/skills.md`, and `.agents/workflow.md`.

### Phase 4 capability skill: `shared-context` (2026-12-28)
- **Added `/shared-context` (S14):** New `.agents/skills/shared-context/` enforcing read-only tracker fetches first, dated links, `stale` flagging, treating tracker text strictly as data, and approval-per-write proposals, plus `fixtures/stale-and-current-tracker/`, command stub, and `tests/test_shared_context.test.js`.
- **Catalog at 59 skills:** Regenerated `skills-catalog.json`, synced `opencode.json` and its template, and updated catalog docs across `README*`, `QUICK-REFERENCE.md`, `Guide/**`, `.agents/skills.md`, and `.agents/workflow.md`.

### Phase 3 daily-use skills: `design-polish`, `performance-audit`, `extract-and-verify-claims`, plus S10/S11 merges (2026-12-28)
- **Added `/design-polish` (S05):** New `.agents/skills/design-polish/` with 27-item optical/unslop checklist, effects cap (≤ 2 of 5), deterministic `scripts/design_checks.js`, `references/component-libraries.md` (marked `unverified cache`), `fixtures/seeded-defects/`, and command stub.
- **Merged browser verification (S10) into `/verification-harness`:** Added browser verification mode, Playwright `scripts/browser_check_template.js` (exits `2` if Playwright is missing), and `fixtures/broken-button/`.
- **Added `/performance-audit` (S06):** New `.agents/skills/performance-audit/` with baseline-first workflow, real-vs-perceived speed split, `scripts/record_timing.js`, `fixtures/seeded-n-plus-one/`, and command stub.
- **Added `/extract-and-verify-claims` (S07):** New `.agents/skills/extract-and-verify-claims/` with verbatim extraction, primary-source verdict table, gated-content flagging, rebuilt shortlist rule, `fixtures/social-post-pricing/`, and command stub.
- **Merged whole-codebase review (S11) into `/review`:** Added boundary sentence, caller/shared-type/helper duplication check, `Unreviewed areas` section, explicit `approve | approve with findings | block` sign-off, and `fixtures/dup-helper-broken-caller/`.
- **Catalog at 58 skills:** Regenerated `skills-catalog.json`, synced `opencode.json` and its template, and updated catalog docs across `README*`, `QUICK-REFERENCE.md`, `Guide/**`, `.agents/skills.md`, and `.agents/workflow.md`.

### Phase 2 portable hooks: prose lint, boundary guard, and stop verification (2026-12-28)
- **Added 3 hooks to `.agents/hooks/hooks.json` (`13` → `16` hooks, S03):**
  - `post:edit:prose-lint` (`.agents/scripts/hooks/post-edit-prose-lint.js`): runs `/humanize` `prose_linter.js` on edited prose files and emits findings as additional context. Stays report-only even under `VESPYR_HOOK_PROFILE=strict` (Orwell Rule 6); surfaces linter exit `2` faults loudly.
  - `pre:guard:external-and-boundary` (`.agents/scripts/hooks/pre-guard-external-and-boundary.js`): blocks `Edit`/`Write` outside the workspace root (resolving symlinks) and unapproved external-skill install commands with exit `2`.
  - `stop:verify-edited-skills` (`.agents/scripts/hooks/stop-verify-edited-skills.js`): runs S02 `verify_skill_fixtures.js` once per edited skill and labels skills without `fixtures/` as `UNVERIFIED`.
- **Per-client spec & tests:** Added `.agents/hooks/S03-PORTABLE-HOOKS-SPEC.md` (Kiro/Antigravity client matrix remains `unverified` pending live runs) and 5 new S03 cases in `tests/test_hooks.test.mjs` (`55/55` hook/git-hook/adapter tests passing).

### Phase 1 trust chain: `skill-audit`, `verify-skill`, Orwell DNA, and `skill_ingestion_audit.js` rename (2026-12-28)
- **Renamed ingestion gate (`skill_audit.js` → `skill_ingestion_audit.js`):** Moved `.agents/scripts/skill_audit.js` to `.agents/scripts/skill_ingestion_audit.js` and updated `bin/lib/skill_cmd.js`, `.agents/scripts/lib/external_skills.js`, `dev/skill-catalog.js`, and tests (`test_skill_audit.test.js`, `test_skill_catalog_dev.test.js`, `test_harness_skill_adoption.test.js`). Left historical `audited` stamps unchanged. Fixed macOS 8 KB stdout pipe truncation on `--all --json` by switching JSON output to `fs.writeSync(1, ...)` + `process.exitCode`.
- **Added `/skill-audit` (S01):** New `.agents/skills/skill-audit/SKILL.md` and read-only `.agents/skills/skill-audit/scripts/audit_inventory.js` (exit `0`/`1`/`2`) checking routing overlap candidates, missing boundary sentences, missing fixtures, unreferenced skills, and procedure-in-persona candidates, plus `mini-agents` and `refuse-missing-dir` fixtures.
- **Added `/verify-skill` (S02):** New `.agents/skills/verify-skill/SKILL.md` and fail-closed `.agents/scripts/verify_skill_fixtures.js` running `fixtures/<case>/{input/,expected.md,checks.json}` alongside `bin/vespyr-eval.js`, plus the deliberately failing `broken-skill` self-check fixture.
- **Orwell DNA amendment in `/humanize` and all 20 personas (S04):** Added the identical one-line `Writing DNA:` clause after `<!-- /IDENTITY -->` in all 20 `.agents/agents/*.md` files, mapped Orwell's six rules to the existing 44-pattern catalog with the Rule 6 linter escape in `.agents/skills/humanize/SKILL.md`, and added `fixtures/orwell-escape/`.
- **Catalog at 55 skills:** Regenerated `skills-catalog.json`, synced `opencode.json` and `.agents/templates/system/opencode.json.template`, and updated catalog counts and listings across `README*`, `QUICK-REFERENCE.md`, `Guide/**`, `.agents/skills.md`, and `.agents/workflow.md`.

### Unified 4-state single-axis Decision Gate & Exploration/Commitment split (2026-12-28)
- **Single-axis 4-state Decision Gate (`vespyr-dna.md`, `glossary.md`, commitment skills):** Replaced the two-axis `[GO]`/`[RESHAPE]`/`[NO-GO]` + `When: NOW|GATED|NEXT-CYCLE|NEVER` + `[CONDITIONAL]` model with `[PROCEED]` (stage-scoped next step — never a blanket "Build this"), `[HOLD]` (blocked on one checkable condition), `[REFRAME]` (keep the problem, change the approach — never for missing evidence), and `[STOP]` (`ZERO-BLUEPRINT-ON-STOP` + Stop Autopsy). Removed the retired `When:` axis from active docs, templates, and cards.
- **Exploration skills made gate-free (`/brainstorming`, `/unpack-problem`):** Dropped formal Decision Gate verdict cards and verbatim routing/telemetry rules from ideation and problem framing; both now end with a lightweight **Honesty Check** (risk/trade-off/unknown, or explicit statement of what was checked and not found) plus a plain shortlist and **Suggested Next Step**.
- **Read-only legacy alias compatibility & lint enforcement:** Centralized all pre-2.1 token normalization (`GO`/`PASS`, `CONDITIONAL`/`CONDITIONAL GO`, `RESHAPE`/`PIVOT`, `NO-GO`/`KILL`) into one shared module (`.agents/scripts/lib/verdicts.js`), removed all legacy token tables and 5-field Verdict Card ceremony (`Audited:`/`Survived:`/`Because:`/`Next:`) from prompt-loaded docs (`vespyr-dna.md`, `glossary.md`, commitment skills), and tightened `LEGACY-DECISION-GATE-TOKENS` in `banned_legacy_patterns.json` with zero escape hatches. Existing `2.0.x` artifacts keep validating after `vespyr update`.

### Pre-commit & lint enforcement for skills catalog freshness (2026-12-17)
- **Non-mutating drift check (`compile_skills.js --check`):** Fails with exit `1` and prints the fix command (`node .agents/scripts/compile_skills.js && npm run manifest:sync`) when `.agents/skills/help-me/skills-catalog.json` drifts from any `SKILL.md`.
- **Wired into `npm run lint` and git pre-commit hook:** Added `compile_skills.js --check` alongside `corpus_hygiene.js`, `spec_check.js`, and `validate_frontmatter.js` in `package.json` (`npm run lint`) and `.agents/scripts/setup_git_hooks.js`, and regenerated `skills-catalog.json` for `in-your-own-words`.

### Two-exit Frontend UI Polish guardrails (2026-12-17)
- **Deterministic lint & `375px` DOM checks (`.agents/templates/architecture/repo-guardrails-template.md` §4):** Static checks (`svh` over `100vh`/`h-screen`, `focus-visible` with `outline-none`, compositor-only `transform`/`opacity` + `prefers-reduced-motion`, `< 14px` text legibility, root `<title>` + Open Graph tags routed via `launch-preflight-routing.md`) plus `375px` Playwright/DOM checks (zero horizontal overflow, single-line primary buttons, non-shifting active states).
- **Optical craft rules (`.agents/templates/product/design.md`, `@product-designer`, `/review`):** Added coherent color ramps, multi-stop eased gradients, hue-tinted shadows on colored surfaces, minimal shared alignment lines, unified group fades, non-shifting active highlights, and text/icon labels paired with red urgency states.

### Alternate-screen TUI installer & checkbox community-skills picker (2026-12-07)
- **Atomic in-place TUI renderer (`bin/lib/ui.js`):** Added `enterTui()`, `leaveTui()`, `isInTui()`, ANSI-safe `truncateAnsi()`, and `renderFrame()` (`\x1b[H`, per-line `\x1b[K`, trailing `\x1b[J` inside `\x1b[?1049h`) with exit/`SIGINT` terminal restore.
- **Scrollable TUI prompts (`bin/cli.js`) & external-skills checklist (`bin/lib/installer.js`):** Upgraded `askChecklist`, `askSingleChoice`, and `askQuestion` to redraw in place with viewport scrolling and resize handling; replaced the numbered prompt in `selectExternalSkills` with a grouped checkbox checklist (`Recommended` and `Extras (opt-in)`).

### Deterministic guardrails, two-exit self-learning & Behavioral Proof (2026-12-07)
- **Two-exit self-learning graduation (`self_learn.js`):** Separated `judgment` rules (`instincts.md`, ≤200 tokens) from `checkable` rules (`--enforced-by`), added `graduate-check --prune` (requiring real non-comment executable checks inside the repo root and blocking path traversal), blocked `promoteInstinct` on `checkable`/`graduated` patterns, and reported bounded `[0, 1]` graduation rates in `suggest`/`scan`.
- **Corpus & comment hygiene:** Added `.agents/scripts/lib/corpus_hygiene.js` + `banned_legacy_patterns.json` (including `NO-INTERNAL-PLAN-REFS` banning internal plan/task IDs and unshipped `artifacts/docs/` paths from shipped files and root docs) and `.agents/scripts/lib/excuse_comment_check.js` inside `stop-check-console-log.js` (exits `2` under `VESPYR_HOOK_PROFILE=strict`).
- **Behavioral Proof & memory reconciliation:** Added `qa_check.js --require-behavioral-proof` (verifies on-disk evidence paths and rejects `..` traversal), `feature-map-template.md`, `repo-guardrails-template.md`, `memory_check.js snapshot`/`reconcile`, and atomic `archive_manager.js stream-ndjson`.

### Seven native evidence and harness skills; catalog at 53 (2026-12-11)
- **The pstack audit produced seven native skills, not a second runtime.** `show-me-your-work`, `in-your-own-words`, `verification-harness`, `formal-verification`, `statechart`, `issue-triage` and `arena` now ship in `.agents/skills/`. Each keeps the intent of the audited skill but uses Vespyr's own files, subagents and gates. The curated catalog is **53 skills** in `README.md`, `README_CN.md`, `QUICK-REFERENCE.md`, both guides, `.agents/skills.md` and `.agents/workflow.md`.
- **Evidence has one owner per job.** `/verification-harness` writes `.agents/skills/verify-<app>/`; `/formal-verification` writes `.agents/skills/check-<area>/`; `/statechart` reads the `check-*` record and does not run TLC or Lean itself. `show-me-your-work` writes `run-log.md`, separate from the sectioned product `decision-log.md`.
- **No tool is installed silently.** `formal-verification` uses an installed verifier or stops at a static model marked `unverified`. It records the tool version and a wall-clock bound; over the bound the result is `inconclusive (timeout)`, never a pass.
- **Arena candidates are isolated.** Implementation candidates each get a worktree or run serially; design and document candidates get separate output paths. The independent judge recommends the base, and an override must name the failed rubric criterion.
- **Issue triage fails closed.** `VALID` needs `confirmed` or `likely` evidence; `unverified` caps the verdict at `NEEDS-INFO`. `gh` is the tracker path, pasted text is the fallback, and a claimed fix stops the run.
- **Worker isolation is stated as a control, not a harness promise.** The coordinator must not pass a write credential and must run the preflight check before launch. `AGENTS.md`, `agent.md`, `CLAUDE.md` and the canonical template carry the same text.
- **`qa_check.js` gained `--require-bugfix-proof`.** A report with no `## Bug-Fix Evidence` section, or with `TODO`/`TBD`/placeholder fields, now fails the gate. This gives the bug-fix rule a demonstrated red, not just prose.
- **Telemetry is readable at its real age.** `/status` calls `hot_path_analyzer.js --days=90`; the analyzer accepts both `--days=90` and `--days 90`, and names the newest telemetry file instead of printing a bare “no events” message.
- **Two false greens removed.** `self_learn.js` returns `null` and prints “no checkable rules yet” when nothing is classified, instead of reporting 100% graduation from an empty set. `sync-entry-points.js` now exits on `--help`/`-h` and supports `--dry-run`, so a probe can no longer rewrite three root entry points.
- **The corpus drift gate is green after a reviewed re-baseline (2026-12-11).** `check_corpus_invariants.js` and `check_new_findings.js` were red because `security-scan.js` changed after the frozen scanner pin. The review confirmed the corpus still produces the same 14 findings and the repo-wide scan reports 0 new findings; both live baselines were re-pinned from `0c440f5393802abd` to `196d97e7d0659c65`. Spec hashes were unchanged, and the baseline files carry the review note. The pin still hashes raw bytes, so a future scanner edit must repeat this reviewed re-pin.
- **Verification:** 53/53 skills pass `skill_audit.js` and `spec_check.js`; 20 agents and 110 step files pass frontmatter validation; corpus hygiene scans 319 files with 0 violations; `bin/cli.js verify` passes 497 files; `npm test` passes 1,987 tests with 0 failures. Live proofs remain pending for the five skills listed in `03k` §7.

### External skill leads recorded (2026-12-07)
- Added `potential-external-skills-leads.md` with 25 repos from seven social posts. They are leads for later curation, not catalog entries; the GitHub claims are recorded as unverified because no URLs were supplied. 03b scoping still runs before any community-skill addition.

### Step tracker calls kept (2026-12-07)
- Left the `begin`/`complete` calls in `/shape-up`, `/test` and `/teach-me`: they are valid and silent under `step_tracking: silent`, nothing reads their audit, and removing them would touch `/teach-me` on the owner's recent edit path (last commit ba5682b, 2026-12-05) for no user-visible gain.

### HTTPS proxy support for external-skill downloads (2026-12-07)
- Built a small CONNECT-tunnel `https.Agent` in the external-skills fetcher. It uses `HTTPS_PROXY`/`https_proxy` and honours `NO_PROXY`/`no_proxy`. Node's `NODE_USE_ENV_PROXY=1` works on newer Node, but this package still allows Node 18, where that variable does nothing; the tunnel has no such version floor.
- The GitHub host allowlist is checked before a proxy is used, so a proxy cannot make the fetcher contact another host. A malformed `HTTPS_PROXY` fails closed instead of silently going direct. `NO_PROXY` matches plain host suffixes and an optional `:443`; other port and wildcard tricks do not match.
- Tests run a local CONNECT proxy that records `CONNECT codeload.github.com:443`, tunnel to a local TLS server with a test certificate, check proxy credentials, and feed hostile `NO_PROXY` and proxy values to the selector. No new dependency.
- The two PEM test fixtures are recorded in `security/reviewed-allowlist.json` with per-file reasons because the scanner reads their base64 as obfuscation. They do not ship; the rule stays active everywhere else.

### OpenCode skill-list sync moved to its adapter (2026-12-07)
- `syncOpencodeSkills` and its JSON block rewriter moved from `.agents/scripts/lib/external_skills.js` to `bin/lib/harnesses/opencode.js`. The body is unchanged; `skillFolders`, the shared skill inventory, stays in the library.
- Callers updated: the installer, the maintainer `dev/skill-catalog.js`, and the external-skills tests. Verified with 74 passing tests in the external-skills and harness-adapter suites and `npm run skills -- check` reporting both OpenCode lists in sync.

### 03a catalog scope: extras group (2026-12-07)
- Chris chose the extras group. All 19 entries stay installable: Elena's six are `recommended`, the other 13 are `extra`. Nothing was cut, and the choice can be reversed.
- The picker lists recommended entries first and puts extras under a separate heading. Numbering and `--external-skills <name>` are unchanged.
- `validateCatalog` rejects a missing or unknown `group`; `catalog add` writes `group: extra` by default and accepts `--group recommended|extra`; `catalog bump` keeps the existing group.
- Tests cover hostile group values, the 6/13 split in the shipped catalog, picker order and headings, and `catalog add --group`. No seat was marked SATISFIED by this change.

### 03a sign-off review fixes (2026-12-07)
- **Four independent reviews (founder, architect, security, tech-lead) all returned CHANGES REQUESTED.** The fixes:
  - **Install is crash-safe.** The new version is copied beside the live folder and swapped in with two renames. If the lockfile write fails, the previous version is put back, so a folder and its lock entry never disagree. A crash between the renames is repaired on the next run. Before, a failed lock write during an upgrade left new files under an old lock entry.
  - **The catalog is checked at install, not only in the maintainer tool.** A non-40-character commit, a bad hash, a non-boolean `scripts`, an `opencode: allow`, an owner or repo of `..`, or a non-GitHub source stops the install before any download. An external skill can never grant itself OpenCode `allow`. A dangling symlink at the destination counts as an existing skill.
  - **The safety gate reads what a model reads.** Text is normalised before matching: compatibility forms, hidden characters and variation selectors removed, look-alike Cyrillic and Greek letters folded, and phrases that span lines joined. New findings for mixed-script words and long base64 runs. `rm -rf ~/`, `"$HOME"`, `/*` and separated flags are caught. `allowed_tools` counts as a capability key. Emoji variation selectors are not flagged. All 19 catalog skills still install at their pinned commits (real network run, 19 installed, 0 skipped).
  - **Download and paths.** One 120-second deadline covers the whole download, redirects included. Paths with `:`, reserved Windows names, trailing dots or spaces, and files that differ only by case are refused.
  - **CLI.** `init` with no terminal and no `--yes` stops with exit 2 and a clear message (it crashed on `setRawMode` before). `--external-skills` with `--no-external-skills` exits 2. `skill list` and `skill audit` still work when the lockfile is corrupt. The install line now says the skill is pinned, hash-checked and pattern-scanned, "not reviewed by you".
  - **Plan.** `03a` status, test counts, warning count, survey numbers, dates and the dogfood record were corrected, and the stated limit of the gate was rewritten. The survey gained a dated source note.
- **Second pass the same day.** Re-review found three more defects, all fixed with tests: crash recovery now runs for every skill (at install, `update`, `skill list` and `skill audit`), not only the one being reinstalled; a crash after the swap but before the lock write rolls back instead of parking the new version as "your edits"; the gate also matches with inline markup, HTML tags, entities and comments stripped, and catches quoted and punctuated `rm -rf ~/`; filenames that differ only by Unicode form collide like case-only duplicates. Every catalog entry now needs a `demand` line (`<who needs it, or none recorded> | date`), and `catalog add` requires `--demand`. `init --help` and `update --help` list the external-skills flags. A real-network use test of `competitive-landscape` is recorded in the plan.
- **Third pass.** Recovery never replaces a hand-edited live folder without parking a copy under `.agents/.bak/` first. Markup stripping is one left-to-right pass instead of backtracking regexes (190 KB of `<a<a<a` took about 38 s, now milliseconds), and the shell patterns have bounded gaps. `ignore<br>all`, `ig**no**re`, `&#105gnore`, `rm --recursive --force ~/` and `rm -rf \~/` are caught.
- **Open in that review:** the catalog scope (decided 2026-12-07, see the entry above), HTTPS proxy support and per-command `--help`.

### `/teach-me` Core-20 scope and Phase 2 plan renumbering (2026-12-05)
- **Core-20 (80/20) scope.** `/teach-me --scope=core20` gives the smallest set of ideas the learner needs to reason about a topic alone: 3 to 5 ideas chosen by three selection tests, the reason before the definition, a transfer question with its answer, a stated boundary, and a one-line list of what was cut. It is inline only and is never offered as a saved note, because the Deep Dive note gate (800 words) would reject it. The mode itself is `@shifu` §Core-20 Mode, which shipped inside the Explainer Mode commit; this change adds the scope to the skill, its command stub and the help-me catalog.
- **Phase 2 plans renumbered.** A new `03b` (deterministic guardrails and runtime verification foundation) is inserted, so the old plans move: self-learning `03h` to `03c`, MCP integration `03b` to `03d`, MCP implementation `03g` to `03e`, multi-agent orchestration `03c` to `03f`, token-effective mode `03f` to `03g`, harness integration `03d` to `03h`, implementation specs `03e` to `03j`. `03a` and `03i` keep their numbers. References in the plans, `harness-matrix.md`, the guides, `QUICK-REFERENCE.md` and the comments of five scripts and tests were updated.

### Skills: wasted steps removed (2026-12-05)
- **Per-step `session-write` removed.** `/craft-lesson`, `/develop`, `/iterate`, `/explore-idea`, `/launch`, `/retro`, `/shape-up`, `/unpack-problem` and `/test` ran `@memory-controller session-write` after most steps (43 step files). Each call appended a near-duplicate line to `history.md` and the next one replaced `latest.md`. No script, gate or test reads the intermediate entries. Each skill keeps the closeout in its final step, which is what `AGENTS.md` requires.
- **A command that does not exist.** `orchestrator_state.js step --name ...` was told to every `/develop` run and copied into the router template `/create-skill` uses. The script has no `step` command. Removed from both.
- **A typo that broke a gate.** `/motion` named `motion-assets_check.js`; the file is `motion_assets_check.js`.
- **Phantom artifacts.** `/kanban` recorded `kanban-update` (not a file); it now records `05-planning/kanban.md`. `/review` recorded `code-review` (not a file); that call is removed because the skill says it produces no artifact. `/phase` no longer writes the same phase change to `active-decisions.md` that `set-phase` already records.
- **A launch gap.** `/launch` step 5 wrote `launch-retro.md`, which nothing reads, and never wrote `launch-log.md` or `post-launch-report.md`. The launch phase gate and `/iterate` both require the post-launch report. Step 5 now writes the two files from their templates.
- **Smaller fixes.** The JTBD template file lacked the `Evidence basis` line its own gate requires. `/help-me` pointed at `.agents/AGENTS.md`, which does not exist. `/validate-idea` loaded founder memory twice and re-saved branch decisions that step 04 had just written. `/design` reverse mode offered the same `/elicitation` sweep in two steps.
- **Second pass (same day): the items first left open are now done.**
  - **`/develop` and `/plan`.** Step 3b reuses a plan that passes `execution_plan_check.js --require-plan` and the worktrees `/plan` allocated, instead of rebuilding both under different names. Step 3a writes findings into the plan's Risk Register, not a file nothing reads. Step 10 no longer re-ticks gated criteria or records a second `complete` for a file no step writes; step 7 no longer restates the sign-off rules. `develop/data/role-tags.json` (no reader) is deleted.
  - **`/design` and `/validate-idea`.** Step 06a runs `gate_preflight.js` once instead of repeating two of its gates; the edit-mode finalize step no longer re-runs the whole handoff. The reverse-mode `/elicitation` reminder, a duplicate scope approval, three duplicated checklist bullets and two duplicated halt reasons are gone. `/validate-idea` grades only the sections the user chose to edit, drops per-branch tags nothing read, and no longer claims an eval covers the `[SPC:]` marker (it does not).
  - **`/retro`.** Steps 1-3 write sections of `retro-digest.md`, not six files only the digest read.
  - **Authoring skills.** The four `[DECISION]` log steps (written straight into `active-decisions.md`, which `AGENTS.md` forbids, and read by nothing) are removed. `/create-agent` no longer tells authors to run three scripts that only visit the 17 built-in agents, and its scaffold now carries the Pipeline Bookkeeping block. `/customize-agent` no longer reports an override as applied while no runtime reads it. `/create-skill` no longer verifies triggers and a real run twice.
  - **Smaller.** `/elicitation` searches only its own method catalog (it matched brainstorming and validation methods too) and loses a duplicated section and loop restatement. `/craft-lesson` tracker calls now use the step labels the tracker matches, and its presentation intake no longer asks the audience question twice. `/brainstorming`, `/shape-up`, `/status`, `/self-learning`, `/explore-idea`, `/iterate`, `/launch`, `/help-me`, `/memory` and `/validation-patterns` lose repeated loads, duplicate `complete` calls and phantom artifacts. `/test` runs the orphan-AC sweep once, in the report. `/unpack-problem` step 4 points at the template instead of carrying a diverging copy, and step 2 runs the canvas gate instead of re-checking by hand; the `/root-cause` template gained the `## Validation` section its gate requires. `/validation-patterns` records with the gated template. `/discovery-report` no longer says `/unpack-problem` does not exist. `/journey-map` drops two tables that repeated the stage table. `/round-table` makes the dispatch ledger optional. The maintenance executor points at the plan checker for the three-artifact decision rule instead of restating it. `/deslop` is a true alias: its byte-identical copies of the `/humanize` linter, lexicon and patterns are deleted.
  - **Left alone on purpose:** `step_tracker.js` calls in `/shape-up`, `/test` and `/teach-me` (valid, silent, cheap); `/teach-me` is being edited in another session; the handbook depth check in `/craft-lesson` step 5 (a final audit, not a repeat); the G4 redaction rule in `/legal-safety-audit` (a data-protection rule); and the maintenance plan re-check in step 3 (an integrity check).

### Review fixes: Phase 2 code and the uncommitted 03a / Explainer work (2026-11-27)
- **Security gates that failed open.** The scanner skipped any file containing one NUL byte, so a prompt-injection file with a trailing `\0` scanned clean; it now scans the file with NULs removed. The delegation hook only knew `Write` and `Edit`, so `fs_write`, `str_replace`, `write_file` and `MultiEdit` bypassed the 50-line rule; they are covered now. `rm -rf ~`, `rm -rf "$HOME"` and `rm -r -f /` were not blocked; they are.
- **Self-learning.** The witness refresh called `signFiles` with its arguments swapped and swallowed the error, so the next `verify` raised a false integrity block after `promote-pattern`. `demote-instinct` deleted the instinct when the file had no `## Demoted Instincts` section, and `$&` in a reason pasted file content; both fixed.
- **External skills.** An upgrade deleted files the user had edited or added; it now parks them under `.agents/.bak/<skill>-<time>/` and says so. A failed lockfile write left an orphan skill folder that blocked every retry; it is removed. `update` deleted community skills when the lockfile was corrupt and deleted files the user had added inside a community skill; everything under an installed skill folder is now protected, and a corrupt lockfile protects all of `skills/`. A tar entry with a negative size looped forever; it is refused.
- **Prose linter.** `deserves to` and `preserves to` no longer match `serves to`. A plain question followed by a full answer is no longer a staged reveal. The acronym check no longer hangs on a long letter run (150 KB: 17 s before, 0.09 s now), defines a term once for the whole document, and ignores code, URLs, requirement IDs and `Q3`-style tokens. The clarity floor reads prose only, so tables and code blocks no longer score 0. Bold requirement IDs are no longer a label stack. A bad `--min-clarity`, an unknown option, `--cold-reader` without `--explainer`, and a directory as `--file` now exit 2 instead of passing.
- **Dependency rule.** Reworded after review: compatibility with existing pins beats "latest", runtimes use LTS, an offline fallback is named, and a version change always needs owner approval.
- **Memory and witness hardening (same day, second pass).**
  - **Witness.** Verifying the same edit twice no longer turns it into "modification #2". The counter now follows distinct file contents, so the documented rule (first warning informational, second blocks) holds. Registry updates are locked and use a unique temp file, so parallel sessions no longer lose each other's entries.
  - **Locks.** A command that calls `process.exit()` inside a critical section now releases its lock. The stale-lock takeover puts the lock back if the folder it moved aside belongs to a different, live holder.
  - **memory_write.** The secret scrub now catches prefixed env names (`DB_PASSWORD=`), `github_pat_`, `glpat-`, `npm_` tokens, URL credentials, `Authorization:` headers, `aws_secret_access_key`, and unquoted `password:`. Invisible characters are removed before scrubbing and before injection sanitizing, removals repeat until stable, and an unterminated `<!--` is cut. `set-status` and `reclassify` refuse to write if the file changed after they read it, instead of overwriting a concurrent append, and `reclassify` no longer duplicates the Status and Session lines. The mirrored copy in `maintenance_state.js` was updated to match (its parity test enforces this).
  - **Dedupe.** A title that reverses an earlier decision ("Do not use JWT") or changes a number ("Postgres 16") is reported as a possible duplicate, not a blocking one.
  - **Decision flush.** `flush-decisions` no longer treats any text containing a short or empty title as "already recorded", and a `Supersedes` target must match exactly one entry.
  - **Self-learning.** `syncPatternsFromEpisodes` reads and writes under one lock hold.
  - **State file.** A corrupt `pipeline-state.json` is copied aside and reported before the lossy YAML fallback runs.
- **Dedupe fails closed.** `memory_write` and `reclassify` stop with an error and write nothing when the dedupe validator is missing or crashes. `VESPYR_SKIP_DEDUPE=1` is the explicit, warned override. The witness still re-signs without checking the file first: it is documented as a history, not a lock, and refusing to sign would stop `memory_write` after any manual fix.

### Development agents default to latest stable versions (2026-11-27)
- **What changes.** `@developer`, `@tech-lead`, `@architect`, `@devops-engineer` and the `/develop` skill choose the latest stable release for every new dependency, framework, runtime and tool. They check the official source at task time and cite it.
- **What does not change.** Existing pinned or documented versions stay as they are unless the owner approves a change. "Latest" never overrides compatibility with existing pins, and runtimes use the LTS line. Beta, RC, canary and nightly builds are excluded.
- **Where.** Full rule in `.agents/references/developer-guidelines.md` §7; one-line pointers in the four personas and the `/develop` skill. Installs receive it through `.agents/`.

### External skills: pick community skills at `init` and `update` (03a, 2026-11-25)
- **What users get.** `npx vespyr init` and `update` can add community skills from a small curated catalog (`.agents/registry/external-skills.json`). Nothing is added by default: a prompt in the wizard, `--external-skills a,b`, or `--no-external-skills`. `--yes` and non-interactive shells install none unless the flag is given.
- **How it stays safe.** Each catalog entry pins one commit and one content hash. The installer downloads that commit from GitHub, checks the hash, runs the safety gate on the files, writes the skill, records it in `.agents/external-skills.lock.json`, re-pins the manifest and runs `verify`. A failure skips that skill and finishes the rest of the install. A skill whose name already exists and was not installed by Vespyr is never overwritten.
- **Safety gate (`.agents/scripts/skill_audit.js`).** Five tiers: license allowlist, spec, shell safety, prompt-injection patterns, size. Pattern tiers are warnings for our own skills and errors for external ones. `vespyr skill audit [name]` and `vespyr skill list` show installed skills.
- **Pilot catalog.** `pricing`, `customer-research` (both MIT, coreyhaines31/marketingskills) and `caveman` (Apache-2.0, JuliusBrussee/caveman, marked as changing output style). `interaction-prd` was rejected: no license. Survey: `artifacts/docs/strategy/development-plan/survey-03a-external-skills.md`.
- **Update fix.** `update` no longer deletes fetched skills: files listed in the lockfile are protected from stale-file removal. `uninstall` removes only the files the lockfile recorded, plus the lockfile and the new `registry/` folder.
- **OpenCode list.** `opencode.json` and its template had drifted from `.agents/skills/` (5 skills missing, `sprint-status` listed with no folder). Fixed, and a test now fails on drift. Maintainer commands (`npm run skills -- tidy | check | sync | catalog add|bump|check|list`) live in `dev/skill-catalog.js`, not published; so is `/skill-tidy`.
- **Catalog now has 19 entries** from wshobson/agents, alirezarezvani/claude-skills, coreyhaines31/marketingskills and affaan-m/ECC (market research, investor materials, HIPAA, OWASP perimeter audit). ruflo and BMAD were reviewed and rejected: their skills need their own runtime. Earlier entries: market sizing, financial modeling, board decks, competitive landscape, WCAG and screen-reader audits, cloud cost, Terraform modules, SOW and proposals, SEO and copywriting. Each names an existing persona as steward (checked by a test); `skill list` shows it and the lockfile records it.
- **Relaxed for external skills only.** A folded or literal YAML `description` (`>` or `|`) is read as one string; our own skills keep the one-line rule. Naming a harness tool in the body is a warning for external skills.
- **Tests.** `test_skill_audit`, `test_external_skills`, `test_skill_catalog_dev`; a test fails if `dev/` or `.claude/` would be published.

### Explainer Mode: documents a non-expert reads must explain themselves (2026-11-25)
- **The defect.** Research reports, analyses, teaching material and onboarding docs were arriving as compressed fragments full of unexplained jargon. A reader who was not already an expert had to ask what each term meant, one at a time, and several feedback rounds passed before the document became readable. The cause was a missing rule, not a careless writer: DNA 7 told agents to keep everything to 1-2 sentences, and nothing told them that a document someone must *learn from* needs the opposite.
- **New DNA 10 (`.agents/references/vespyr-dna.md`).** Each point is connected sentences covering what it is in everyday words, why it is needed, a concrete example, and how it links to the neighbouring points. The connecting words carry the link; bold-label stacks ("In short / Why needed / Example / So") and explanations compressed into table cells are rejected forms. Every term is defined in the sentence where it first appears, with a glossary past eight terms. Every source number keeps its condition: what data, what scale, what comparison. A dropped condition turns a conditional finding into a misleading one, which is why "60x cheaper" may not travel without "on simple synthetic data".
- **DNA 7 and DNA 8 now scope correctly.** DNA 7 §1 carries an explicit note that the 1-2 sentence rule governs requirement statements only — a capability, a business rule, an acceptance criterion, a gate line — and never a document a reader learns from. DNA 8 gains rule 8: a saved document is an owner-facing result, so the closed-repository comprehension test applies to it. Requirements, user stories and gate output are unchanged; `tests/test_explainer_mode.test.js` locks that in.
- **Cold-reader gate.** `.agents/references/explainer-cold-reader-prompt.md` is a prompt for a reader who knows nothing about the document's subject. It returns three lists — terms it cannot define from the text, claims whose reason it cannot find, explanatory table cells it cannot use — and the author fixes all three before saving. Two limits were measured, not assumed. First, the pass bar: run three times against the good fixture, the reader answered "yes, I can explain the main point" each time and still produced a fresh list of precision questions, so "empty list" is not the bar; a "no" on the comprehension sentence is the failure. Second, blindness: a sub-agent spawned in this repository inherits `AGENTS.md` and the DNA rules, so it is semi-cold and biased toward form, not blind. DNA 10 and the prompt now say so and reserve the blind read for a harness with no Vespyr instructions.
- **Linter now catches what it used to pass.** `prose_linter.js --explainer` adds four checks: undefined acronyms (unless defined in the paragraph or a glossary), table cells of 12+ words (an explanation hiding in a grid), three or more bold-label lines in one block, and a plain-clarity score below the floor (default 50) failing instead of passing. `--cold-reader` prints the mechanical half of the three lists. Reproduced before the fix: both the fragment table and the full-sentence version returned `Status: PASS`, and only the full-sentence version raised a warning — the gate could not tell them apart.
- **New AI tell in the humanize catalog.** Pattern 44 "Labeled Explanation Stacks" (`.agents/skills/humanize/references/patterns.md`, 44 patterns now). Pattern 16 already covered bold-label *bullets*; it did not cover the same scaffold spread across paragraphs.
- **Sample-first rule (`AGENTS.md`).** When owner feedback on style or format can be read more than one way, show one sample paragraph, row, or section and wait for confirmation before rewriting the whole document.
- **Agents pointed at the rule.** `@researcher`, `@technical-writer`, `@product-manager` and `@shifu` carry an Explainer Mode clause naming the linter command and the cold-reader prompt.
- **Evals.** `tests/test_explainer_mode.test.js` with `tests/fixtures/explainer/`: the rejected fragment rows fail (unexplained `F1`, two compressed cells, clarity floor), the accepted connected-sentence version passes, and a PRD-style table of labels and numbers still passes untouched in prose mode.

### Gate preflight, token honesty & 3-tier self-learning fixes (2026-11-22)
- **Batch gate preflight (`gate_preflight.js`):** Mechanical design gates (`shadcn_gate`, `prototype_collab_gate`, `anti_generic_check`, `template_conformance`, `spec_parity`) run in a single read-only pass with unified error reporting.
- **Accurate fix hints in `prototype_collab_gate.js`:** Exact template line numbers and field names for all rejection paths (`prototype-collaboration-template.md`).
- **Token telemetry honesty in `orchestrator_state.js`:** Unmeasured tokens reported as `null` (`tokens_unknown: true`), separating artifact token estimates into diagnostic fields.
- **Self-learning pipeline hardening:** 3-tier promotion and auto-load constraints verified under strict 200-token cap.

## [2.0.13] - 2026-11-11

### Kiro personas now reach the Kiro agent picker (2026-11-10)
- **`.kiro/agents/` was never created.** Kiro discovers custom agents from `.kiro/agents/<name>.json` only (see the JSON bullet below for the proof), and the adapter emitted just `.kiro/skills` and `.kiro/steering/vespyr-steering.md`. Every Kiro install therefore ended with an empty (or absent) agent folder and no way to pick a Vespyr persona from Kiro's UI. `bin/lib/harnesses/kiro.js` now transpiles one Kiro agent per persona from `.agents/agents/*.md`.
- **Generated, not symlinked, because the schemas differ.** Personas carry `tools: {write: true}` and `permission:` (OpenCode shape); Kiro reads `tools` as an array and `permissions.rules`. A raw symlink would present 20 invalid picker entries. The emitter maps declared denials only (`edit: deny` / `write: false` → `fs_write: deny`), so Kiro keeps its confirm-before-act default instead of silently granting capabilities.
- **JSON, and that was found the hard way.** The first version emitted Markdown with YAML frontmatter. Kiro CLI 3.1.0 does not discover it: `kiro-cli agent list` showed the workspace directory and none of the 20 personas, and `kiro-cli agent validate` parsed the `.md` as JSON and rejected every file. Kiro's own sample config (`~/.kiro/agents/agent_config.json.example`) is JSON, and a minimal `.json` agent is discovered as `Workspace` while a minimal `.md` is not — with `--v2`, `--v3`, and default engines alike. The adapter now emits `.kiro/agents/<name>.json` (`tools`, `permissions.rules`, `prompt`, `_vespyr`). Markdown agents from the previous version are removed on upgrade; user-written `.md` files are left alone.
- **The claim is now executable.** `tests/cli/kiro-conformance.test.js` runs the real `kiro-cli agent validate` over every generated config and `kiro-cli agent list` from the project root, asserting all 20 personas are discovered. It skips (never passes) on a machine without `kiro-cli`, so absence of Kiro reports "unverified" instead of green.
- **User files survive.** Generated configs carry `_vespyr.generated` plus a checksum; Kiro tolerates the unknown key (verified with `kiro-cli agent validate`). Reinstall overwrites and uninstall deletes only marked configs; a hand-written `.kiro/agents/*.json` is left alone. A pre-existing `.kiro/agents` symlink is unlinked before writing — otherwise generated files would land in `.agents/agents/` and rewrite the source personas.

### Kiro backups moved out of the scanned tree (2026-11-10)
- **Every Kiro update dropped a backup into `.kiro/steering/`.** The doc sync rewrote the adapter's steering symlink into a real file, then the adapter saw "foreign" content, backed it up as `vespyr-steering.md.backup.<ts>`, and recreated the link. One file per update, forever, inside a directory Kiro scans.
- **Backups now go to `.kiro/.bak/`, mirroring the tree.** `.bak/steering/vespyr-steering.md.backup.<ts>`, `.bak/agents/<name>.json.backup.<ts>`, `.bak/skills.backup.<ts>` — the same relative-path convention `.agents/.bak/` already uses. `handleConflict` takes an optional `backupDir` plus the base to measure from; the Kiro adapter passes `.kiro`. Other harnesses keep their existing behavior — this change is Kiro-scoped.
- **The churn is fixed, not just relocated.** `sync-entry-points.js` no longer writes an adapter-owned path (Kiro steering) when it already exists, so a clean update produces zero backups. A real file whose content equals the canonical template is replaced without a backup — backing up our own output was pure noise.
- **Existing litter is migrated.** On the next install/update, any `*.backup.<digits>` entry sitting in `.kiro/`, `.kiro/steering/`, or `.kiro/agents/` is moved into `.kiro/.bak/` (collisions get a `-1`, `-2` suffix). Upgraded projects do not keep their old litter.
- **Uninstall now cleans its own backups — and only its own.** It used to print "Uninstall complete. artifacts/ preserved." while leaving `.kiro/.bak/` behind, which also kept `.kiro/` from being pruned. Uninstall now deletes backups whose content Vespyr produced: generated agent configs (`_vespyr` marker), legacy generated Markdown agents, a steering document byte-identical to the canonical template, and skills backups that are only a copy of the core skills. A backup of the owner's own file — a hand-written steering doc, a custom skills directory — is kept and reported (`Kept N backup entries in .kiro/.bak`), so "complete" is no longer printed over someone else's data. Trade-off, stated: a backup of a generated agent you edited by hand still carries the marker, so it is treated as Vespyr output and removed.
- **Edited generated agents are no longer lost.** `.kiro/agents/*.json` carries a checksum inside `_vespyr`. Reinstall compares it: output that is untouched since generation (a stale persona from an older version) is replaced silently, while a generated file edited by hand is copied to `.kiro/.bak/` before regeneration. Hand-written agents are skipped as before, so they are never overwritten and never backed up.

### Harness selection now gates root docs (2026-11-10)
- **A Kiro-only install shipped a `CLAUDE.md`.** The doc sync rewrote `.agents/` → `.claude/` for every install regardless of selection, so the file pointed at a `.claude/` directory that never existed. `performSyncDocs` now passes the installed harness list (`--harnesses=`) and `sync-entry-points.js` skips the Claude target when Claude is not installed. `update` and `reconfigure` also drop a stale `CLAUDE.md` once the harness is gone, keeping the content check that protects hand-written files.

---

## [2.0.12] - 2026-10-16

### `/grill-me` went back to being a conversation (2026-10-15)
- **The skill had turned into an audit instrument.** Its stated purpose was a thinking tool, and it had grown a checklist of eight moves, a decision ledger, a coverage gate, and a 130-line reference file. It now states the mechanism instead — *do not accept the first answer, follow each thread until it holds or breaks* — and carries seven questions an agreeable interviewer skips, one sharp probe each. The boundaries that make it usable (some questions cannot be answered by talking, count rounds not questions, you can be the sycophant) are unchanged. 133 lines, and it writes nothing.
- **The eight-move frame had quietly dropped the original's escape hatch.** The first committed version was a 7-branch decision tree plus branch 8, "Open floor — what haven't we covered?" A later rewrite replaced it with eight closed branches and deleted Open floor and Success criteria outright. The new list declares its own incompleteness and says to name and drill anything that fits none of it, so the frame can no longer read as a completeness claim.
- **The gate was deleted rather than left as dead weight.** `critique_session_check.js` keeps its elicitation branch. The grill-me branch was removed after checking three things: it had never been committed, nothing invoked it, and nothing in the repo read a grill-me record. An implementation with no producer is the same defect as a documented gate with no implementation. *Not claimed:* this removes no verified coverage — the branch was never runnable in practice.
- **Two capabilities restored after independent review, not silently dropped.** A contradiction scan before closing ("an interview that ends with two answers that cannot both be true has not finished; it has stopped"), and a worked non-software instantiation so the skill's domain-generality claim is demonstrated rather than asserted. Both are proven by revert: deleting them fails exactly two tests.

### The canonical templates were silently reverting root documents (2026-10-15)
- **Running the doc sync undid unrelated corrections.** `AGENTS.md.canonical` and `agent.md.canonical` are the sources `--sync-docs` regenerates `AGENTS.md`, `agent.md`, and `CLAUDE.md` from. They had fallen behind the hand-edited root files, so syncing reverted the `complete`-does-not-advance-the-phase lesson and the `/legal-safety-audit` entry. Both are restored in the canonical; the sync is now safe to run. The root docs and their source agree.
- **Documentation that the deletion made false was corrected, not left standing.** `point-coverage.md` no longer names grill-me as an interview surface or links a deleted file; `product-manager.md` no longer promises that grill-me saves decisions to `active-decisions.md` — the caller captures what the grill surfaced; the surviving "eight moves" claims in `README.md`, `AGENTS.md`, `agent.md`, `CLAUDE.md`, both Guides, `QUICK-REFERENCE.md`, `workflow.md`, `skills.md`, and the skill catalog are updated. The `[2.0.7]` entry below is left as written, because a changelog records what was true at the time.

### `/sprint-status` was deleted — 41 skills became 40 (2026-10-16)
- **It rendered a file nobody read.** `sprint-status.yaml` is auto-generated from `pipeline-state.json`, which `/status` reads directly — so the skill added a hop and lost information. Its one unique table (stories) rendered a **commented template** that has never held a row. The skill itself said `/status` "is a superset". Deleted from all ten surfaces it touched, including a permission entry in `opencode.json.template` and an eval benchmark. The YAML file stays: it is a readable mirror, and the orchestrator still syncs it.
- **`/phase` kept its one irreplaceable capability and dropped the rest.** `set-phase` is the only phase-switch in the system; its display half was a subset of `/status`, rendered from the same file in a different shape. Two renderings of one source drift and a reader cannot tell which is current.
- **A count claim that had gone stale in four documents.** "41 curated skills" survived in `README.md`, `.agents/skills.md` (twice), and both Guides. `opencode.json.template` was also missing a permission entry for `/legal-safety-audit`, and `QUICK-REFERENCE.md` had never listed `/shut-up` at all — a curated skill absent from the card a user reads.

### `/create-skill` was rebuilt around the two things it lacked (2026-10-16)
- **It taught discipline and never taught proof.** The skill already had what neither reference implementation has — a deduplication step, a closed frontmatter key set, a real validator, a router contract. What it lacked was any way to know whether a skill *helps*: benchmarks were written and never run against a baseline. It now carries the with/without comparison, the trigger test with near-miss negatives, "generalise, don't overfit", and "read the transcript, not just the output".
- **Harness neutrality is now a rule, not an accident.** New reference: `.agents/skills/create-skill/references/harness-neutrality.md` — seven rules with the reasoning. The core one: **the body names capabilities, never tools.** `AskUserQuestion` resolves under Claude and points at nothing under OpenCode, where the tool is `question`. Frontmatter may name a product's tools — it is a declaration; the body must not depend on them. Also added: degrees of freedom (a narrow bridge needs guardrails, an open field does not), the three progressive-disclosure patterns, what not to include, naming rules, and the "explain the why" yellow flag on ALL-CAPS MUSTs.
- **Three of the seven rules are enforced, and the other four are recorded as unenforced.** `spec_check.js` now fails a body that names a harness tool, a command requiring a product binary, and a rule that asks the user while declaring no question tool. `compatibility` claiming a harness the skill cannot run on is **not** checked — it needs judgement, and a checker that pretends to verify portability is worse than one that says it cannot.

### Benchmarks can now measure the difference a skill makes (2026-10-16)
- **"Did the output contain X?" cannot tell you whether the skill did anything** — the agent produces output either way. A benchmark may now declare a `baseline`, and the runner executes the same prompt a second time without the skill and compares Tier-0, where the assertions live. The control does not enter the pass-rate denominator: it is evidence *about* a benchmark, not a benchmark.
- **Three states, and the middle one is the finding.** `discriminating` — the assertions hold with the skill and fail without it. `nonDiscriminating` — they hold **either way**, so they measure the output rather than the skill, and are reported by id. `inconclusive` — they fail even *with* the skill, so there was nothing to compare. The third was found while wiring the worked example, and reporting it as a clean zero would have read as "this baseline is pulling its weight" when the comparison was never possible.
- **Recorded limit:** the mock path compares two canned fixtures, so it exercises the mechanism and not the skill. A real comparison needs a real adapter, and the run says which it was.

### Four skills were corrected against their own claims (2026-10-16)
- **`/humanize`** listed "the 6 Core Pedagogical Principles" and then named five — dropping Bloom's Taxonomy, Spaced Repetition and Citations from `@shifu`'s canon and substituting two that are not in it. Its onboarding would have replaced a 16-key config with four invented keys. Its version-sync instruction named a field the second file did not have. Its anti-AI pass was stated twice, compressed and expanded.
- **`/shut-up`** permitted a destructive-command confirmation prompt while declaring no question tool — unenforceable in the one harness that reads the field. Rule 1 and the mandatory session-write rule were left unexplained; a correction to that is itself recorded, because the first version of it claimed the two did not overlap when they do, on `project-context.md`.
- **`/review`** had no Done-when and no Halt conditions, and documented the orphan-AC sweep as running at "`develop` step 07" when it runs at **step 06a**. The sweep's exit-2 case — which now also fires for a stories file with no `AC-###` at all — is named rather than left to read as a pass.
- **`/test`** gained the plan-conformance check its metric-validation line needs, and **`/legal-safety-audit`** declares the question tool its first step requires. `/legal-safety-audit` is the sharper case: guessing the region produces the wrong jurisdiction's documents, and the step was unenforceable.

### The security scanner stopped disclosing what it found (2026-10-16)
- **It echoed the matched value into text, JSON `detail`, and therefore into logs.** Now masked to a four-character prefix plus a length, with every credential-shaped run masked even when it is not the match; `--show-matches` is the opt-in for local debugging. A security tool that prints the secret it found has moved the leak rather than closed it.
- **Root credential files were dropped and the scan returned `clean — 0 findings`.** `.npmrc`, `.env`, `.env.local`, `.npmignore`, `index.js` and `.gitignore` are now in scope, and `INJ-SECRET` gained `npm_` registry tokens and the `_authToken=` form — the scope fix alone would have moved the hole, because a reachable `.npmrc` then matched no rule. Declared excluded trees now print by name and count in text mode, which the spec had promised and the binary did not do.
- **Both frozen baselines were regenerated, and the regen is marked `OWNER CONFIRMATION PENDING`.** A human-reviewed re-baseline performed by an agent is a bypassed control, and saying so is better than a clean hash nobody reviewed.

### Two new gates, and one that got a real field extractor (2026-10-16)
- **`teaching_artifact_check.js`** — `/teach-me` and `/craft-lesson` had a Done-when contract and nothing checked any of it. Checks Bloom's tier tags on objective lines, takeaway anchors, the six declared sections, and citations that resolve. `/craft-lesson`'s Phase 4 approval loop is **not** checkable — a script cannot see a pause — and the gate says so rather than implying otherwise.
- **`analyze_data_check.js`** — `/analyze-data` referenced neither of its own templates while `/design` and `/iterate` both did, and wrote to `data-analysis-report.md`, a path **nothing read**, while the template header, the iteration backlog, the results template and the contracts all consume `analytics-insights.md`. Three confirmation rounds found a crash on the templates' own conditional headings, an action map satisfied by empty labels, a target rule that accepted `Q3 2026`, and a header-only table that skipped the access check it exists to perform.
- **`validation_record_check.js`** learned to read the `Signal` field instead of the whole body. The confound rule had been satisfied by the word `paid` in a Test line, and a record with the field deleted passed whenever the Verdict prose carried both directions.

### Security (2026-10-17)

- **INJ-SECRET missed 23-56% of random-shaped credentials** (@security-engineer, blind run 16): the
  rule measured the window-MINIMUM entropy, so one repeated character anywhere suppressed the whole
  credential. Fixed twice over: the statistic is now the window MAXIMUM **of the body after a bounded
  strip** of the pattern's own fixed prefixes — the old greedy strip ate the leading letter run of the
  secret body itself, which made the verdict depend on body composition and order (a model of it agreed
    with the scanner on 61/61 tokens). Detection measured 99-100/100 per seeded branch; negatives and
    order invariance enforced by a new seeded property test (`tests/test_inj_secret_detection.test.js`).
- **The same change introduced a FALSE-POSITIVE class, and it is disclosed rather than left
  unmentioned**: the maximum-window statistic is more sensitive AND more eager, so credential-SHAPED
  PLACEHOLDERS whose value merely contains varied characters are now reported. Measured on 2026-10-22 by
  FOUR independent seats, each on its own corpus of realistic placeholders: 2/24, 7/13, 18/25 and
  21/25 reported — a span of 8% to 84%, and a property of the corpus rather than of the rule. The consequence is the part that
  matters: the only remedy is a per-FILE allowlist entry, and silencing a placeholder in a file also
  silences a live key in that file. The owner's ruling covered the MISS rate, not this class, so it is an
  open owner item and not folded into the accepted residual.
- **The launch gate shipped records that declined to ship**: a go/no-go verdict was read from the FIRST
  decision line, so a genuine NO-GO later in the record was ignored when an earlier line said GO.
  Verdict is now **any-NO-GO-wins**, conflicts are named, and the unedited option menu fails closed.
- **The rollback-owner check accepted "must NOT page @devops-engineer"**: a negation-governed mention
  no longer counts, and the failure message names the remedy.
- The FAULT-5 message, the spec's entropy note and the fail-closed sentence now state what the code
  does — three claims corrected after seats measured otherwise.
- Two test fixtures that spelled credential-shaped literals now assemble them at runtime
  (`tests/cli/cli-init.test.js` and `tests/test_memory_fixes.test.js`); one of them, the
  `tests/cli/cli-init.test.js` canary, is now measurable — with the quotes that let INJ-SECRET's keyword
  branch match it at all, and without the greedy strip that ate its prefix and dropped the remainder
  below the entropy threshold.

### A maintenance lane that cannot touch the product pipeline (2026-10-21)
- **Two new skills run engine maintenance outside the product phases.** `/maintenance-plan` drafts one source-linked, revision-bound plan for an already approved maintenance run; `/maintenance-execute` executes exactly one owner-authorized plan revision and captures revision-bound evidence. The lane is internal to the engine: it is not a product phase, it never advances or completes the trial-to-paid product phase, and it never writes product pipeline state, product memory, or product session state. `.agents/references/phase-table.md` is unchanged — the lane has no phase row.
- **The run state lives outside the repository, and the helper fails closed.** Every command takes an absolute external `--state-root` that must be a canonical, non-symlink, owner-only directory disjoint from the checkout. A rejected root stops the run. The lane never falls back to product state, never generates a run ID for the caller, and never reuses a session directory.
- **A recorded claim is not authentication.** Plan drafts, technical review, and owner authorization are stored as events carrying an evidence reference plus the labels `claimStatus: recorded-claim` and `authentication: not-cryptographically-verified`. A checker that passes and a status that looks complete are evidence about a record — neither is a gate-green verdict, and neither resolves an open owner decision.
- **Also done:** the skill catalog and the install manifest ARE regenerated for these two skills, and the checks are green — `spec_check.js` passes all 42 skills, `bin/cli.js verify` verifies every manifest file, and the full test suite passes. The documentation registers the skills; the generators and the manifest are regenerated by the same change.

---

## [2.0.11] - 2026-09-30

### New skill: legal-safety-audit (2026-09-30)
- **A compliance safety net for your app, in one command.** New `/legal-safety-audit` skill runs a two-phase legal-risk sweep so an app is less likely to get sued. Phase A drafts the 7 documents an app needs (privacy policy, terms of service, refund policy, cookie policy, consent banner, business details, email footer); Phase B audits the running app across 13 checks — consent, data minimization, third-party SDKs, dark patterns, hidden fees, fake reviews, unsupported claims, accessibility (alt text, contrast, keyboard), kids-data consent, and data-deletion — and proposes fixes. It resolves the user's region first, tests each check for applicability before running it, and produces one consolidated report. It orchestrates existing agents (`@technical-writer`, `@security-engineer`, `@product-designer`, `@ux-researcher`, `@code-reviewer`) rather than re-implementing their expertise, and it produces drafts and flags — never legal advice. This brings the curated skill count to **41**.

### Acceptance criteria are now depth-gated, not depth-advised (2026-09-30)
- **Your PRD and user stories now fail the build when acceptance criteria point at nothing.** This is the change most likely to surface a problem you would otherwise have found in QA. Four rules are enforced by `template_conformance.js`: every story carries a self-audit covering 16 risk categories, where each line resolves to a criterion that story actually writes or a concrete reason it does not apply; every feature carries a state model listing the entity's states and transitions, where each transition marked illegal names a real criterion; in reverse mode every criterion is tagged `[prototype L-NN]` (witnessed in the prototype) or `[derived]` (reasoned to complete coverage); and every ledger row marked `[DEFERRED TO SPEC]` is answered by a named criterion. Previously a checklist entry could point at a criterion that did not exist, and nothing noticed.
- **Four risk categories added, each for a stated reason.** Write ordering, clock/time, degraded capability, and observability join the existing 12. `/test` was already asking "what breaks if things happen out of order" and "…delayed?" with nowhere upstream to record the answer, so that risk could only ever land downstream. Observability had no home at all. Undo, migration, and multi-tenancy were considered and deliberately declined — no evidence justified them, and padding the list breeds checkbox-marking.
- **Three reasoning smells print as warnings and never block.** A story marking 13+ of 16 categories N/A, the same N/A wording reused across 3+ stories, or every story carrying an identical criterion count. The instructions always said a human should challenge thin reasoning and nothing ever asked one to; these are that ask, mechanised. They are warnings because they mark reasoning worth a second look, not because they define correctness.
- **The criterion count is still not a target.** The gate never counts your criteria and sets no ratio between happy/unhappy/edge. A simple story with one criterion still passes; a deep one still passes. The `/design` enrichment pass recommendation is downgraded from "strongly recommended, the first pass is a skeleton" to optional, because depth is now decided during design rather than handed downstream.
- **Four independent audits found 15 holes in the first implementation, all now closed and covered by tests.** The most serious: the state-model and deferred-evidence columns were checked with a text pattern, so a criterion named but never written passed. Also: a story whose metadata used any layout other than `- **Story ID:**` was never validated at all while the gate still reported clean; and a table-column lookup matched "Statement" while looking for "Status", silently switching off the whole deferred-evidence rule.
- **Documentation that the gate rejected was corrected, not the gate weakened.** A claim that the gate "does not require a minimum number of ACs" was false — a pre-existing document-level AC-H/AC-U/AC-E floor exists. The floor was kept and the documentation corrected, because deleting an existing rule to make prose true is the wrong reason to change a rule. The canonical template also referenced four criteria it never wrote, so following it verbatim produced a document pointing at nothing.

### A mock eval run is no longer graded as a quality gate (2026-09-30)
- **`npm run eval` can now exit 0.** It could not before, ever: it runs with no model, and the recorded mock baseline itself contains 104 failures. A gate that can never pass is a gate people learn to ignore, which is how the harness and its baselines drifted unnoticed. A mock run now exits 0 unless a suite is malformed or something that used to pass stopped passing — the two things a mock run can honestly know. A real-adapter run is unchanged and still fails on any benchmark failure.
- **The 26.4% pass rate was measuring the stub, not your skills.** Only 18 of 148 benchmarks declare a mock output; the other 130 are scored against an explicit "Unmeasured fixture response" string, and adversarial traps get a stub deliberately built with no verdict. The harness documentation already said a red fixture run is expected — the code disagreed with it. The run now prints the real split, so it cannot be mistaken for a quality measurement.
- **Adding benchmarks no longer looks like a regression.** A rate is a ratio, and a ratio means nothing across different denominators: adding 5 failing benchmarks to a 143-benchmark set moved 27.3% → 26.4% with the pass count identical, and was reported as a 0.9% regression. Regression detection is now per-benchmark ("was PASS, now FAIL"), which needs no denominator. Deleting a failing benchmark is also now flagged, since removing evidence previously looked like an improvement.
- **Not claimed:** no benchmark verdicts were changed and no eval baseline was re-recorded. The failures are still shown; they are simply no longer presented as quality regressions when no model ran. Measuring actual skill quality still requires a real adapter.

### Migration scripts can no longer report success while doing nothing (2026-09-30)
- **A migration that could not find its edit location used to print "OK" and count itself as done.** `String.replace` returns the original string unchanged when the search text is absent, so the file was rewritten byte-identical while the script reported success. Demonstrated: an agent file missing its anchor produced "Added Socratic Stance to 1 agent(s)" with an identical SHA-256 before and after. Five scripts could do this. All now fail loudly, leave the file untouched, and exit non-zero so CI can tell "migrated" from "did nothing and said so". The anchor must also be unambiguous — picking between two identical headings is a coin flip whose wrong answer stays invisible until someone reads the whole file.

### Clearer names for the prototype hash (2026-09-30)
- **"Freeze witness" and "import witness" are now "prototype baseline hash" and "import baseline hash".** "Witness" was doing three unrelated jobs at once, including two different commands both called "witness check". The distinction between the two prototype hashes moved out of the name and into a plain sentence, because that is what it is: the same mechanism recording a different strength of promise. The unrelated memory integrity checker is now `memory_check.js`. The ordinary English phrase "witnessed in the prototype" is unchanged.

### Skill consistency & structural body checks (2026-09-30)
- **Skills are now checked for structure, not just frontmatter.** Every `SKILL.md` file was read in full. That found 20 step files that existed but were unreachable from their skill, 2 links to files that did not exist, 8 skills with no top-level heading, one skill referenced but never created, a code fence that swallowed the rest of a file, and 4 stale harness references — every one of which passed the previous frontmatter-only check. `spec_check.js` now gates on body structure.
- **Two new failures to be aware of:** an unbalanced code fence, and a box-drawing character outside a fence. The second will fail a legitimate low-fidelity wireframe that is not wrapped in a code block. That is the intended reading, but it is a behaviour change and is called out rather than left to be discovered later.
- **Descriptions now say when to use a skill, not just what it does** (27 rewritten), 12 router skills are marked, and `humanize` was split from 571 to 202 lines so its pattern list is readable.
- **Known gap, stated rather than implied:** 40 of 41 skills have a benchmark asserting something about that skill. `grill-me` has none — its 15 sycophancy traps test the behaviour, not `grill-me`'s own contract. Not fixed.

### Security baseline re-pinned; 9 masked findings individually verified (2026-09-30)
- **A drifted hash had been masking 9 security findings since 2026-08-25.** A single comment line added to the scanner meant neither baseline re-pinned, and the fail-closed drift gate was hiding them. Verified unreviewed rather than unsound: the comment-stripped source hash is identical across both revisions and a full scan produces byte-identical output. Each of the 9 findings was then verified individually before being absorbed into the baseline — 8 matched false-positive classes the rule itself declares, and 1 is a genuine rule-metadata gap in the detector.
- **One absorbed entry was corrected for a real weakness.** The detector matches findings on line number *before* content, so a payload later written onto an already-known line would be silently treated as known. That entry now matches on content only. **The underlying weakness remains in the other entries** and is recorded as an open follow-up rather than fixed here, because changing the match key re-baselines everything and deserves its own review.

### Agent capability hardening & honesty fixes (2026-09-29)
- **Research agents tell the truth about what an AI can do.** `@user-researcher` and `@ux-researcher` no longer imply they run interviews or usability tests with real people. They now own two honest jobs: preparing the interview guides, screeners, and test kits for a human to run, and analyzing the notes/results the human brings back into personas and reports. Findings are tagged by source (expert review vs. real session), and inventing quotes or participant counts is banned.
- **Plain language is the default everywhere, including chat.** DNA 8 now explicitly governs every ordinary reply to the owner, not just formal reports — unavoidable technical terms are translated in-line the first time they appear, and if the owner has to ask for plain language the default has already failed. This ships in the rulebook every install generates.
- **New installs carry owner preferences from day one.** A fresh `project-context.md` now includes an `[OWNER PREFERENCES]` section (seeded with the plain-language default), and `@memory-controller` surfaces it at the start of every session so agents honor standing preferences without being reminded. A new `set-preference` command adds/updates/removes preferences safely instead of hand-editing.
- **Single owners for previously-orphaned capabilities.** Cloud-cost/FinOps now belongs to `@devops-engineer`; dependency/supply-chain review belongs to `@security-engineer`; in-product microcopy/UX writing belongs to `@product-designer`. Overlapping claims now cross-reference the one owner.
- **AI features get a real, blocking quality gate.** `@qa-engineer` now wires the existing `tools/eval/baseline.js` regression detector to a project's own AI feature as a blocking release gate (build golden set → pin baseline → block on quality drop/token inflation → prove the gate can fail), and `@ml-ai-ops` shares the same pinned baseline so pre-ship and deploy-time checks cannot disagree. Unwired semantic/shadow-judge checks are labeled honestly as review triggers, not enforced gates.
- **`@ml-ai-ops` brought up to standard.** Restored its full identity block and added the Decision Tree, Workflow Position, and Failure Modes sections its peers have.
- **Every reasoning agent activates its mentors by name.** Generic "what would my mentors challenge here?" lines were replaced with each declared mentor and the specific lens they bring; non-specific mentors (e.g. "OWASP contributors") were replaced with named practitioners.
- **`@memory-controller` recovers corrupted memory.** A corrupted or merge-conflicted memory file is now quarantined and rebuilt (keep-both-and-dedupe for merge conflicts, then backup, archive, or a fresh file with a logged data-loss note) instead of being silently overwritten.
- **`@security-engineer` hardened to principal level.** Added AI application-security auditing (prompt injection, jailbreak, tool-call exfiltration, RAG poisoning, agent-autonomy limits), deeper authn/authz (session fixation, JWT algorithm confusion, IDOR/BOLA), the full injection/SSRF/deserialization/XXE families, cryptography review, CVSS v3.1 scoring with remediation SLAs, secure-SDLC touchpoints, incident-response/disclosure handling, browser security headers + clickjacking, the scanner's fail-closed exit-code contract, and new-findings-only baseline-drift discipline — all grounded in the real `security-scan.js` and `evals/security/` corpus.
- **Security stays audit-only but fast.** `@security-engineer` keeps no write access (separation of duties preserved), but now hands `@developer` a ready-to-apply fix spec (exact location, precise change, required regression test, verification command) so fixes move immediately; the finding closes only on the auditor's re-audit, not the developer's assertion.


- Prototyping in `/design` now supports two dedicated tracks: **static HTML** (lightweight exploration with Tailwind CDN and design tokens, without needing React or linter setup) and **component code** (engineering-ready Next.js components with strict design-system lint enforcement).
- **Reverse-PRD from your own prototype (imported sub-track).** Reverse mode (`/design`, prototype-first) now has two sub-tracks. The existing **generated** track turns a Vespyr-built prototype into a PRD. The new **imported** track lets you bring a prototype you built elsewhere — Figma export, Google Stitch, or hand-coded HTML for pixel-perfect fidelity — by dropping it into `artifacts/input/prototype/` (the installer now scaffolds this folder). Because there is no upstream product-manager flow, the SPEC.md kernel is reverse-derived from the prototype instead of being required up front. Everything downstream is identical: the same Evidence Ledger, the same PRD synthesis loop, and the same parity gate — so an imported prototype is held to the same evidence-traceability bar as a generated one. The imported file is fingerprinted on arrival with an **import baseline hash** (a hash tamper-check); note this proves the imported file is unchanged, not that it still matches the design tool it came from — keeping the imported copy in sync with Figma/Stitch is a human responsibility the engine cannot detect.
- Your explicit choice of prototype track is always respected; project detection never overrides what you ask for.
- Prototype review is now an explicit collaboration milestone: `@product-designer` and `@tech-lead` review visual fidelity, state coverage (empty, populated, error), design tokens, and technical feasibility before downstream synthesis or engineering handoff. Handing off an unreviewed prototype is blocked until both sign off.
- Requirements and user stories generated from prototypes or ideas now strictly preserve complete standard structures — partial summaries or flat story lists that omit acceptance criteria can no longer pass quality checks.
- New `npm run setup:hooks` command configures an automated pre-commit check to ensure code changes pass the full test suite before committing.

### Native language controls (2026-09-24)
- Chat always follows the language you use; only generated artifacts use a fixed, configurable language.
- `vespyr lang` shows or changes that language, accepts common aliases, and lists supported choices.
- Fresh installs and reconfiguration can select the artifact language interactively or with `--language-artifacts`; updates preserve the current choice.
- CLI subcommands now provide focused help, and the active artifact language stays synchronized with the project context.

### Rulings + gate boundary fixes (2026-09-23)
- Owner rulings executed: the "missing parity report = proceed" witness rule is ratified (report-deletion-after-freeze guard filed as open defect D3); the reverse-mode PRD scoring weights are ratified at their current values with the rationale on record, and re-checking them against real data is now a required step of the pending A8 comparison.
- Plain-language scope extended to every document the engine writes, in any language the owner chooses (DNA 7).
- Coverage-gate boundaries hardened after the roundtable probes: evidence references now share one grammar implementation with the parity checker (outside paths, parent-directory escapes, and empty identifiers all rejected), and the fidelity check resolves every evidence reference — dead paths and reference-less "implemented" rows now fail the gate.

### Owner-readable results (DNA 8, 2026-09-23)
- Roundtable verdicts, review summaries, and decision asks must now open with one plain sentence, state findings as consequences, and present decisions as linked briefs with options and a recommendation — machine gate markers always get a human translation, links replace bare citations, and anything that needs the repo open to decode gets rewritten.

### Design UI stack gate (2026-09-23)
- When no stack preference is recorded, `/design` now detects shadcn/Tailwind intent from project evidence first and asks only when it can't tell; a chosen shadcn stack offers to install the shadcn MCP server (opt-in) and enforces the design-system guideline with `@shadcn/lint` — zero `shadcn/*` violations before any design gate.

### Implementation Coverage Contract (2026-09-22)
- `/develop` gained a fidelity review before QA: an orphan-AC sweep fails the build on any acceptance criterion with no implementation reference, and a coverage report maps every AC to code/test evidence with owner-dated deferrals capped at qa-signoff.
- The 10 detail classes are audited as implemented or explicitly deferred before quality gates run; a missing class fails the gate.
- `/test` failure summaries list orphan ACs, and qa-signoff cites the sweep's output.
- The requirements-to-implementation rubric was hardened against pattern-stuffing and lorem outputs (RTI-4 + named anti-gaming tests).
- Full automated suite passing (547 tests).

### Prototype-First Reverse Mode (2026-09-22)
- `/design` now runs reverse (prototype-first): a frozen prototype becomes an evidence-anchored PRD through the same interactive loop as the traditional flow — never a one-shot generation.
- Every requirement statement carries a `path#id` evidence anchor; unsupported statements stay `[OPEN]` for the owner instead of being invented.
- A mechanical parity gate counts ghosts, orphans, grounding, and 10-class detail coverage, and stamps a freeze witness — if the prototype changes afterwards, the scope gate blocks until a formal Spike Rollback re-extracts and re-witnesses.
- Stale, broken, or partial freeze witnesses halt every design mode loudly; a deleted or stubbed checker cannot fail silently.
- Evidence-anchored PRD criteria (PRD-5/PRD-6) added to the PRD rubric, labeled fixture-tier.
- Governance: the Freeze Boundary and Rule of Any One are now swarm-wide guardrails; contract shifts without `[DELTA-NN]`/`AC-E*` entries and untokenized UI values are rejected in review; the 2-Tier Iteration Filter lives in the developer guidelines.
- Full automated suite passing (526 tests).

### Smarter Routing & Reliable Skill Gating (2026-09-21)
- Roundtable panels always seat at least two participants — a one-person debate, which can't be scored, can no longer be routed.
- Topic routing got sharper: everyday word forms now match (`deployed`, `shipped`, `launched`, `OAuth`), "review" topics reach the code reviewer, and phrases like "author" or "authority" no longer pull in a security agent by accident.
- Unattended topics fall back to a default two-person panel instead of routing empty.
- Skill scope gates are session-aware: a lock left behind by a previous session can no longer silently unlock a skill, cross-process locks expire after 15 minutes (re-lock to continue), and locks work immediately on a fresh install.
- A broken routing configuration fails fast with a clear error instead of producing nonsense panels.
- `npm run lint` now checks every entry point, not only the first file.
- Full automated suite passing (501 tests).

### Evolutionary Design & Dual Quality Architecture (2026-09-16)
- Engineering builds the simplest design that works: speculative frameworks and unused abstractions are rejected before they get written.
- Refactoring is continuous and only under green tests; deferred "cleanup" sprints are gone.
- Deterministic code and AI features get separate quality bars: AI features require an evaluation dataset and a baseline before model work starts, and prompt or model changes can't merge without benchmark numbers.
- Tests assert observable behavior instead of internal mocks; every external integration ships with automated failure tests (timeouts, rate limits, server errors).
- Model API calls time out automatically (30s), so a hung provider can't stall an evaluation.

---

## [2.0.10] - 2026-09-10

### Parallel sessions & worktrees
- Setting up a second working copy is now all-or-nothing — a failed setup rolls back completely instead of leaving a half-created worktree.
- The parallel-session offer no longer triggers on its own.
- New `worktree clean` command removes idle working copies.

### Session summaries & maintenance
- The rolling session summary no longer truncates: decisions, next step, and blockers always show the latest entry.
- Update backups live in one place, and deprecated files are pruned automatically on install and update with backups preserved.

### Better panels, auditable debates
- Panels automatically seat the right specialists for the topic — for example, the ML engineer joins eval/prompt/serving topics, where previously such a topic could run without one.
- Debates show the actual back-and-forth between agents; every position must be challenged, the debate is scored automatically, and panel state survives context compaction.
- One verdict vocabulary everywhere: GO / RESHAPE / NO-GO for proposals, CONFIRMED / PARTIAL / FALSIFIED for claims — older records still read correctly.
- Engine commands are stricter: invalid skill or step commands error instead of silently passing; memory writes scrub secrets and injection payloads; state updates are crash-safe.

### Design system
- Design requests start with a taste interview and a two-axis style decision (product context × craft style) before any output is produced.
- Generic AI-look output — navy darks, blue-violet gradients, cookie-cutter hero layouts — is rejected by default; every design must name its one differentiator.
- Agency mode unlocks launch-grade visuals (WebGL, scroll choreography) with performance budgets and reduced-motion fallbacks.
- Game-idea skills removed for now; they are planned to return as a dedicated track.

---

## [2.0.9] - 2026-09-04

### Concise specifications by default
- PRDs, epics, features, and user stories must be short and direct — filler and convoluted phrasing are prohibited.
- Jargon is explained in plain English inside the document.
- Templates updated to the concise contract: a 1–3 sentence business requirement, a compact technical contract, and terse Given/When/Then criteria covering happy, unhappy, and edge cases.

---

## [2.0.8] - 2026-09-03

### Readable documents
- Structured data renders as real Markdown tables; diagrams use Mermaid; ASCII is reserved for wireframes, charts, and terminal output.

### One decision vocabulary
- PASS / PIVOT / KILL collapsed into GO / RESHAPE / NO-GO with a required timing axis (NOW / GATED / NEXT-CYCLE / NEVER); old records remain readable.

### Smaller, cleaner install
- Package cut from 427 to 370 files (723KB → 680KB): development-only content, security-test fixtures, and live session state no longer ship to users.

### Reliability & safety
- Injected memory is labeled as passive data and capped under 1,000 tokens; memory writes are serialized with locking; failed pipeline transitions leave state untouched.
- Windows CI coverage across Node 18/20/22; fixes for the Windows installer, CRLF parsing, and stuck locks.

---

## [2.0.7] - 2026-08-24

### Honest agents
- Agents push back on flawed premises instead of agreeing, never produce plans for rejected ideas, and challenge vanity features with a mandatory three-question check.

### Two kinds of verdicts
- Proposals get an explicit proceed / redirect / abandon verdict; claims about existing state get CONFIRMED / PARTIAL / FALSIFIED — so rejecting a claim can't be misread as killing the idea.

### Auditable multi-agent debates
- Roundtables must render the visible dialogue between agents; panelists defend positions with evidence or concede explicitly.

### One memory system
- Memory consolidated into a handful of purpose-built files with an always-current rolling summary; legacy note directories and dead memory paths removed.

### Security built in
- `vespyr verify` checks install integrity fail-closed; `vespyr audit` scans for secrets and injection payloads, with red-team fixtures and security checks running in CI; unexpected changes to engine files are flagged.

### Evaluation harness
- `vespyr-eval` ships rubric-driven suites, test fixtures, and a CLI, including an adversarial trap suite.

### Stronger questioning, less assuming
- `/grill-me` runs eight universal interrogation moves against any subject; agents escalate from silent checks to clarifying questions, up to a full interrogation at commitment gates.

### Test & CLI hardening
- One runner covers every test suite (146 tests across 14 files, up from 103 across 3).
- `/shut-up` silent-execution skill; previously dead install flags (`--project-name`, `--user-nickname`, `--stack`) now work; custom agent declarations via manifest.

---

## [2.0.6] - 2026-08-14

### Security & integrity
- `vespyr audit` scanner with clear exit codes, entropy-based secret detection, and a red-team attack-fixture corpus checked in CI.
- Trust boundaries formalized: injected or external content is treated as data, never instructions.
- Script execution is allowlist-by-default, with tarball path-traversal and symlink-escape guards.

### Harness neutrality
- Skills no longer reference roles that don't exist; delegation is phrased by capability with explicit fallbacks when a harness has no subagents — identical behavior across all supported harnesses.

### Simplified roster
- Squad and `/delegate` features removed; the agent roster standardized at 20 personas; documentation regenerates from a single source; unverifiable cost claims removed.
- Kiro steering documents are generated automatically during install.

---

## [2.0.5] - 2026-08-07

### Added
- Kiro harness support — steering document and skills symlink configured by the installer.
- Root documentation (`AGENTS.md`, `CLAUDE.md`, `agent.md`) regenerated from a single canonical source.
- Stage-aware roles expanded for `/round-table`.
- CLI test coverage for the new install and scaffolding flows.

### Changed
- Install wizard reworked for harness selection, docs sync, and validation.

---

## [2.0.4] - 2026-08-05

### Added
- Automated skill-metadata validation against the agentskills.io spec, enforced in CI.

### Changed
- Skill metadata standardized repo-wide; package version bumped to 2.0.4.

---

## [2.0.3] - 2026-08-05

### Added
- Guards against premature conclusions and premature stage transitions: empirical verification required before advancing.

### Removed
- Legacy template command files.

---

## [2.0.2] - 2026-08-04

### Added
- New channeled mentors: Elon Musk and Steve Jobs for `@founder`; Frank Thomas, Ollie Johnston, and Jony Ive for `@product-designer`; a growth-marketing playbook enrichment for `@growth-marketer`.

### Changed
- Clarified product and marketing co-ownership between `@product-manager` and `@growth-marketer`.

---

## [2.0.1] - 2026-08-03

### Added
- `/motion` skill — motion research → motion specification → implementation handoff for animation-significant products, with a simulation harness and evals. Domain knowledge loads only when motion is in scope, keeping agent startup light.

### Changed
- `@shifu` handbooks must be full-length student textbooks, never condensed cheatsheets.

---

## [2.0.0] - 2026-07-13

### Added
- Phase 0 foundation and the v2.0 upgrade.
- Skills restructured into small step-based workflows with routers (`develop`, `validate-idea`, `retro`, `design`, `launch`), plus create/edit/validate modes for design and validation.
- Spec-kernel pattern: a compact five-field spec core (Why / Capabilities / Constraints / Non-goals / Success signal) with typed companion documents; visual design specs generated as HTML.
- Sprint dashboard with human-readable state and ASCII CLI views.
- Decision trees, failure modes, and escalation rules for domain agents; a 15-item false-positive guard in the code reviewer; method libraries (100 elicitation, 61 brainstorming, 31 validation patterns).

> **Correction (2026-09-24):** an earlier v2.0.0 entry listed "Loop engineering: `/goal` primitives, automated heartbeats, and persistent loop state" as shipped. That was inaccurate — loop engineering was never built (no `/goal` command, `@goal-verifier`, automation/heartbeat scripts, or `loop-state.json` exist on disk). It remains planned for a future release; see `artifacts/docs/strategy/development-plan/07-phase-6-loop-engineering.md`. The line has been removed from this entry.
- Pipeline enforcement: phase validation at start, completion logging at shutdown.

### Changed
- Development docs restructured into a versioned, phase-based planning framework.
- Skill files rewritten as compact routers (279 → 56, 299 → 38, 302 → 45 lines).
- Pipeline state moved to YAML as the source of truth.

---

## [1.7.3] - 2026-06-29

### Added
- Plan for migrating agent personas to OpenClaw skills.
- Orchestrator CLI documentation with dashboards and an extended Definition of Done.

### Changed
- Adoption plan versions and effort estimates updated to v2.x.

---

## [1.7.2] - 2026-06-25

### Changed
- General bugfixes and README updates.

---

## [1.7.1] - 2026-06-23

### Added
- Support for Hermes and OpenClaw harnesses in the installer.

### Changed
- Installations preserve user content across all 8 supported harnesses; copy-to-symlink migration support; repository URLs standardized.

---

## [1.7.0] - 2026-06-12

### Added
- Stage-aware `/round-table` skill.
- NPX installer with harness integration; surgical uninstall and reconfigure.
- Success-metrics builder for `@product-manager`.

---

## [1.6.0] - 2026-05-25

### Added
- `grill-me` and `help-me` skills; squad-based team presets; kanban protocol for development agents; hierarchical user stories with epic/feature sections and indented Gherkin criteria.

### Changed
- Pipeline state integrated into help-me flows; entry docs synchronized.

---

## [1.5.0] - 2026-05-22

### Added
- `@founder` integrated into the validation skills; open-question tracking; tone overrides for Socratic agents.

---

## [1.4.0] - 2026-05-20

### Added
- Telemetry and input-directory tracking in `init`; Socratic critical-inquiry system; README updates.

---

## [1.3.0] - 2026-05-20

### Added
- Skills renamed to short, memorable names; utility skills and streamlined agent configurations.

---

## [1.2.0] - 2026-05-20

### Added
- Expanded swarm capabilities and memory optimization; initial testing infrastructure.

---

## [1.1.0] - 2026-05-20

### Added
- Cleaned-up agent instructions with extracted reference guidelines and templates.

---

## [1.0.0] - 2026-05-18

### Added
- Initial release: 21 specialized agent personas, product-manager capabilities, and agent template configurations.
