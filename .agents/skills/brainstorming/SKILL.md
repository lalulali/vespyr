---
name: brainstorming
description: Select and apply brainstorming methods from a 60-method catalog — SCAMPER, Six Thinking Hats, Starbursting, and more. Use when the user says "help me brainstorm", "which brainstorming method should I use", "run a Six Thinking Hats session", or wants creative ideation before committing to a solution. Invoked as /brainstorming.
metadata:
  version: "2.1"
  last_updated: "2026-12-28"
---

# Brainstorming — Method Selection & Execution

## What this skill does

Searches the 60-method brainstorming catalog (`methods.csv`) and applies the best-fit method to the user's problem. The agent acts as a facilitated brainstorming session conductor, not a passive method recommender.

`/brainstorming` is an **exploration** skill. It surfaces diverse ideas, honest trade-offs, and open questions without imposing a formal Decision Gate verdict card. Commitment gating starts downstream in `/validate-idea`, `/explore-idea`, or `/shape-up`.

## Persona delegation

This skill delegates to `@founder`. The founder conducts the brainstorming session using the selected method. The skill file provides the method catalog and selection logic; `@founder` provides the Socratic depth, challenge stance, and structured reasoning.

## When to use

- "Help me brainstorm ideas for..."
- "What brainstorming method should I use?"
- "Run a Six Thinking Hats session on my idea"
- Creative ideation before committing to a solution concept

## Workflow

### Step 1: Sharpen the topic (before any method)

Sharpening follows the shared contract `.agents/references/step-0-sharpening.md` (restate / fuzz ≤5 / emit / confirm — no manufactured ambiguity). For brainstorming, the restated target names the output kind needed (ideas, risks, questions, alternatives); the confirmed statement drives method selection (passed as `--context`).

### Step 2: Select method

Run:

```bash
node .agents/scripts/match_methods.js --source brainstorming --context "{sharpened topic}"
```

Return the best-matching methods with relevance scores (up to 5; fewer if the catalog match is narrow), each with a one-line *why matched* tied to the sharpened topic. Recommend the best one with reasoning. Let the user choose or accept the recommendation.

### Step 3: Execute the method

Load the selected method from `methods.csv`. Apply it step-by-step:
- Announce in 1–2 lines why this method fits the sharpened topic and what it will test
- Explain the method's structure
- **Specialist critique on trigger:** if the sharpened topic touches AI/ML (ML model, LLM prompt, RAG, ML eval, inference, AI agent behavior), security (secrets, auth, PII, trust boundary), or performance (latency, compute-at-scale cost, load), invite the matching critique voice as a native subagent — `@ml-ai-engineer` (Kai) for AI/ML, `@security-engineer` (Victor) for security, `@performance-engineer` (Felix) for performance. Bare words (`model` as in data-model, `eval` as in generic evaluation, `cost` as in budget, `agent` as in support-agent workflow) do not trigger — the ML qualifier must be present. If subagents are unavailable, follow `.agents/references/degraded-mode-tiers.md`.
- Walk through each step interactively
- Record outputs (`Key Ideas`, `Decisions`, `Open Questions`)
- Report "What this surfaced" in 2–3 bullets tied to the sharpened topic
- **Honesty Check (anti-sycophancy):** if every generated idea is positive or agreeable with zero risk, tension, trade-off, or unknown, run a quick inversion pass (e.g., how would the top idea fail?) and record what it reveals. If an honest pass genuinely finds no tension, record **what you checked and did not find** (e.g., `"we ran the Eliminate pass and found nothing to remove"`) rather than inventing a fake risk.

### Step 4: Write session summary and suggest next step

Write the structured session record to `artifacts/output/01-discovery/brainstorming-session.md` using the **Session template** below.

In chat, summarize the shortlist in plain words: the top idea(s), the main risk or unknown surfaced, and the best next step — for example:
- **`/validate-idea`** — stress-test the strongest idea before spending research or dev time
- **`/shape-up`** — turn a promising direction into a scoped brief
- **`/grill-me`** — dig deep 1-on-1 on a single unresolved bet
- **`/round-table`** — test a direction across multiple specialist viewpoints

Record the session in memory:

```
@memory-controller write active-decisions.md
### [BRAINSTORM] {method name} — {topic} [date: YYYY-MM-DD] [agent: @founder]
{synthesized outputs, key ideas, decisions, open questions}
Suggested next step: {validate-idea | shape-up | explore-idea | grill-me | round-table | none}
**Status:** active
```

## Output artifacts

- Session output written to `artifacts/output/01-discovery/brainstorming-session.md`
- Ideas and next step logged to `artifacts/memory/active-decisions.md`

## Done when — checked mechanically

```bash
node .agents/scripts/brainstorming_session_check.js check \
  --file artifacts/output/01-discovery/brainstorming-session.md --json
```

| Rule | What is checked |
|---|---|
| **Session record** | No unfilled template placeholders; a `**Date:**` is present |
| **Sharpened topic** | Present and substantive (Step 1's restated target) |
| **Method exists** | Exact match to one of the 60 methods in `methods.csv` |
| **Honesty Check** | At least one concrete tension, risk, trade-off, or open question in the substance sections — OR an auditable declaration of what was checked and not found |
| **Outputs recorded** | `## Key Ideas`, `## Decisions`, and `## Open Questions` are all present |
| **Suggested Next Step** | Present so the session leads to a clear follow-up (or explicitly notes why no follow-up is needed) |

### What this gate does not check

Whether the ideas are good, whether the method was applied well, or whether the session was worth having. Those remain human judgments.

### Session template

```markdown
# Brainstorming Session — {topic}

**Date:** YYYY-MM-DD
**Sharpened topic:** {Step 1's restated target — what is under discussion, and what output is needed}
**Method:** {one of the 60 method_name values in methods.csv}

## Key Ideas
1. {idea} — {why it could help}

## Decisions
- {what was shortlisted or set aside, and why}

## Open Questions
1. {unresolved question} — **Risk:** {what goes wrong if the assumption is false}
2. **Trade-off:** {what you give up}
3. **Unknown:** {what nobody has checked}

**Suggested Next Step:** {e.g., `/validate-idea` on Idea 1 | `/shape-up` | `/grill-me` | `/round-table` | more exploration}
```

Exit 0 conformant · 1 failures · 2 usage/IO error, fail-closed.

## State machine integration

At end: Run `node .agents/scripts/orchestrator_state.js complete --agent founder --artifact 01-discovery/brainstorming-session.md`

## Handoff

- Stress-test the strongest idea → load `/validate-idea`
- Turn a promising direction into a scoped brief → load `/shape-up`
- Need market context → load `/explore-idea`
- Dig deep 1-on-1 or across perspectives → load `/grill-me` or `/round-table`
