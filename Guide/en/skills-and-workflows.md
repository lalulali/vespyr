# 4. Skills & Workflows

> [← Back to Guide](index.md) | [Previous: Configuration](configuration.md) | [Next: Reference →](reference.md)

## All Slash Commands

Vespyr organizes complex operations into atomic skills. Each skill is a folder with a `SKILL.md` router; multi-step skills add a `steps/` directory.

### Curated Workflows (Lifecycle & Execution)

| Command | Phase | Description |
|---------|-------|-------------|
| `/validate-idea` | -1 | Stress-test product concepts before research |
| `/explore-idea` | 0-1 | Market, competitor, and user research |
| `/unpack-problem` | 0-1 | Problem-first exploration before solution ideation |
| `/shape-up` | 1-2 | Bridge semi-cooked ideas into design-ready specs (standalone or lifecycle) |
| `/design` | 2-3 | PRD and screen specs creation — reverse (prototype-first: **generated** Vespyr prototype or **imported** own Figma/Stitch/hand-coded prototype), create, edit, validate |
| `/statechart` | 2-5 | Review states, transitions, invariants and failure paths as Mermaid, with optional formal-model checks |
| `/motion` | 2-4 | Motion research, motion specification, and explicit handoff to `/develop` |
| `/plan` | 4 | Standalone or sprint execution planning |
| `/develop` | 5 | MVP development cycle (fidelity review + orphan-AC sweep before QA) |
| `/launch` | 6 | Release readiness and deployment |
| `/iterate` | 7 | Post-launch behavior improvements |
| `/retro` | 9 | Post-cycle review and memory compaction |
| `/incident` | Operational | Production incident response and triage |
| `/legal-safety-audit` | Operational | Compliance safety audit — generate policy drafts (privacy, terms, refund, cookie) and audit the app for consent, data, dark patterns, accessibility, and deletion risks |

### Design Thinking & Discovery

| Command | Description |
|---------|-------------|
| `/research-plan` | Research goals, methodology, and interview guide |
| `/empathy-map` | User empathy quadrant canvas (Says/Thinks/Does/Feels) |
| `/journey-map` | User touchpoint and emotional state journey mapping |
| `/jtbd` | Jobs-to-be-Done statements + How Might We opportunity questions |
| `/discovery-report` | Compile design thinking outputs into unified report |
| `/root-cause` | Socratic 5-Whys and Fishbone root cause analysis |
| `/validation-patterns` | Apply validation from 30-method catalog |
| `/brainstorming` | Select from 60 brainstorming methods (SCAMPER, Six Hats, etc.) |
| `/synthetic-consumers` | Opt-in synthetic consumer panel screen; rankings stay labeled unvalidated, never demand evidence |

### Learning & Teaching

| Command | Description |
|---------|-------------|
| `/teach-me` | Personal learning partner — Quick, Core-20, Explain, or Deep Dive on any topic |
| `/craft-lesson` | Create multi-format educational materials (syllabus, detailed handbook, cheatsheet, presentation, class, video script) |

### Socratic Alignment & Intelligence

| Command | Description |
|---------|-------------|
| `/grill-me` | Stateless design-tree frontier rounds with explicit trade-off costs, bare-"yes" pushback, and contradiction check |
| `/in-your-own-words` | Plain-prose restatement of goals and problem (fresh framing, exact names/numbers kept, no rigid form) |
| `/elicitation` | 98 structured methods to push LLM to refine output |
| `/round-table` | Multi-agent stage-based roundtable discussions across all 11 phases and 20 agent roles |
| `/arena` | Run several complete candidates for one artifact, cross-judge them and graft the best parts |

### Data & Analytics

| Command | Description |
|---------|-------------|
| `/analyze-data` | Data analysis companion — EDA, visualization, metric co-piloting |

### Operations & State

