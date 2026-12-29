---
description: Defines agent execution order, handoff contracts, and conflict resolution
version: "3.1"
last_updated: 2026-12-28
---

# Workflow Orchestration

This document defines the **agent execution graph**, handoff contracts between agents, and escalation paths for conflicts. It is the single source of truth for how agents collaborate.

---

## 1. Execution Graph

Agents execute in dependency order. An agent cannot start until its upstream agents have completed and produced the expected artifacts.

```
PHASE -1: VALIDATION
  ├── Product Track (validate-idea skill)
  │     └── @founder — Socratic diagnostic: stress-test idea before investing research/dev cycles
  │           │         Adapts by context: startup | company | personal
  │           │         Adapts by maturity: greenfield | brownfield
  │           │         Produces: artifacts/output/01-discovery/validation-brief.md (PROCEED/HOLD/REFRAME/STOP)
  │           │
  │           ├── PROCEED ───► Choose Entry Route:
  │           │           │
  │           │           ├── 1. Problem Exploration Route (unpack-problem skill)
  │           │           │      └── @product-manager, @user-researcher — 5 Whys, root cause, empathy & journey mapping, JTBD, HMW questions
  │           │           │            │         produces: problem-brief.md, jtbd-canvas.md
  │           │           │            ▼
  │           │           ├── 2. Idea Shaping Route (shape-up skill)
  │           │           │      └── @founder, @product-manager — 6-step context scan, intake structure, gap analysis, Socratic stress-test
  │           │           │            │         produces: shaped-brief.md
  │           │           │            ▼
  │           │           ├── 3. Brainstorming & Ideation (brainstorming skill)
  │           │           │      └── @product-manager, @founder — 60-method catalog (SCAMPER, 6 Hats, Starbursting, Reverse Brainstorming)
  │           │           │            │         produces: brainstorming-session.md, solution-concepts.md
  │           │           │            ▼
  │           │           └── 4. Direct Research Route (explore-idea skill)
  │           │                  └── @researcher, @user-researcher — market analysis, competitor landscape, user personas
  │           │                        │         produces: artifacts/output/01-discovery/idea-brief.md
  │           │                        ▼
  │           │                    PHASE 2: STRATEGY & SPEC DESIGN (design skill)
  │           │                      └── @product-manager, @product-designer — PRD, SPEC.md, user stories, screen states, design tokens
  │           │                            ▼
  │           │                        PHASE 5: DEVELOPMENT (develop skill)
  │           │
  │           ├── HOLD ──▶ Unblock the named evidence/condition before advancing
  │           │
  │           ├── REFRAME ──▶ Re-run Phase -1 with a revised approach
  │           │
  │           └── STOP ──▶ Drop the path. Brief records empirical proof. Save research cycles.
  │
```

### Prototype handoff edge

When a prototype is in scope, the strategy-to-development edge is:

`@product-designer + @tech-lead → prototype-collaboration.md → prototype_collab_gate.js verify → @tech-lead/@architect → @developer`

The direct designer-to-developer route is valid only when no prototype is in scope or the collaboration gate passes. A `static-html` prototype remains a vanilla implementation track; a `nextjs-component` prototype requires source components and the shadcn lint path.

---

## 1.5. Agent Operation Modes

Set the operation mode in `artifacts/memory/project-context.md`. Default is **semi-autonomous**.

| Mode | Human involvement | Best for |
|------|------------------|----------|
| **Autonomous** | None — agents run end-to-end without pausing | Low-risk tasks, well-understood patterns, iteration cycles, CI/CD pipelines |
| **Semi-autonomous** | Pauses at critical decision points only | Most work — balances speed with safety |
| **Manual** | Human collaborates at every step | High-risk decisions, unfamiliar domains, learning how agents work |

### Per-phase behavior

| Phase | Primary Skill | Autonomous | Semi-autonomous | Manual |
|-------|---------------|------------|----------------|--------|
| **-1: Validation** | `validate-idea` | Auto-generate validation brief from context. Auto-decide PROCEED/HOLD/REFRAME/STOP based on available evidence. | Run diagnostic questions interactively. **Pause for PROCEED/HOLD/REFRAME/STOP verdict.** | Full Socratic session. Every question interactive. Human confirms each answer before next. |
| **-0.5: Problem Exploration** | `unpack-problem` | Auto-unpack symptoms into root cause, empathy map, JTBD canvas, and HMW questions. | Run intake & 5 Whys analysis. **Pause for problem brief confirmation before ideation.** | Human co-explores problem space, empathy quadrants, and 5 Whys step-by-step. |
| **-0.2: Idea Shaping** | `shape-up` | Auto-structure raw concepts through 6-step intake, gap analysis, and stress testing. | Run intake & gap analysis. **Pause for decision alignment & shaped brief approval.** | Human collaborates interactively on every shaping step and gap resolution. |
| **0: Ideation & Brainstorming** | `brainstorming` | Auto-select top 3 methods from 60-method catalog and generate solution concepts. | Propose ideation methods. **Pause for human selection & concept review.** | Facilitate selected brainstorming method step-by-step with user. |
| **0-1: Discovery & Research** | `explore-idea` | All research agents run in parallel, auto-complete market, competitor, and user research. | Research runs autonomously. **Pause for human review at Phase 1→2 gate.** | Human reviews each research artifact before the next agent starts. |
| **2: Strategy** | `design` | Auto-generate PRD, specs, user stories. Reverse mode synthesizes the PRD from a frozen prototype via the Evidence Ledger. | Draft features. **Pause for human selection & feedback.** Finalize PRD/user stories. **Pause for human spec approval.** | Human co-writes requirements and specs with agents. |
| **3: Architecture (Optional)** | `develop` / `design` | Auto-generate ADRs if enabled. | **Optional Phase.** Pause to ask user: run `@architect` first or bypass directly to `@tech-lead`/`@developer`? | Human collaborates on ADRs if executed. |
| **4: Planning & Kanban** | `plan` / `kanban` | `@product-manager` auto-seeds Kanban board. `@tech-lead` auto-generates `execution-plan.md` task breakdown and estimates. | **Kanban & Planning.** `@product-manager` seeds the Kanban board. `@tech-lead` breaks down user stories into developer-centric tasks (1-4h, dependencies). **Pause for human approval of the execution plan.** | Human collaborates on task slicing, estimates, and reviews the Kanban board. |
| **5: Execution** | `develop` | Write code, auto-commit per task; step 6a runs the orphan-AC sweep + 10-class fidelity review before QA. | Write code autonomously. **Pause before destructive operations** (delete, migrate, refactor >100 lines). | Human reviews each task output before next task. |
| **Design Validation** | `design` | Auto-run usability review. | Auto-run. **Pause if critical usability issues found.** | Human participates in usability review. |
| **Quality Gates** | `review` / `test` | Auto-run all checks. Auto-fix low/medium issues. | Auto-run checks. **Pause on critical/high severity findings.** | Human reviews each quality report. |
| **6: Launch** | `launch` | **NEVER auto-deploy.** Always pauses for PROCEED/HOLD/STOP. | **Pause for human PROCEED/HOLD/STOP on deployment.** | Human drives launch sequence. |
| **7: Iteration** | `iterate` | Auto-prioritize and implement improvements. | Auto-implement. **Pause for prioritization review.** | Human reviews each iteration proposal. |
| **8: Documentation** | (cross-cutting) | Auto-update docs from code changes. | Auto-generate. **Pause for human review of user-facing docs.** | Human reviews documentation with agent support. |
| **9: Retrospective** | `retro` | Auto-generate retrospective report. | Auto-generate. **Pause for human review of action items.** | Human leads retrospective with agent support. |
| **Incident Response** | `incident` | Auto-mitigate (rollback, scale). **Pause before data-affecting fixes.** | **Pause for human triage decision.** Auto-mitigate after approval. | Human directs every remediation step. |

