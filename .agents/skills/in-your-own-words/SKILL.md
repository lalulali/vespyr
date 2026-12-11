---
name: in-your-own-words
description: Restate the user's goal, constraints, non-goals and definition of done in one short turn, then ask for correction before work starts. Use before a long brief, a high-impact change, or when the user asks "did you understand?", "repeat that back", or "in your own words".
metadata:
  version: "1.0"
  last_updated: "2026-12-10"
---

# In Your Own Words

## What this skill does

Makes the agent state its understanding before acting. The agent explains what it thinks the user wants, what is out of scope, what it is unsure about, and how it will know the work is done. The user confirms or corrects in one turn.

This is not an interview. The agent does the talking. `/grill-me` does the opposite: it asks the user many questions to extract intent. Use `/grill-me` when the intent is missing or contested; use this skill when the agent needs to prove it heard the request correctly.

## When to use

- The request is high-impact or easy to misread, or the brief is long.
- The brief is long, covers several concerns, or contains implicit constraints.
- The user says "in your own words", "repeat that back", "did you get it?", or "what are you going to do?".
- Before `/design`, `/plan` or `/develop` starts on a high-impact or easy-to-misread change.
- After `/grill-me` closes, to confirm the interview produced the right brief.

Do not use it for a one-line fix, a trivial edit or a task whose acceptance conditions are already explicit.

## Workflow

### Step 1: Read the request and the context

Read the user's message, the relevant artifacts and the current state. Do not ask for facts the repository can answer. Mark anything you cannot verify as an assumption.

### Step 2: Restate in four parts

Keep it short:

1. **Goal** — the outcome the user wants, in one sentence.
2. **Constraints** — the rules that bound the work: compatibility, data, security, cost, timing, audience.
3. **Out of scope** — what the agent will not touch, especially tempting adjacent work.
4. **Done means** — the observable result that proves completion.

Add one line of **assumptions** only when something cannot be checked. Add one line of **blocking questions** only when the answer changes what gets built.

### Step 3: Ask for correction

End with one direct question: "Is this what you want, or should I change something?"

Wait for the answer only when the restatement lists a blocking question. Otherwise state the four parts and continue; the user can correct you mid-run. A correction is not a failure. It is the point of the step.

### Step 4: Continue or hand off

- If the user confirms, continue with the agreed work.
- If the user corrects, restate only the changed part and continue.
- If the answer changes the scope materially, run `/grill-me` or `/unpack-problem` instead of guessing.

## Output shape

```text
Goal: <one sentence>
Constraints: <comma-separated or short bullets>
Out of scope: <short list>
Done means: <observable result>
Assumptions: <only if needed>
Blocking questions: <only if needed>

Is this what you want, or should I change something?
```

## Boundaries

- Do not turn the restatement into a plan, a task list or a design document.
- Do not ask questions the user already answered or the repository can answer.
- Do not use it to delay obvious work. If the request is clear, state the four parts and proceed.
- Do not treat the agent's restatement as approval. The user confirms.
- On an ambiguous request (DNA 4 confidence 0.50–0.85), the Track Fork card replaces this skill. Do not stack both.