| Command | Description |
|---------|-------------|
| `/help-me` | Conversational project navigator and co-pilot |
| `/status` | Quick snapshot of current project state, telemetry and recent decisions |
| `/phase` | Show/switch phases and list phase artifacts |
| `/kanban` | Display and update Kanban board |
| `/memory` | Search archived project context |
| `/show-me-your-work` | Append-only run log of decisions, evidence and results for long or unattended work |
| `/self-learning` | Promote recurring lessons into house-style instincts with human approval |

### Engineering Intelligence & Quality Gates

| Command | Description |
|---------|-------------|
| `/shut-up` | One-shot silent execution mode — executes tasks directly with zero unsolicited critique |
| `/review` | Standalone read-only code review, comment-debt check and bug-fix evidence gate |
| `/test` | Run tests, analyze failures (orphan-AC sweep and bug-fix repro gate cited), and generate QA reports |
| `/verification-harness` | Create or maintain a project-local skill that launches the real app and captures proof (includes S10 browser verification mode) |
| `/design-polish` | Pre-publish 27-item optical and unslop UI checklist with static checks and phone/desktop screenshot rules |
| `/performance-audit` | Baseline-first performance audit separating real vs perceived speed with `record_timing.js` |
| `/extract-and-verify-claims` | Verify claims from posts, reels, and listicles against primary sources with gated parts flagged |
| `/shared-context` | Fetch read-only tracker context (Redmine/Linear MCP) with dated links, stale flags, and approval-per-write proposals |
| `/procedural-pixel-landscape` | Generate deterministic browser isometric pixel landscapes from JSON specs with hash/occupancy checks |
| `/video-production` | Script-storyboard-render video workflow with asset licence checks and deterministic project manifests |
| `/game-prototype` | Playable browser game prototype pattern with seeded level determinism and S05/S10 anti-slop pass |
| `/verify-skill` | Verify a skill against sample-input fixtures and report each check separately |
| `/skill-audit` | Read-only audit of personas and skills for routing overlap, missing boundaries, dead weight, and embedded procedures |
| `/formal-verification` | Create or maintain a project-local model-checking or proof harness |
| `/issue-triage` | One evidence-backed issue verdict, dedupe and tracker decision |
| `/authorized-pentest-engagement` | RoE-gated penetration-test planner and evidence reviewer; a human operator executes |
| `/humanize` | AI-writing style detector and normalizer |
| `/deslop` | Plain-language alias of `/humanize` for stripping AI writing tells |

### Authoring & Customization

| Command | Description |
|---------|-------------|
| `/create-skill` | Create new skills, major rewrites, and evals |
| `/customize-skill` | Surgically customize an existing skill |
| `/create-agent` | Scaffold and register new agent personas |
| `/customize-agent` | Preview TOML customization declarations for agents |

### Internal Engine Maintenance

Separate from the product pipeline. These skills run engine maintenance against their own external state root, and they never advance or complete a product phase — including the trial-to-paid phase.

| Command | Description |
|---------|-------------|
| `/maintenance-plan` | Draft one source-linked, revision-bound maintenance plan for an already approved maintenance run |
| `/maintenance-execute` | Execute exactly one owner-authorized maintenance plan revision and capture revision-bound evidence |

## Pipeline Phase Table

Vespyr's 11-phase pipeline. `.agents/references/phase-table.md` is the canonical source.

| Phase | ID | Folder | Primary Skill |
|-------|----|--------|---------------|
| Validation | 1 | `01-discovery/` | `/validate-idea` |
| Discovery | 1 | `01-discovery/` | `/unpack-problem` |
| Research | 2 | `02-research/` | `/explore-idea` |
| Shaping Bridge | 1-2 | `01-discovery/` | `/shape-up` |
| Strategy | 3 | `03-strategy/` | `/design` |
| Architecture | 4 | `04-architecture/` | Architecture ADRs |
| Planning | 5 | `05-planning/` | `/plan` |
| Implementation | 6 | `root` | `/develop` |
| Launch | 7 | `06-launch/` | `/launch` |
| Iteration | 8 | `07-iteration/` | `/iterate` |
| Documentation | 9 | (cross-cutting) | Tech writer |
| Retrospective | 10 | `09-retro/` | `/retro` |

