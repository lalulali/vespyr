---
name: in-your-own-words
description: Restate in your own words what you think the user's goals are and what problem they're trying to solve. Use when asked to repeat a request back or before non-trivial work that is easy to misread. Do not use to interview for missing intent; use grill-me instead.
metadata:
  version: "1.4"
  last_updated: "2026-12-29"
---

# In Your Own Words

## What this skill does

**Run this first — before any edit, fix, or command.** Never run it after the work as a summary. Proves you understood the request before acting, in plain, natural prose, never a rigid form.

State the **problem and intended outcome in your own framing** (do not echo the prompt verbatim), while keeping exact names, paths, numbers, and constraints untouched so nothing drifts. When it matters, mention in passing what you'll leave alone and any assumption you couldn't verify — skip both when there's nothing to call out.

## When to use

- The user invokes `/in-your-own-words` or asks "did you understand?" / "repeat that back".
- A request is easy to misread and one short restatement prevents wasted work.

Do not use this for trivial edits or to interview for missing intent (use `/grill-me`). On an ambiguous request (DNA 4 confidence 0.50–0.85), the Track Fork card replaces this skill.

Put the restatement at the start of the turn. Stop and ask for the user's confirmation and permission before making any edit, running any fix, or starting development. Do not proceed in the same turn.
