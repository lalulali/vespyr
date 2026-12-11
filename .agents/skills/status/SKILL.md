---
name: status
description: Quick snapshot of current project state — phase, blockers, memory health, sprint progress. Use when the user says "what is the current state", "where did we leave off", "show active blockers", or invokes /status at the start of a session.
metadata:
  version: "1.1"
  last_updated: "2026-12-10"
---

# Status — Project State Snapshot

## What this skill does

Returns a concise status report of the project. No workflow, no phases — just "where are we right now?"

## When to use

- "What's the current state?"
- "Where did we leave off?"
- "Show me active blockers"
- Quick check at the start of a session

## Workflow

### Step 1: Load pipeline state

Read `artifacts/output/pipeline-state.json` (or run `node .agents/scripts/orchestrator_state.js status`) to extract:
- Project metadata (`name`, `type`, active `phase`)
- Current active `"current_phase"`
- Complete `"artifacts"` mapping (lists which deliverables exist and their exact versions)
- Active `"blockers"` and open `"change_requests"` (status: `OPEN`)

### Step 2: Load memory status

```
@memory-controller status
```

This returns a health snapshot of all memory files — sizes, entry counts, archive status.

### Step 3: Load last session summary

Read `artifacts/memory/session-summaries/latest.md` directly (it's concise, safe to load in full).

### Step 4: Load telemetry and decision trail

Run the available telemetry readers, never raw NDJSON:

```bash
node .agents/scripts/hot_path_analyzer.js --days=90
node .agents/scripts/dispatch_ledger.js summary
```

When `telemetry_surface.js` is present, use its `summary` command instead. Show total tokens, the top three agents or phases by cost, the top three hot paths and the latest dispatch summary. Keep the output to a few lines. If the newest event is older than the window, state its date instead of reporting "no telemetry".

Then look for `artifacts/output/<phase>/run-log.md` or `artifacts/output/run-log.md`. If one exists, read the last three rows and include their decision, evidence pointer and result. If only the sectioned `decision-log.md` exists, read its last three entries. If neither exists, say so; do not invent a trail.

### Step 5: Report

Return a concise, premium status card:

```
## Project Status: {project.name} ({project.type})
**Active Phase:** {current_phase (validation / exploration / design / development)}
**Operation Mode:** {from the Operation Mode line in artifacts/memory/project-context.md}

### Active Blockers
{list blockers from pipeline-state.json's blockers list, or "None"}

### Open Change Requests (CRs)
{list open CRs with IDs, sender, receiver, target, and issue, or "None"}

### Last Session
{from session-summaries/latest.md}

### Artifact Progress
{For each phase (validation, exploration, design, development), list all required artifacts from pipeline-state.json's artifacts registry, indicating whether they exist and their active version number, e.g.:
- 01-discovery/validation-brief.md: [Exists ✅ (Version: X)] or [Missing ❌]
- 02-research/market-analysis.md: [Exists ✅ (Version: Y)] or [Missing ❌]
}

### Telemetry (last 90 days)
{total tokens, top three agents or phases by cost, top three hot paths, latest dispatch summary; or "No telemetry available"}

### Recent Decisions
{last three rows from the decision log: decision, evidence pointer, result; or "No decision log"}

### Memory Health
{from @memory-controller status}
```