## How Skills Work

Every skill follows the same router pattern. Multi-step skills split the work into `steps/`; single-file skills keep the whole workflow in `SKILL.md`.

```
.agents/skills/<skill-name>/
├── SKILL.md              # Router: when to use, workflow, boundaries
└── steps/                # Optional operational steps (30-80 lines each)
    ├── step-01-read.md
    ├── step-02-plan.md
    └── ...
```

Each step file declares:
- **Halt conditions** — what must be true before proceeding
- **Delegation contract** — which sub-agents handle reads, writes, and runs
- **Output spec** — what artifact is produced

### Multi-Mode Skills

Some skills auto-detect their mode based on existing artifacts:

```
.agents/skills/design/
├── SKILL.md
└── steps/
    ├── step-01a-load-prd-brief.md   # Create mode (run when no PRD/spec exists)
    ├── step-01b-load-existing.md    # Edit mode (PRD/spec exists and needs changes)
    ├── step-01c-heuristic-eval.md   # Validate mode (validating an existing design)
    ├── step-01d-ingest-prototype.md # Reverse mode · generated sub-track (Vespyr-built prototype, existing SPEC.md kernel)
    ├── step-01e-ingest-imported.md  # Reverse mode · imported sub-track (your own Figma/Stitch/hand-coded prototype in artifacts/input/prototype/)
    ├── step-00e-derive-kernel.md    # Reverse mode · imported sub-track (reverse-derives the SPEC.md kernel — no upstream PM flow)
    └── ...
```

### Resumable Execution

Output documents include a `stepsCompleted` array in their YAML frontmatter:

```yaml
stepsCompleted: [1, 2, 3]
```

Re-invoke the skill and it automatically resumes from step 4. No state needs to be maintained in the agent's context.

### Multi-Agent Roundtable (/round-table)

`/round-table` orchestrates multi-agent group discussions where each agent acts as a real subagent with independent reasoning. The skill dynamically selects stage-aware agent rosters across all 11 product development phases:

- **Validation (Phase -1)**: `@founder`, `@product-manager`, `@researcher`
- **Discovery & Research (Phases 0 & 1)**: `@founder`, `@researcher`, `@user-researcher`, `@ux-researcher`
- **Strategy & Requirements (Phase 2)**: `@product-manager`, `@founder`, `@product-designer`, `@user-researcher`
- **Architecture & System Design (Phase 3)**: `@architect`, `@tech-lead`, `@security-engineer`, `@performance-engineer`
- **Planning & Breakdown (Phase 4)**: `@tech-lead`, `@product-manager`, `@architect`, `@devops-engineer`
- **Development & Implementation (Phase 5)**: `@tech-lead`, `@developer`, `@qa-engineer`, `@code-reviewer`
- **Launch & Deployment (Phase 6)**: `@devops-engineer`, `@product-manager`, `@qa-engineer`, `@technical-writer`
- **Post-Launch Iteration & Telemetry (Phase 7)**: `@product-manager`, `@data-analyst`, `@ux-researcher`, `@performance-engineer`
- **Documentation & Knowledge Transfer (Phase 8)**: `@technical-writer`, `@shifu`, `@architect`, `@developer`
- **Retro & Process Improvement (Phase 9)**: `@product-manager`, `@tech-lead`, `@shifu`, `@qa-engineer`

Cross-cutting domain experts (`@security-engineer`, `@performance-engineer`, `@ml-ai-engineer`, `@ml-ai-ops`, `@devops-engineer`, `@data-analyst`, `@technical-writer`, `@shifu`) can be dynamically brought into any discussion based on topic relevance.
