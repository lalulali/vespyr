# Vespyr

> English | [中文](README_CN.md)

**A platform-agnostic, file-based multi-agent engine.** Install 20 specialized AI personas directly into your repository. They plan, design, build, review, test, and ship — with structured memory that persists across sessions and two architectural moats no other framework combines.

[![Vespyr Version](https://img.shields.io/badge/version-2.1.1-blue)](https://github.com/lalulali/vespyr)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

📖 **[Full Documentation →](Guide/en/index.md)**

---

## 🏛️ Why Vespyr

| Differentiator | Cost Impact | Quality Impact |
|---|---|---|
| **Socratic methodology depth** — every agent declares what it challenges. `/grill-me` interviews relentlessly, following each thread until it holds or breaks. | Catches hidden assumptions *before* code is written — preventing expensive rewrites. | Architectural conflicts and edge cases surfaced by design, not caught in review. |
| **3-tier progressive memory** — context loads in tiers (core → agent-specific → task-relevant), with proactive pattern pre-fetch. | No context bloat from loading everything. No amnesia from loading nothing. | Agents get relevant past decisions, patterns, and risks without context window flooding. |

**Intent & Scope Triage Gate (DNA 4):** un-persona'd domain requests are intercepted before execution — ambiguous prompts halt and receive a 2–3 Track Fork card with recommended `@agent` / `/skill` handles; trivial tasks pass unimpeded.

**Presentation Standards (DNA 6):** structured and tabular data uses standard Markdown tables; flows and architecture diagrams use Mermaid; ASCII is strictly reserved for UI wireframes/mockups, CLI previews, and unrenderable graphs.

---

## ⚡ Quick Start

```bash
# Install globally
npm install vespyr
npx vespyr
```

```bash
# Or install from cloned repo
git clone https://github.com/lalulali/vespyr.git
cd vespyr
npm install
node bin/cli.js --yes --target /path/to/my-project --harness opencode,claude
```

The interactive CLI wizard configures Vespyr for your IDE harness and bootstraps your project.

```bash
# Non-interactive (skip wizard)
npx vespyr --yes --target /path/to/my-project --harness opencode,claude
```

Then run your first workflow:

```
/validate-idea   →   /explore-idea   →   /design   →   /develop   →   /launch
```

> **New to Vespyr?** Follow the step-by-step [Getting Started Guide](Guide/en/getting-started.md).

---

## 👥 The Team (20 Agents)

### Core Swarm

| `@founder` 🧭 | `@product-manager` 📋 | `@product-designer` 🎨 | `@architect` 🏗️ |
| `@tech-lead` 📐 | `@developer` 💻 | `@code-reviewer` 🔍 | `@qa-engineer` 🧪 |

### Domain Experts

| `@researcher` 🔬 | `@user-researcher` 👥 | `@ux-researcher` 🎭 | `@shifu` 🎓 |
| `@data-analyst` 📊 | `@security-engineer` 🔒 | `@performance-engineer` ⚡ | `@ml-ai-engineer` 🤖 |
| `@ml-ai-ops` ⚙️ | `@devops-engineer` 🚀 | `@technical-writer` ✍️ |

### Memory Layer

`@memory-controller` 🧠 — script-backed memory service (progressive context loading, validated writes, compaction)

---

## 🛠 How It Works

```
┌──────────────────────────────────────────┐
│               AGENTS (20)                │
│  founder, PM, architect, developer...    │
└──────────────────────────────────────────┘
        │ memory operations
        ▼
┌──────────────────────────────────────────┐
│           MEMORY SERVICE                 │
│  @memory-controller (script-backed)      │
│  3-tier progressive load + pre-fetch     │
└──────────────────────────────────────────┘
```

**Agents act directly.** Every persona performs its own reads, writes, and command runs with its own tools; memory operations go through `@memory-controller` (a script-backed service, not a reasoning-agent delegate).

---

## 📋 Pipeline at a Glance

```
validate → explore → design → plan → develop → launch → iterate → retro
```

11 phases from idea validation through post-launch iteration. `/help-me` always tells you what's next. The phase table at `.agents/references/phase-table.md` is the canonical source.

[Full pipeline guide →](Guide/en/skills-and-workflows.md)

---

## 🧩 Key Capabilities

- **62 curated skills** — from `/validate-idea`, `/design`, `/design-polish`, and `/round-table` to `/shut-up`, `/motion`, `/develop`, `/performance-audit`, `/extract-and-verify-claims`, `/shared-context`, `/procedural-pixel-landscape`, `/video-production`, `/game-prototype`, `/launch`, `/verification-harness`, `/verify-skill`, `/skill-audit`, `/formal-verification`, `/statechart`, `/show-me-your-work`, `/issue-triage`, `/arena`, and `/in-your-own-words` (all 62 skills are validated against the [agentskills.io](https://agentskills.io) spec via CI; benchmark coverage is shared, not one suite per skill, and the two maintenance skills have no separate suite)
- **Evidence a run can be checked** — `/verification-harness` drives the real UI, CLI or service and captures proof; `/formal-verification` records one bounded model check with its tool version and timeout; `/statechart` reviews states and failure paths; `/show-me-your-work` keeps an append-only run log.
- **Prototype-first reverse mode** — `/design` turns a frozen prototype into an evidence-anchored PRD: every statement traces to a `path#id` anchor, and a recorded baseline hash blocks stale specs at the scope gate.
- **Acceptance-criteria depth is gated, not advised** — every user story carries a self-audit across 16 risk categories, every feature carries a state model whose illegal transitions each name a real criterion, and in reverse mode every criterion is tagged `[prototype L-NN]` or `[derived]`. Criteria that point at nothing fail the build. Three reasoning smells print as warnings — they never block, but they mark coverage that was filled in rather than reasoned.
- **Implementation coverage contract** — `/develop` sweeps every acceptance criterion for implementation evidence before QA: orphan ACs fail the build, and the 10 detail classes are audited or explicitly deferred.
- **Deterministic guardrails & Behavioral Proof** — repo-local guardrails (`repo-guardrails-template.md`, including static + `375px` Frontend UI Guardrails), corpus hygiene (`corpus_hygiene.js`), excuse-comment checks (`excuse_comment_check.js`), two-exit self-learning graduation (`self_learn.js graduate-check`), and runtime proof verification (`qa_check.js --require-behavioral-proof`).
- **Opt-in community skills & TUI installer** — interactive alternate-screen TUI wizard with grouped checkbox selection (`Recommended` and `Extras (opt-in)`), pinned-commit + hash-verified downloads, and `vespyr skill list` / `vespyr skill audit`.
- **Consolidated 3-tier memory & machine fencing** — atomic state syncing in `project-context.md`, streamlined 5-file shared memory, and automatic phase-boundary compaction.
- **Security & integrity engine** — pinned SHA-256 manifest verification (`vespyr verify`; unsigned interim — accidental-drift detection only, see ADR-002 §2.1.1), supply-chain audit (`vespyr audit`), closed permission registry, and T3 data trust boundary admission control.
- **Agent customization** — 2-file TOML merge. Your overrides survive upgrades.
- **Multi-harness** — first-class installs for OpenCode, Claude Code, Kiro, and GitHub Copilot; Kiro receives its 20 personas as native custom agents you can pick inside Kiro (verify with `kiro-cli agent list`); the universal `.agents/` store is read natively by Google Antigravity and Codex, and adopted by Aider and Gemini CLI via the root `AGENTS.md`. See the [harness matrix](Guide/en/installation.md#supported-harnesses) for verified mechanisms and caveats.
- **11-phase pipeline** — with enforcement. No out-of-order execution.

[Complete skills catalog →](Guide/en/skills-and-workflows.md) · [Customization →](Guide/en/configuration.md)

---

## 🔒 Integrity & Security Tooling

```bash
# Verify integrity of .agents/ against pinned SHA-256 manifest
npx vespyr verify

# Run supply-chain security and content integrity scanner
npx vespyr audit

# Generate or update .agents/manifest.json checksums
npx vespyr manifest

# List or audit installed community skills
npx vespyr skill list
npx vespyr skill audit

# Run repo syntax, corpus hygiene, spec, frontmatter, and skills-catalog checks
npm run lint
```

---

## 📚 Documentation

| Level | Resource |
|-------|----------|
| **Start here** | [Getting Started Guide](Guide/en/getting-started.md) — first project, invoking agents, basic pipeline |
| **Comprehensive** | [Full Guide](Guide/en/index.md) — installation, configuration, skills, reference |
| **Quick overview** | [QUICK-REFERENCE.md](QUICK-REFERENCE.md) — one-page system cheat sheet |
| **Agent reference** | [AGENTS.md](AGENTS.md) — full agent framework & behavioral guidelines |

---

MIT License. [GitHub Issues](https://github.com/lalulali/vespyr/issues)