### Safety overrides (apply regardless of mode)

These actions **always require human approval**, even in autonomous mode:

1. **Deployment to production** — Phase 6 PROCEED/HOLD/STOP is never autonomous
2. **Data deletion or migration** — any operation that destroys or moves user data
3. **Security-critical changes** — auth flows, encryption, API key handling
4. **External API integrations** — connecting to third-party services
5. **Cost-incurring operations** — cloud resource provisioning, paid API calls
6. **Irreversible architectural decisions** — database schema changes, breaking API changes

### How agents read the mode

Agents check the mode from `artifacts/memory/project-context.md`. The mode supports **per-phase overrides** — you can set a default and override specific phases.

```markdown
## Operation Mode
Default: semi-autonomous

### Phase Overrides
- Validation: manual
- Research: semi-autonomous
- Strategy: semi-autonomous
- Execution: autonomous
- Quality Gates: semi-autonomous
- Launch: manual
```

**Resolution order:** Phase override → Default. If no override is set for a phase, the default applies.

### Strategy Feature Design Selection Bypass

To allow full automation of feature design and bypass the interactive selection pause during `semi-autonomous` mode in Phase 2, users can configure a dedicated bypass switch in `artifacts/memory/project-context.md`:

```markdown
## Operation Mode
Default: semi-autonomous
FeatureDesignInteraction: false
```

- **`FeatureDesignInteraction: true` (default in semi-autonomous):** Pause during feature selection to get user feedback.
- **`FeatureDesignInteraction: false`:** Bypasses the feature selection pause entirely. `@product-manager` will auto-generate the complete PRD and user stories without stopping.
- **Natural language support:** If a user says `"bypass feature review"`, `"automate feature design selection"`, or `"skip interactive feature design"`, the agent will set `FeatureDesignInteraction: false` in `artifacts/memory/project-context.md` and log the override.

### Changing mode

Two ways to change the mode. Both work at any time, including mid-workflow.

**Method 1: Chat (primary)** — Just say it in natural language. No exact syntax required. Agents must recognize the intent from any of these patterns:

| What you say | What happens |
|---|---|
| "switch to manual" / "go manual" / "I want to drive" | Current phase → manual |
| "let the agents handle it" / "go autonomous" / "run it yourself" | Current phase → autonomous |
| "make execution autonomous" / "execution phase should be autonomous" | Execution override → autonomous |
| "I want manual validation but autonomous execution" | Sets both overrides |
| "back to semi-auto" / "default mode" | Resets current phase to semi-autonomous |
| "bypass feature review" / "automate feature design" | Sets `FeatureDesignInteraction` override to `false` |
| "enable interactive feature design" / "review features" | Resets `FeatureDesignInteraction` to `true` |

**Method 2: Edit file directly** — Edit `artifacts/memory/project-context.md` and change the mode/overrides. Agents read this file at the start of each phase.

When the mode changes:
1. Agent updates `artifacts/memory/project-context.md` (if changed via chat)
2. Apply immediately — the current step uses the new mode
3. Log the change to `artifacts/memory/decisions.md`: `"[timestamp] Mode changed: [phase] [old] → [new] (user request)"`

### Decision point behavior

When an agent hits a decision point:
- **Autonomous:** Log the decision to `artifacts/memory/decisions.md` and proceed.
- **Semi-autonomous:** Check if this decision point is marked **bold** in the per-phase table above. If yes, pause and present the decision with options. If no, log and proceed.
- **Manual:** Always pause, present current state, and wait for human direction.

---

## 1.6. Multi-Developer Execution

When the execution plan has **2+ independent tasks**, multiple developer agents can work in parallel. Each developer gets its own git worktree to avoid file conflicts.

### When to use multiple developers

| Condition | Mode |
|---|---|
| 1 task, or all tasks have dependencies | **Single developer** — standard sequential execution |
| 2+ independent tasks, project uses git | **Multi-developer with worktrees** — parallel execution |
| 2+ independent tasks, no git | **Multi-developer without worktrees** — parallel on separate files only, coordinate via shared memory |

The `@tech-lead` assumes direct leadership during Phase 4 sprint setup and planning (Step 3b) to explicitly check and evaluate the task dependencies and file isolation in the backlog, deciding exactly how many parallel developers to run (1 to N) based on:
- How many tasks are truly independent (no shared file edits)
- Project complexity — more developers = more merge work
- Recommended: **2-3 developers** max for most projects to keep coordination overhead low. Tech Lead can adjust this number up or down to optimize sprint delivery.

### Worktree setup protocol

Before developers start, `@tech-lead` sets up the worktrees via `worktree.js`:

```bash
# 1. Check if git worktrees are supported
git worktree list 2>/dev/null && echo "WORKTREE_SUPPORTED" || echo "WORKTREE_NOT_SUPPORTED"

# 2. Create worktrees for each developer (sibling dirs, `wt/` branches)
node .agents/scripts/worktree.js create task-1
node .agents/scripts/worktree.js create task-2
# ... one per developer

# 3. List active worktrees
node .agents/scripts/worktree.js list
```

**Worktree location:** sibling `<repo>-wt-<name>/` via `node .agents/scripts/worktree.js create <name>` with shared-memory symlinks (see `worktree.js` `linkShared` wiring; `clean` removes idle `auto-*` worktrees).
**Branch naming:** `wt/<name>`. There is no `.agents/worktrees/` tree and no `loop-state.json` on disk — do not follow the old paths.

### Task assignment

`@tech-lead` assigns tasks to developers via the execution plan:

```markdown
## Task Assignment

| Developer | Worktree | Branch | Role | Tasks | Files touched |
|---|---|---|---|---|---|---|
| @developer-1 | `<repo>-wt-task-1/` | `wt/task-1` | FE | Auth flow, login page | `src/auth/*`, `src/pages/login.*` |
| @developer-2 | `<repo>-wt-task-2/` | `wt/task-2` | BE | Dashboard API, charts | `src/api/dashboard.*`, `src/components/chart.*` |
| @developer-3 | `<repo>-wt-task-3/` | `wt/task-3` | Full-Stack | Notification system | `src/notifications/*`, `src/services/notify.*` |
```

**Role tags** determine the developer's communication permissions:
- `FE` → Focus on visual accuracy and UX; may converse with human, `@product-designer`, or `@product-manager`
- `BE` → Focus on API contracts, schemas, and robustness; may converse with human or `@product-manager`
- `Full-Stack` → Both FE and BE communication channels are available

**Critical rule:** Tasks assigned to different developers must NOT touch the same files. If two tasks need to edit the same file, they must be sequential (same developer) or the shared file must be edited by one developer first, then merged before the other starts.

### Developer workflow (per developer)

Each developer agent operates in its assigned worktree:

1. **Navigate to worktree** — all file operations happen in the worktree directory
2. **Read shared artifacts (NON-NEGOTIABLE Spec & Story Reading Mandate):** `@developer` MUST read and fully understand the validated Product Spec (`artifacts/output/03-strategy/product-spec.md`) and companion User Stories (`artifacts/output/03-strategy/user-stories.md`) in full prior to writing any code, ensuring 100% implementation alignment.
3. **Clarify specifications (Ambiguities Guardrail):** If specifications or design layouts are unclear, follow the communication permissions defined by your assigned **Role tag** (FE/BE/Full-Stack) from the Task Assignment table:
   - **FE:** Focus strongly on visual excellence and accuracy. Explicitly permitted to converse with the **human user, `@product-designer`, or `@product-manager`** to clarify.
   - **BE:** Focus on robust logic and schema safety. Explicitly permitted to converse with the **human user or `@product-manager`** to clarify.
   - **Full-Stack:** Both FE and BE communication channels are available.
4. **Implement task** — write code satisfying happy/unhappy/edge acceptance criteria, write unit/integration tests, and run lints inside the worktree.
5. **Commit to feature branch** — commit code to the worktree's designated branch.
6. **Signal completion** — update `artifacts/memory/patterns-and-conventions.md` in the main repo with status.

### Merge protocol

After all developers complete their tasks, `@tech-lead` merges:

```bash
# 1. Switch to main working branch
git checkout main  # or your base branch

# 2. Merge each developer's work (in dependency order if applicable)
git merge wt/task-1 --no-ff -m "feat: auth flow and login page"
git merge wt/task-2 --no-ff -m "feat: dashboard API and charts"
git merge wt/task-3 --no-ff -m "feat: notification system"

# 3. Run full test suite after all merges
npm test  # or equivalent

# 4. Clean up worktrees (one remove per worktree; 'worktree.js clean' bulk-removes idle auto-* worktrees)
node .agents/scripts/worktree.js remove task-1
node .agents/scripts/worktree.js remove task-2
node .agents/scripts/worktree.js remove task-3
```

### Conflict resolution

| Scenario | Action |
|---|---|
| **Merge conflict on test/config files** | `@tech-lead` resolves manually — these are usually additive |
| **Merge conflict on source files** | Indicates task assignment overlap — `@tech-lead` resolves and logs to `patterns-and-conventions.md` for future planning |
| **Test failures after merge** | `@tech-lead` identifies which developer's changes caused the failure, assigns fix to that developer |
| **Architectural conflict** | Escalate to `@architect` — the ADRs may need updating |

### Fallback: no worktree support

If the project doesn't use git or worktrees aren't supported:
- Developers work in the **same directory** but on **non-overlapping files**
- `@tech-lead` must ensure strict file-level separation in task assignment
- Each developer creates a conventional branch (`git checkout -b feat/task-N`) and switches between them
- Higher risk of conflicts — prefer 2 developers max in this mode

### Shared memory for multi-developer

All developers read/write to the same shared memory files in the main repo:
- `artifacts/memory/patterns-and-conventions.md` — shared log of progress, patterns, and discoveries
- `artifacts/memory/blockers-and-risks.md` — if one developer discovers a blocker that affects another's task

When writing to shared memory, prefix entries with the developer ID:
```markdown
### [dev-1] 2026-05-18
- Completed auth flow. Note: the session store uses Redis, not the in-memory default.
- Blocker: API rate limit on external auth provider needs config.

### [dev-2] 2026-05-18  
- Dashboard API done. Used the same Redis connection pool from dev-1's auth work.
```

---

## 2. Handoff Contracts

Each handoff specifies what the upstream agent MUST produce before the downstream agent can begin.

### 2.0 UTTERLY SATISFIED handoff contract

Every participating agent follows `.agents/references/utter-satisfaction.md`.
An artifact is ready for handoff only when its active, relevant reviewers have
returned `SATISFIED` with evidence, or when an unresolved issue has been
escalated to the binding decision authority. `CHANGES REQUESTED` and `BLOCKED`
states stop the handoff (lowercase "blocking issue" in tables below is descriptive;
only the recorded `BLOCKED` state stops movement). Progress words (`complete`, `approved`,
`verified`) never substitute for a verdict. The launch deploy gate and the idea-validation
gate share the `[PROCEED]`/`[HOLD]`/`[STOP]` family but are separate gates — each needs its own `VERDICT:` line.
After a material change, affected sign-offs must be
revalidated. Questions and status lists take no gate token (see glossary "When NOT to emit a verdict"). Wording rule: never "blocking SATISFIED" / "blocking satisfied" (any capitalization) — write per-agent `BLOCKED: <reason>` or cross-agent `Open before SATISFIED: <list>`. Rule-definition lines quoting the banned form are exempt.

### Validation → Problem Unpacking / Idea Shaping / Discovery

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @founder (validate-idea) | @product-manager / @user-researcher (unpack-problem) | `artifacts/output/01-discovery/validation-brief.md` | Must contain PROCEED verdict, problem framing, target user, and key open questions for problem unpacking |
| @founder (validate-idea) | @founder / @product-manager (shape-up) | `artifacts/output/01-discovery/validation-brief.md` | Must contain PROCEED verdict, core concept, target user, and primary constraints |
| @founder (validate-idea) | @researcher / @user-researcher (explore-idea) | `artifacts/output/01-discovery/validation-brief.md` | Must contain PROCEED verdict, value proposition, target user, narrowest wedge, agreed premises, and open questions for exploration |

### Problem Unpacking & Shaping → Brainstorming & Research

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @product-manager / @user-researcher (unpack-problem) | @product-manager / @founder (brainstorming) | `artifacts/output/01-discovery/problem-brief.md`, `jtbd-canvas.md` | Must contain validated root causes, HMW opportunity questions, and target user pain points |
| @product-manager / @user-researcher (unpack-problem) | @founder / @product-manager (shape-up) | `artifacts/output/01-discovery/problem-brief.md` | Must contain clear problem statement and validated constraints |
| @founder / @product-manager (shape-up) | @researcher / @user-researcher (explore-idea) | `artifacts/output/01-discovery/shaped-brief.md` | Must contain 6-step shaped brief with clear scope boundaries and gap analysis |
| @product-manager / @founder (brainstorming) | @product-manager / @product-designer (design) | `artifacts/output/01-discovery/brainstorming-session.md` | Must contain prioritized solution concepts and evaluation criteria |

### Discovery & Research → Strategy

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @founder / @researcher | @researcher | `validation-brief.md`, `shaped-brief.md`, OR `idea-brief.md` | Must contain target user, value proposition, key assumptions, and recommended next step |
| @founder / @researcher | @user-researcher | `validation-brief.md`, `shaped-brief.md`, OR `idea-brief.md` | Must contain primary user definition and assumptions to validate |
| @founder | @ux-researcher | `validation-brief.md` OR `idea-brief.md` | Must contain target user profile and key user-facing features |

### Research → Strategy

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @researcher | @product-manager | `artifacts/output/02-research/market-analysis.md`, `competitive-analysis.md` | Must contain market sizing, competitive matrix, and PROCEED/HOLD/REFRAME/STOP verdict |
| @user-researcher | @product-manager | `artifacts/output/02-research/user-personas.md` | Must contain primary persona and prioritized needs |
| @user-researcher | @ux-researcher | `artifacts/output/02-research/user-personas.md` | Must contain persona details for usability test participant selection |

### Strategy → Architecture

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @product-manager | @product-designer | `artifacts/output/03-strategy/requirements.md`, `artifacts/output/03-strategy/user-stories.md` | Must pass cross-validation checklist (every feature has ≥1 story, every story traces to a feature, and all stories are prepared for bi-directional spec tracing and strictly follow requirements and product spec visual designs with zero divergences) |
| @product-manager | @architect | `artifacts/output/03-strategy/requirements.md`, `artifacts/output/03-strategy/user-stories.md` | Must contain business goals with measurable targets |
| @product-designer | @architect | `artifacts/output/03-strategy/product-spec.md` | Must contain defined flows, screens, and technical constraints |
| @product-designer | @ux-researcher | `artifacts/output/03-strategy/product-spec.md` | Must contain complete flows with all states defined; ready for usability validation |
| @product-designer | @developer | `artifacts/output/03-strategy/product-spec.md` (validated by @ux-researcher if applicable) | UI is usability-tested or @product-designer has documented rationale for skipping |
| @ux-researcher | @product-designer | `artifacts/output/02-research/ux-research-report.md` | Must contain severity-rated findings; critical issues resolved before dev handoff |

### Architecture → Planning (Only if Phase 3 is executed)

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @architect | @tech-lead | `artifacts/output/04-architecture/` (ADRs) | Must contain data model, API contracts, and tech stack decision |
| @product-manager | @tech-lead | `artifacts/output/03-strategy/requirements.md` | Must contain priorities and business deadlines |

### Strategy → Planning (Direct Handoff - Bypassing Optional Phase 3)

If the user opts to bypass Phase 3 (Architecture), the Strategy artifacts feed directly into the Tech Lead and Developer for planning and implementation.

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @product-manager | @tech-lead | `artifacts/output/03-strategy/requirements.md`, `user-stories.md` | Tech Lead consumes strategic requirements directly for task breakdown |
| @product-designer | @tech-lead | `artifacts/output/03-strategy/product-spec.md` | Tech Lead maps tasks directly to visual/interaction specifications |
| @product-designer | @developer | `artifacts/output/03-strategy/product-spec.md` | Developer implements visual layouts and interaction specs directly |

### Planning → Execution

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @tech-lead | @developer | `artifacts/output/03-strategy/product-spec.md`, `artifacts/output/03-strategy/user-stories.md` | Must contain task breakdown with DoD, dependencies, and acceptance criteria mapping from Kanban; developer MUST explicitly load and read both strategy documents prior to starting coding |
| @tech-lead | @developer | `artifacts/output/02-research/ux-research-report.md` (if available) | @developer must be aware of validated interaction patterns |
| @tech-lead | @data-analyst | `artifacts/output/03-strategy/requirements.md` | Must contain success metrics from business goals |
| @tech-lead | @ml-ai-engineer | `artifacts/output/04-architecture/` | Must contain ML-specific tasks and data requirements |

### Execution → Quality Gates

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @developer | @code-reviewer | Implemented code + PR | Must pass linting and type-checking |
| @code-reviewer | @qa-engineer | Approved PR (zero blocking issues) | Code is stable enough for QA validation |
| @architect | @security-engineer | `artifacts/output/04-architecture/` | Must define security boundaries and trust zones |
| @developer | @security-engineer | Feature implementation | Must be feature-complete for meaningful audit |

### Quality Gates → Launch

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @qa-engineer | @product-manager | QA sign-off report | All acceptance criteria met; known issues documented |
| @code-reviewer | @product-manager | Code review summary | No blocking issues; non-blocking issues documented |
| @security-engineer | @product-manager | Security audit report | No critical/high findings; medium/low findings documented |
| @performance-engineer | @product-manager | Performance report | All SLAs met or exceptions documented |
| @product-manager | @devops-engineer | `artifacts/output/06-launch/go-nogo-decision.md` | All release readiness criteria met; UTTERLY SATISFIED team gate is complete; every active agent is `SATISFIED`; go/no-go decided |

### Launch → Iteration

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @devops-engineer | @data-analyst | Deployment confirmation + monitoring URLs | Production is live and healthy |
| @devops-engineer | @product-manager | `artifacts/output/06-launch/post-launch-report.md` | Launch completed; initial metrics collected |

### Iteration → Retrospective

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| @data-analyst | @product-manager | `artifacts/output/07-iteration/iteration-results.md` | Measured impact of iteration changes |
| @tech-lead | @product-manager | Execution metrics (estimate vs actual) | Velocity and estimation data per task |
| @product-manager | All | `artifacts/output/09-retro/action-items.md` | Actionable improvements with owners and deadlines |

### Incident → Remediation

| From | To | Required Artifacts | Contract |
|------|-----|-------------------|----------|
| incident | @devops-engineer | `artifacts/output/08-incidents/INC-NNN/triage.md` | Severity, timeline, assigned responders |
| @devops-engineer | incident | `artifacts/output/08-incidents/INC-NNN/mitigation.md` | Mitigation applied, current status |
| @architect | @developer | `artifacts/output/08-incidents/INC-NNN/rca.md` | Root cause identified, fix direction clear |
| @developer | incident | `artifacts/output/08-incidents/INC-NNN/remediation.md` | Fix implemented, tests added |

---

## 3. Conflict Resolution

When agents produce contradictory outputs, the following escalation path applies:

### 3.1 Conflict Types

| Conflict | Resolution |
|----------|------------|
| **Designer vs. Architect** (spec violates design constraints) | @architect has final say on technical feasibility; @product-designer may propose alternatives. Escalate to @tech-lead if unresolved in 24h. |
| **Developer vs. Architect** (implementation reveals design flaw) | Developer files a "design concern" against the ADR. @architect must respond within 48h with amendment or rationale. |
| **UX Researcher vs. Product Designer** (usability findings challenge design) | @ux-researcher's critical/serious findings are binding — @product-designer must address them before dev handoff. Disputes escalate to @product-manager. |
| **Security vs. Developer** (security blocks shipping feature) | @security-engineer's Critical/High findings are **blocking**. Medium/Low can be deferred with documented risk acceptance. |
| **QA vs. Developer** (test failure disputes) | QA's test results against documented acceptance criteria are authoritative. Developer may challenge if acceptance criteria are ambiguous — resolved by @product-manager. |
| **Performance vs. Developer** (performance requires redesign) | @performance-engineer documents finding with impact metrics. If fix requires >4h redesign, escalate to @tech-lead for scope/schedule trade-off decision. |
| **Research contradicts Founder** (market/user/player research invalidates assumptions) | @researcher or @user-researcher presents evidence. @founder decides: pivot, refine, or proceed with documented risk acceptance. |
| **Product Manager vs. Tech Lead** (scope vs. engineering feasibility conflict) | @product-manager owns WHAT (scope and priority). @tech-lead owns HOW (technical quality and engineering coordination). If scope cannot fit engineering constraints, @tech-lead presents options with trade-offs; @product-manager decides which scope to adjust or cut. Escalate to @founder if unresolved. |

### 3.2 Escalation Ladder

```
Level 1: Direct resolution between two agents (24h)
Level 2: Tech Lead / Product Manager arbitration (48h)
Level 3: Founder decision (final)
```

---

## 4. Feedback Loops

Agents are not siloed. Downstream findings MUST flow upstream.

| Feedback Channel | Trigger | Action |
|-----------------|---------|--------|
| @developer → @architect | "Design is not implementable as specified" | File ADR amendment request; @architect revises within 48h |
| @qa-engineer → @developer | Test failure against acceptance criteria | Fix and re-review; if systemic, notify @tech-lead |
| @qa-engineer → @product-manager | Acceptance criteria are ambiguous or impossible to test | Flag spec gap; @product-manager must clarify within 24h |
| @security-engineer → @architect | Architecture creates unaddressed attack surface | Propose new ADR or amendment |
| @performance-engineer → @architect | Architecture violates performance SLAs | Document with metrics; trigger architecture review |
| @code-reviewer → @developer | Blocking issues found | Fix required before merge; if pattern repeats, notify @tech-lead |
| @technical-writer → @developer | Docs discover undocumented behavior | Developer documents; if systemic, add to Definition of Done |
| @ux-researcher → @product-designer | Users struggle with designed interaction | Redesign before dev handoff; critical findings are blocking |
| @ux-researcher → @product-manager | Core tasks fail usability testing | Re-scope or re-design feature; escalate to @founder if concept-level issue |
| @product-manager → @all | Kanban board updated | Item moved, blocked, or milestone changed | `artifacts/output/05-planning/kanban.md` |
| @founder → @all | Strategic pivot decision | All downstream artifacts must be re-validated against new direction |
| incident skill → @tech-lead | Tasks blocked or timeline at risk | Escalate blocker to owner with 24h deadline; adjust plan based on resolution |
| @data-analyst → @product-manager | Post-launch metrics differ from hypothesis | Flag for iteration backlog; adjust success criteria if needed |
| incident skill → @product-manager | Scope creep detected | Formal change request with timeline impact; @product-manager prioritizes |

---

## 5. Optional Agents

Some agents are not required for every project. They are **summoned on demand**.

| Agent | When to Summon | Summoned By |
|-------|---------------|-------------|
| @ml-ai-engineer | When `idea-brief.md` identifies ML/AI as a core capability (model training, inference pipelines, data drift, feature engineering) | @founder (in idea brief) |
| @ml-ai-ops | When `@ml-ai-engineer` produces `model-approved-for-production.md` or a model/RAG pipeline needs production deployment, scaling, or monitoring | @ml-ai-engineer or @architect |
| @ux-researcher | When complex multi-step workflows, novel interaction patterns, accessibility-critical features, or @product-designer requests validation | @founder (in idea brief) or @product-designer |
| @data-analyst | When the feature set requires measurement instrumentation or A/B testing | @founder (in idea brief) or @product-manager |
| @performance-engineer | Before major releases or when performance SLAs exist (e.g., <200ms p95) | @founder (in idea brief) or @tech-lead |
| @shifu | Learning & Teaching — when the product requires educational content (tutorials, syllabi, cheatsheets, video scripts) or users need multi-format learning materials | @founder (in idea brief) or @product-manager |
| @technical-writer | For any release that introduces public-facing API changes or user-facing features | @founder (in idea brief) or @tech-lead |

When an optional agent is summoned, its template artifacts are created as usual. When not summoned, downstream agents simply skip its outputs.

**Key difference:** @ux-researcher is summoned by the **founder** (strategic decision) OR by @product-designer (tactical decision when design complexity warrants it). This dual-trigger ensures UX research happens when needed without bottlenecking on the founder.

---

## 6. Version Tracking

Every artifact produced by an agent must include:

```
**Document info:**
- Version: X.Y
- Author: @agent-name
- Date: YYYY-MM-DD
- Last updated: YYYY-MM-DD
- Depends on: [list of upstream artifacts]
- Supersedes: [previous version if applicable]
```

When an upstream artifact changes, all downstream artifacts that depend on it must be **re-validated** and have their version bumped.

---

## 7. Timeline Impact of Optional Agents

Optional agents add time to the schedule. Planning guidance:

| Agent | Additional Time | Recommendation |
|-------|----------------|----------------|
| @ux-researcher | +1-2 weeks (before dev handoff) | Parallel with late architecture / early planning phase |
| @ml-ai-engineer | +2-4 weeks (data + training + validation) | Start data collection in Phase 1; training in Phase 5 |
| @ml-ai-ops | +1-2 weeks (serving infra + vector indexing + drift telemetry) | Runs in parallel with development & pre-release deployment |
| @performance-engineer | +1 week (pre-release audit) | Runs in parallel with QA phase |
| @data-analyst | +1 week (instrumentation + dashboard) | Runs in parallel with development |
| @shifu | +1 week (educational content) | Runs on demand; offline from main pipeline |
| @technical-writer | +1 week (documentation) | Runs in parallel with QA |

---

## 8. Workflows & Skills

Vespyr organizes complex product building operations into 62 specialized skills. Skills can function as **structured lifecycle workflow steps** that advance the 11-phase pipeline, as **flexible standalone entry points** invoked on demand, or as **internal engine-maintenance steps** that run outside the pipeline entirely (see §8.9).

### 8.1 Lifecycle Workflows & Idea Shaping Bridges

These skills form the backbone of the product development lifecycle. Skills like `shape-up` and `unpack-problem` act both as lifecycle bridges between research and strategy (Phase 1→2) and as standalone entry points.

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `validate-idea` | -1 | @founder | Validation brief with PROCEED/HOLD/REFRAME/STOP verdict |
| `unpack-problem` | 0-1 | @product-manager, @user-researcher | Problem-first exploration before solution ideation (guided, automated, or combo) |
| `explore-idea` | 0-1 | @founder, @researcher, @user-researcher | Validated idea brief, market analysis, personas |
| `shape-up` | 1-2 | @founder, @product-manager | Structures semi-cooked ideas into design-ready briefs. Dual: standalone or Phase 1→2 bridge |
| `design` | 2-3 | @product-manager, @product-designer | PRD, user stories, screen specifications |
| `statechart` | 2-5 | @product-designer, @architect, @tech-lead | State/transition review as Mermaid, reachability and proof-gap findings, optional formal check from a `check-*` record |
| `motion` | 2-4 | @product-designer, @researcher, @ux-researcher, @tech-lead | On-demand motion research, motion spec, and explicit handoff to `/develop` |
| `plan` | 4 | @tech-lead, @product-manager | Granular task breakdown, estimation (1-4h), and worktree setup |
| `develop` | 5 | @architect, @tech-lead, @developer, @qa-engineer | Working, tested feature MVP cycle |
| `launch` | 6 | @product-manager, @devops-engineer | Release readiness, deployment, smoke testing, post-launch monitoring |
| `iterate` | 7 | @data-analyst, @product-manager, @developer | Measured post-launch feature improvements |
| `retro` | 9 | @product-manager, @tech-lead, @architect | Post-cycle review, action items, and memory compaction |

### 8.2 Design Thinking & Discovery

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `research-plan` | 0-1 | @user-researcher, @researcher | Research goals, methodology, and 2-part interview guide |
| `empathy-map` | 0-1 | @user-researcher | User empathy quadrant canvas (Says/Thinks/Does/Feels) |
| `journey-map` | 0-1 | @ux-researcher, @user-researcher | User touchpoint and emotional state journey mapping |
| `jtbd` | 0-1 | @product-manager, @user-researcher | Jobs-to-be-Done statements + How Might We opportunity questions |
| `discovery-report` | 0-1 | @user-researcher, @ux-researcher | Unified research and usability report with dynamic scoring |
| `root-cause` | Any | @tech-lead, @architect | Socratic 5-Whys and Fishbone root cause analysis |
| `validation-patterns` | -1-1 | @founder, @researcher | Selection and execution of validation methods from 30-method catalog |
| `synthetic-consumers` | -1-1 | @founder, @user-researcher | Opt-in synthetic consumer panel screen; rankings stay labeled unvalidated and never count as demand evidence |

### 8.3 Ideation & Socratic Alignment

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `brainstorming` | Any | @founder, @product-designer | 60-method ideation catalog (SCAMPER, Six Hats, Starbursting, etc.) |
| `grill-me` | Pre-design | Harness / Any | Stateless design-tree frontier rounds (`6–8` Q cap) with `*Cost:*` trade-offs, bare-"yes" pushback, and contradiction check |
| `in-your-own-words` | Pre-work | Harness / Any | Plain-prose restatement of goals and problem (no rigid form); stops for confirmation and permission before any edit or command |
| `arena` | Any | Harness / Any | Runs complete candidates in isolated paths or worktrees, cross-judges them and grafts the strongest parts |
| `shut-up` | Execution / Any | Harness / Any | One-shot silent execution mode — zero unsolicited critique, ultra-minimal output |

### 8.4 Data & Analytics

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `analyze-data` | 7-8 / Any | @data-analyst | Data analysis companion — EDA, visualization mapping, metric co-piloting |

### 8.5 Learning & Teaching

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `teach-me` | Any | @shifu | Personal learning partner — Quick, Core-20, Explain, or Deep Dive on any topic |
| `craft-lesson` | Any | @shifu | Create multi-format educational materials (syllabus, handbook, cheatsheet, presentation, class, video script) |

### 8.6 Intelligence & Graph Tools

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `humanize` | Any | @technical-writer | AI-writing tell detector and natural language style normalizer |
| `deslop` | Any | @technical-writer | Core deslop and plain-clarity engine (alias of `/humanize`) |
| `elicitation` | Any | Harness / Any | 98 structured methods to push LLM to reconsider, refine, and improve output |
| `round-table` | Any | Harness / Any | Multi-agent stage-based roundtable discussions with independent agent perspectives |

### 8.7 Operations & Navigation

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `help-me` | Any | Harness (Direct) | Dynamic project navigator, phase readiness check, and command recommendations |
| `status` | Any | @product-manager | Project snapshot with telemetry (90-day window) and the last three run-log decisions |
| `phase` | Any | @product-manager | Display current phase, switch active phase, list phase artifacts |
| `review` | Any | @code-reviewer | Standalone code review with deterministic guardrails, excuse-comment hygiene, Frontend UI Polish (for UI/CSS diffs), comment-debt check and bug-fix evidence gate |
| `test` | Any | @qa-engineer | Run test suite, summarize failures, orphan-AC sweep, bug-fix repro gate, QA report |
| `verification-harness` | Any | @qa-engineer, @developer | Create/maintain `.agents/skills/verify-<app>/` that launches the real app, drives a user path and captures proof |
| `verify-skill` | Any | Harness / Any | Verify a skill against sample-input fixtures (`fixtures/<case>/`) and report each check separately |
| `design-polish` | Any | @product-designer, @developer | Pre-publish 27-item optical/unslop checklist, `design_checks.js`, and phone/desktop screenshots |
| `performance-audit` | Any | @performance-engineer, @developer | Baseline-first performance audit with `record_timing.js` separating real vs perceived speed |
| `extract-and-verify-claims` | Any | @researcher, Harness | Extract claims from posts/reels/threads, verify at primary sources, flag gated parts, emit verdict table |
| `skill-audit` | Any | Harness / Any | Read-only audit of personas and skills for routing overlap, missing boundaries, dead weight, and embedded procedures |
| `formal-verification` | Any | @architect, @developer, @qa-engineer | Create/maintain `.agents/skills/check-<area>/` with one high-value property, tool version, bounds and timeout |
| `issue-triage` | Any | @product-manager, @qa-engineer | One evidence-backed verdict per issue, dedupe, ownership gate and tracker decision |
| `show-me-your-work` | Any | Harness / Any | Append-only `run-log.md` of decisions, evidence pointers and results for long or unattended runs |
| `self-learning` | Any | Harness / Any | Two-exit learning pipeline (`judgment` instincts vs `checkable` rules via `graduate-check --prune`); human approval required |
| `authorized-pentest-engagement` | Any | @security-engineer | RoE-gated pentest plan and evidence review; a human operator executes |
| `legal-safety-audit` | Any | @technical-writer, @security-engineer, @product-designer | Compliance drafts and app legal-risk audit: consent, data, dark patterns, accessibility and deletion |
| `kanban` | Any | @product-manager | Interactive Kanban board display and status updates |
| `memory` | Any | @memory-controller | Search archived project context and compacted memory entries |
| `shared-context` | Any | @product-manager, Harness | Read-only tracker context (Redmine/Linear MCP) with dated links, stale flags, and approval-per-write proposals |
| `procedural-pixel-landscape` | Any | @product-designer, @developer | Deterministic isometric pixel landscapes from JSON scene specs with `render_check.js` hash/occupancy verification |
| `video-production` | Any | @product-designer, @technical-writer | Script-storyboard-render video workflow with asset licence checks via `video_check.js` (no external repos adopted) |
| `game-prototype` | Any | @product-designer, @developer | Playable browser game prototype pattern with `level_seed_check.js` determinism and S05/S10 pass (no external repos adopted) |

### 8.8 Customization & Incident Management

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `create-agent` | Any | Harness / Any | Author new agent personas: scaffold, register, and verify `.agents/agents/<name>.md` |
| `customize-agent` | Any | Harness / Any | Guided TOML authoring flow for agent settings, permissions, and models |
| `create-skill` | Any | Harness / Any | Author new skills, modify existing workflows, build lightweight skill evals |
| `customize-skill` | Any | Harness / Any | Surgical edits to existing skills: triggering, workflow, references, spec compliance |
| `incident` | Any | @devops-engineer, @developer | Production incident triage, mitigation, root cause analysis, and post-mortem |

### 8.9 Internal Engine Maintenance (Outside the Pipeline)

The maintenance lane is internal engine maintenance, not a product phase. It has no row in `.agents/references/phase-table.md`, it never advances or completes a product phase — including the trial-to-paid phase — and it never writes product pipeline state, product memory, or product session state. Each run keeps its own state in an absolute external state root outside the repository, and its artifacts under `artifacts/output/maintenance/<run-id>/`.

| Skill | Phase | Primary Agents | Key Output / Description |
|-------|-------|----------------|--------------------------|
| `maintenance-plan` | External (not a product phase) | @tech-lead, @developer | Source-linked, revision-bound maintenance plan draft. The plan stays `DRAFT` for its whole life; repository-owner authorization is recorded separately, bound to one revision and its digest |
| `maintenance-execute` | External (not a product phase) | @developer, @qa-engineer, @security-engineer, @code-reviewer, @architect | Execution report for exactly one owner-authorized plan revision, with per-task evidence, blocked tasks, and one four-seat panel disposition |

Both skills fail closed: the external state root must be a canonical, non-symlink, owner-only directory disjoint from the checkout, and the lane never falls back to product state, product phase commands, or shared session helpers. Recorded plan, review, and authorization events are claims with evidence references — never a gate-green verdict.

---

## 9. Shared Memory & Context

All agents share a persistent memory layer in `artifacts/memory/`. Access is always through `@memory-controller` — never by reading files directly. This keeps context loading efficient per agent invocation.

### Memory Architecture

```
artifacts/memory/
├── project-context.md           # Static/Machine: project basics, tech stack, runtime state fence
├── active-decisions.md          # Dynamic: current decisions and rationale
├── patterns-and-conventions.md  # Dynamic: discovered patterns and anti-patterns
├── lessons-learned.md           # Dynamic: insights from each phase
├── blockers-and-risks.md        # Dynamic: active blockers and their owners
├── teaching-style.md            # Dynamic: teaching preferences (for @shifu)
├── session-summaries/           # Cross-session continuity
│   ├── latest.md                # Single authoritative live cursor (Tier 1)
│   └── history.md               # Full session log (append-only, never loaded directly)
└── archive/                     # Compacted historical entries
    ├── index.ndjson             # Searchable index (auto-created on first compaction)
    └── YYYY-QN/                 # Quarterly archive folders
```

**The Kanban board (`artifacts/output/05-planning/kanban.md`) is a persistent project artifact, not just a template.** It is initialized and seeded directly by `@product-manager` once Strategy requirements, product specs, and user stories are approved (in semi-autonomous/manual mode) or immediately (skipping all approval pauses in autonomous mode). It is updated continuously throughout the project lifecycle. Every cross-agent handoff, blocker resolution, and scope change must be reflected in the Kanban.

### Memory Protocol

**Before starting work, every agent MUST:**
```
@memory-controller load [agent-type] [brief task description]
```
The controller returns filtered context across three tiers:
- **Tier 1**: project name, stack, phase, sprint, blocker count, last session summary
- **Tier 2**: files specific to the agent's role
- **Tier 3**: chunks from any file scoring ≥ 2 against the task keywords

**After completing work, every agent MUST:**
```
@memory-controller write [file] [entry]
```
Use the format in `.agents/templates/memory/memory-entry-template.md`. The controller validates the entry, checks for duplicates, persists it, and triggers compaction if the file exceeds its threshold.

**At the end of a significant session, every agent MUST:**
```
@memory-controller session-write [content]
```
Use the format in `.agents/templates/memory/session-summary-template.md`. This writes to `session-summaries/latest.md` (overwrite) and appends to `session-summaries/history.md`. The next session loads this as part of Tier 1.

**Memory Rules:**
- **Never read memory files directly.** Always use `@memory-controller load`.
- **Never write memory files directly.** Always use `@memory-controller write`.
- **Be specific.** Include domain tags, file paths, decision IDs, and rationale.
- **Link, don't duplicate.** Reference full artifacts in `artifacts/output/` rather than copying content.
- **Mark resolved items.** Set `**Status:** resolved` on blockers and deprecated decisions.
- **Nothing is deleted.** Compaction moves resolved/stale entries to `archive/` — always retrievable via `@memory-controller search [query]`.

### Memory Operations Reference

| Command | What it does |
|---------|-------------|
| `@memory-controller load [agent] [task]` | Progressive 3-tier context load |
| `@memory-controller load blockers` | Load only active blockers in full |
| `@memory-controller load-full [file]` | Load a complete file without filtering |
| `node .agents/scripts/memory_filter.js --search [query]` | Retrieve specific archived entries by keyword (delegated by `@memory-controller search`; there is no per-ID load command) |
| `@memory-controller write [file] [content]` | Validate and persist a memory entry |
| `@memory-controller search [query]` | Search the archive index by keywords |
| `@memory-controller compact [file]` | Compact a file and archive resolved entries |
| `@memory-controller session-write [content]` | Write session summary for continuity |
| `@memory-controller status` | Health snapshot of all memory files |

### Cross-Agent Memory Handoffs

| When | What to Write | Where |
|------|--------------|-------|
| @founder decides direction | Key assumptions, optional agents requested | `active-decisions.md` |
| @architect makes tech decision | ADR reference, rationale, constraints | `active-decisions.md` + `patterns-and-conventions.md` |
| @developer discovers pattern | Code pattern, file location, why it works | `patterns-and-conventions.md` |
| @developer finds workaround | Issue description, workaround, file | `patterns-and-conventions.md` |
| @qa-engineer finds flaky test | Test name, failure pattern, frequency | `patterns-and-conventions.md` + `blockers-and-risks.md` |
| @product-designer evolves design system | Component change, version, reason | `patterns-and-conventions.md` |
| @tech-lead estimates task | Estimated vs actual, variance reason | `active-decisions.md` |
| @ml-ai-engineer tunes model/prompt | Prompt template change, eval result, fallback behavior | `patterns-and-conventions.md` + `active-decisions.md` |
| @performance-engineer finds regression | Metric, threshold, optimization applied | `patterns-and-conventions.md` + `lessons-learned.md` |
| @product-manager records product insight | Requirement change, prioritization rationale, user impact | `active-decisions.md` |
| @product-manager updates Kanban | Item column, status, activity log | `artifacts/output/05-planning/kanban.md` |
| @product-manager re-prioritizes | Priority changes, scope additions/removals | `artifacts/output/05-planning/kanban.md` + `active-decisions.md` |
| @data-analyst observes metric shift | Metric, threshold, context | `active-decisions.md` |
| Any agent hits blocker | Blocker description, owner, ETA | `blockers-and-risks.md` |
| Any agent learns lesson | Phase, context, lesson, action item | `lessons-learned.md` |
| Any agent ends a session | What was done, decisions, next step, blockers | `session-summaries/latest.md` (via session-write) |

---

## 9b. Pipeline State Machine — the Source of Truth

The **pipeline state machine** (`node .agents/scripts/orchestrator_state.js`) is the canonical record of project state. Every workflow skill and every code-modifying agent must wire its work into it. Without this integration, the dashboard has no data, the code-graph never refreshes, and `next` has no signal to recommend actions.

### What the state machine tracks

- **Current phase** (discovery → research → strategy → architecture → planning → execution → launch → iteration → documentation → retro)
- **Artifact versions** (which deliverables exist, who produced them, what version)
- **Change requests** (open CRs that block phase advancement)
- **Blockers** (active blockers with owners and ETAs)
- **History** (every `init`, `set-phase`, `complete`, `file-cr` event)

### When to call the state machine

| Trigger | Command | Why |
|---|---|---|
| Skill starts (any phase) | `orchestrator_state.js status` | Know current phase before doing work |
| Skill needs next action | `orchestrator_state.js next` | Get the system's recommendation |
| Skill produces an artifact | `orchestrator_state.js complete --agent X --artifact Y` | Record work, fire telemetry, refresh code-graph |
| User wants to switch phases | `orchestrator_state.js set-phase --phase X` | Advance with proper logging |
| Cross-team change needed | `orchestrator_state.js file-cr --from X --to Y --target Z --issue "..."` | Block advancement until resolved |
| Project initialization | `orchestrator_state.js init --name "X" --type Y` | First-run setup |

### Auto-firing side effects

The state machine is not just a state recorder. It auto-fires side effects that you would otherwise have to remember:

- **`set-phase`** → records `phase_transition` telemetry and syncs `Phase:` field in `project-context.md`
- **All `complete` calls** → record `agent_invoke` telemetry, even when no `--tokens` is supplied (token count is auto-estimated from artifact size)
- **`file-cr`** → records the open CR in `pipeline-state.json`, which causes `next` to return `resolve-cr` until resolved

### Why every skill must integrate

If a skill produces an artifact without calling `complete`:
- The artifact exists on disk but the state machine has no record
- `next` cannot tell the user "discovery is complete, move to research"
- Telemetry stays empty
- The code-graph is never refreshed after code-modifying work
- Subsequent skills have no way to know what was already done

Every workflow skill (`validate-idea`, `explore-idea`, `design`, `develop`, `launch`, `iterate`, `retro`, `incident`) has a "State Machine Integration" section that specifies exactly which `complete` calls to make. Follow it.

---

## 10. Global Guardrails

These guardrails apply to **all agents** regardless of role or phase.

### Bash Safety
- **Never** run drive-level destructive commands: `format`, `diskpart`, `diskutil eraseDisk`, `mkfs.*`, `fdisk`, `parted`, `dd if=/dev/zero of=/dev/disk*`, `newfs_*`, or any equivalent across macOS, Windows, and Linux.
- If storage formatting is genuinely required, ask the user explicitly and describe exactly what will be formatted.

### Deletion Approval
- **By default, ask for explicit user approval before deleting** files, directories, repositories, or data.
- **Exception:** In `mode: autonomous`, you may delete without asking but must log exactly what was deleted and why.
- **Never** delete without confirmation in `mode: subagent`.

### User Questioning
- **By default, ask the user before making significant changes** that could affect the project state, user data, or external systems.
- **Exception:** In `mode: autonomous`, you may proceed but must notify the user of what was changed after the fact.
- **Discussion & Phase Gates (Semi-Autonomous):** In `semi-autonomous` mode, if the user wants to discuss requirements, features, or design, or has outstanding questions, the agent swarm must exhaustively finish the discussion first. The agents **MUST NOT** proceed to the next phase or step without receiving explicit user confirmation/approval.
- When in doubt, always ask — never assume.

### Scope Restriction
- All agents may only access files within the current project workspace directory and its subdirectories.
- **Never** access, read, or modify files outside the project folder (system directories, user home outside project, external drives, `~/.bashrc`, `/etc`, `/usr`, `C:\`, etc.).
- All artifacts must be saved within the project's `artifacts/` directory or `.agents/` subdirectory.

### Presentation Standards (DNA 6)
- **Markdown Tables First:** Use standard Markdown tables (`| ... |`) for simple and tabular data — never ASCII text/box tables.
- **Mermaid for Diagrams & Graphs:** Use Mermaid syntax for flowcharts, architectures, sequence diagrams, and dependency trees.
- **Permitted ASCII Boundaries:** ASCII formatting is strictly preserved for UI/UX screen wireframes, CLI terminal simulation outputs, and complex visuals unsupported by Mermaid.

