---
name: formal-verification
description: Create or maintain a project-local formal verification harness that checks one high-value property with an installed model checker or prover. Use when concurrency, retries, state machines, parsers or unsafe code need proof beyond tests, or when an existing formal check has drifted from the code.
metadata:
  version: "1.0"
  last_updated: "2026-12-10"
---

# Formal Verification

## What this skill does

Builds and maintains a project-local skill that checks one property the code promises, using a tool the project can actually run. The check covers every case in a stated scope, not only the cases someone wrote a test for.

Most repos should not start here. Use it where a bug is expensive and tests reach the bad case poorly: concurrency, retries, state machines, parsers, protocols, unsafe code or a data invariant.

Two modes:

- **Create** — choose one target property, pick the cheapest tool that can check it, prove the check can fail, and leave a project-local skill.
- **Maintain** — find the code covered by an existing check, update the model or harness after code changes, rerun it, and separate verification drift from a real bug.

This skill never installs a toolchain. If the repo does not already have TLC, Lean or another verifier, use a static model or generated tests and label the result unverified.

## When to use

- A race, retry loop, state machine or parser has a property that tests only sample.
- A bug would be costly and the failing case is hard to reproduce.
- An existing formal check no longer describes the code it covers.
- A reviewer asks for a proof, model or counterexample rather than another test.

Do not use it for ordinary business logic, UI layout, or a property a unit test already checks deterministically.

## Create mode

### Step 1: Choose the target

Pick one promise where a break harms users and tests rarely reach the bad case. Good targets:

- every order of steps in a small state machine;
- every input up to a stated bound;
- memory safety or an overflow invariant;
- a parser or protocol invariant.

Do not pick the easiest thing to verify. Pick the property that matters most.

### Step 2: Pick the tool from the question

- **Bad event order** — a model checker over a small model, usually TLC.
- **Every input to the code** — a verifier that runs on the code, such as a bounded model checker or a contract checker.
- **Every size, no bound** — a proof assistant, such as Lean.
- **No verifier for this language** — generated inputs against the real code; say that this is testing, not proof.

Prefer a tool the project already has. If none is installed, stop at the static model and label it `unverified`; installing a toolchain is a separate, explicit user decision. Record why the tool was chosen.

### Step 3: Make the check able to fail

A check you have never seen fail proves nothing. Break the property on purpose, such as removing a guard or reordering a step, and confirm the check reports it. Then restore the code.

### Step 4: Generate the project-local skill

Write `.agents/skills/check-<area>/SKILL.md` with:

- the property in one plain sentence;
- the harm if it breaks;
- the code files and functions covered;
- the bounds and assumptions;
- the tool and its exact version;
- the exact command that runs the check;
- the wall-clock bound; over it, report `inconclusive (timeout)`, never a pass;
- the commit at which the model was last confirmed to describe the code;
- how to tell a real bug from a modeling error;
- how to update the model when the code changes on purpose.

No placeholders. The next agent must be able to run it cold.

### Step 5: Hand off honestly

Report what is verified, the tool and why, the bounds, what the check found in plain words, how to run it, and what it does not cover. If the check found a real bug, report it; do not weaken the property to get a pass.

## Maintain mode

1. Locate the `.agents/skills/check-*` skill whose recorded command matches the failing check. If no record exists, stop and report `blocked — no verification record`.
2. Run each check before changing anything and record the result.
3. Diff every covered file from the recorded sync commit to now. Read the commits. Look for code that moved, split or newly touches the guarded state.
4. Classify each change:
   - no effect on the property;
   - the model no longer describes the code;
   - the promise changed on purpose, with evidence;
   - the promise may be broken.
5. Update the model from the code, not from what makes the check pass. Change a property only when the promise changed on purpose.
6. Rerun. A pass must still be able to fail; break the new code and confirm the check catches it. A failure must be replayed against the real code; if every step can happen, it is a bug.
7. Update the coverage list and sync commit. Move the sync commit only after the model describes the new code. Report `in sync`, `updated`, `bug` or `blocked`.

## Boundaries

- Never edit product code during a maintenance run unless the user asks.
- Never weaken a property or model to make a check pass.
- Never claim a proof when no verifier ran.
- Never install a toolchain without explicit approval.
- Keep the verification change separate from any product fix.
