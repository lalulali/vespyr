---
name: show-me-your-work
description: Keep an append-only decision and evidence log for long, multi-phase or unattended work, then audit it against what actually happened. Use when a run will outlive one sitting, when several agents contribute, or when a reviewer needs to reconstruct why a choice was made.
metadata:
  version: "1.0"
  last_updated: "2026-12-10"
---

# Show Me Your Work

## What this skill does

Keeps one append-only Markdown log of the decisions that shaped a long run. Each row records what was chosen, why, the evidence that proves it, and the result. At the end, the agent audits the log against the real work and asks a second reviewer to flag weak evidence, skipped checks and risky choices.

The log is provenance, not a test suite. It does not replace Behavioral Proof, test reports or sign-off records. It explains the choices those artifacts cannot.

## When to use

- A run spans multiple phases, sessions or hours.
- Several agents or subagents contribute and a reviewer must reconstruct the sequence.
- The work is unattended and the user will read the result after stepping away.
- A decision is hard to reverse and its rationale should survive the session.
- The user asks "show me your work", "what did you decide", or "why did you do that".

Do not use it for trivial edits, one-shot fixes, or work whose diff already tells the whole story.

## Workflow

### Step 1: Choose the log file

Use `artifacts/output/<phase>/run-log.md` when the project has a phase folder. Otherwise use `artifacts/output/run-log.md`.

This is the run log, not the spec decision log in `.agents/templates/product/companions/decision-log.md`. The spec log records product decisions in a narrative format; this log records how one run got to its result.

One run, one log. If a later run continues the work, append to the same file and add a `start` row that names the previous run's time range. Do not create a second log for the same effort.

### Step 2: Write one row per decision

Use this table. The blank template is `.agents/templates/quality/run-log-template.md`:

| Time | Phase | Decision | Why | Evidence | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |

Rules:

- One row per fork, completed unit, pivot, revert, blocker or gate fix. Skip routine actions.
- `Time` is an ISO-8601 timestamp.
- `Decision` is one line: what was chosen or done.
- `Why` is plain language. If a principle drove it, say which one in ordinary words, not a tag.
- `Evidence` is a pointer: a file and line, commit, PR, test output path, telemetry span, screenshot or artifact path. Never a paragraph.
- `Result` is the outcome: `tests green`, `reverted`, `INCONCLUSIVE`, `open`, `blocked`.
- Append only. To correct a wrong row, add a new row that supersedes it. Never edit or delete history.

Example:

| Time | Phase | Decision | Why | Evidence | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-10T09:10:00Z | frame | counted the changed modules before editing | wanted the size before committing to a long run | `git diff --stat` | 14 modules |
| 2026-12-10T10:25:00Z | verify | reverted the cache change | the second run was slower than the baseline | `artifacts/output/06-quality/perf-run.txt` | reverted |

### Step 3: Link the evidence

When the run produces telemetry or Behavioral Proof, link the exact record:

- token, latency or dispatch data from the telemetry surface;
- `Driver`, `Exit` and `Evidence` from the Behavioral Proof section;
- test report, screenshot, recording or command output.

A pointer that cannot be opened is not evidence. Mark it `unverified` and say what is missing.

### Step 4: Audit the log

Before handing back, read the log against the run. Check that:

- every row maps to a real decision or action;
- each evidence pointer resolves and shows what the row claims;
- every fork, pivot or abandoned approach that shaped the work has a row.

Correct the log, not the story. Add a superseding row for anything invented, wrong or unsupported.

### Step 5: Ask for a second review

For a long or high-impact run, ask `@code-reviewer` or another reviewer agent to read the log and the run's output. The reviewer must run on a different model from the author; if only the author's model is available, label the pass `self-review`. Ask for:

- decisions with weak or missing evidence;
- verification steps claimed but not shown;
- choices that look premature, scope-creeping or symptom-patching;
- gaps a casual reader would miss.

The reviewer reports flags with row references. "No flags" is valid. Do not block a trivial run on a missing review.

### Step 6: Report

End the handoff with an `## Attention` section. Write it even when the review found nothing:

- `reviewed by <agent or model id>` on its own line; write `self-review` when the reviewer's model matches the author's;
- one bullet per flag, pointing to the row or artifact;
- `No flags` when the review found nothing.

Commit the log at the end of the run when it spans sessions or is unattended. An uncommitted log is testimony, not a record. A single-session run may leave it in the working tree.

## Boundaries

- The log is a record, not an approval. It cannot turn a failed gate into a pass.
- Do not log secrets, tokens, personal data or raw production payloads. Redact at the source.
- Do not use the log to restate the diff. Record the choices the diff cannot explain.
- Do not claim a result the evidence does not show.
