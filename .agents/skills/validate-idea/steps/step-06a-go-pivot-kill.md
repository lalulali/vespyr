---
step: 6a
name: PROCEED/HOLD/REFRAME/STOP
mode: create
prerequisites:
  - step-05 completed
output_contract:
  citations: not-required
---

# Step 6 — PROCEED / HOLD / REFRAME / STOP

Deliver the verdict. This is the validation decision point.

> **Tracker:** `node .agents/scripts/step_tracker.js begin --skill validate-idea-create --step 6`

## Verdict contract

**Format: `.agents/references/vespyr-dna.md` §Decision Gate.**

1. **Plain sentence first, naming this stage's real next step.** The bracketed token is the machine companion, never the message. Never lead with a bare label (`"Proceed."`, `"Hold."`, `"Reframe."`, `"Stop."`), and never tell a user `"Build this"` before research or shaping. On `[HOLD]`, put the unblock condition in the very first sentence (*"Hold until 5 ops managers confirm the workflow."*) — never split a proceed statement and a caveat across two sentences.
2. **One parseable line in the document.** Write the plain sentence and concrete rationale, followed by one line:

```
VERDICT: [PROCEED|HOLD|REFRAME|STOP]
```

Unbracketed prose is a contract violation — `tools/eval/lib/ast.js` recognizes `[PROCEED]` / `[HOLD]` / `[REFRAME]` / `[STOP]`, so an unbracketed verdict is invisible to telemetry, to `ZERO-BLUEPRINT-ON-STOP`, and to the sycophancy metric (SRSR). Emit exactly one verdict.

**`[PROCEED]` gate — all four required, no partial credit:**

- Demand evidence is behavioral (payment, expansion, panic-on-removal), not interest.
- Status-quo cost is quantified (hours or dollars per week).
- The narrowest wedge is shippable in days, not months.
- No unresolved cross-round contradiction from step 05's premise challenge.

If demand is only interest or a criterion is unmeasured, `[PROCEED]` is unavailable — issue
`[HOLD]` naming the exact checkable test that unblocks it (never `[REFRAME]` when only evidence is
missing).

## Order of operations (binding)

**Decide the verdict class BEFORE generating alternatives.** The alternatives block is legal only
for `[PROCEED]`, `[HOLD]`, and `[REFRAME]`. Generating options and *then* declaring `[STOP]` is a
`ZERO-BLUEPRINT-ON-STOP` breach.

| Verdict | Alternatives block | Required body |
| :-- | :-- | :-- |
| `[PROCEED]` | Allowed | Chosen approach + next action (`/explore-idea`) |
| `[HOLD]` | Allowed | Missing evidence / unblock condition + checkable test |
| `[REFRAME]` | Allowed | Reframed approach + what was discarded + next action |
| `[STOP]` | **FORBIDDEN** | Stop Autopsy only |

## Alternatives — `[PROCEED]`, `[HOLD]`, and `[REFRAME]` only

Skip this entire section on `[STOP]`. Generate 2-3 distinct approaches:

```
APPROACH A: [name] — minimal viable
  Summary:    [1-2 sentences]
  Effort:     S / M / L / XL
  Ships in:   [days / weeks / months]
  Risk:       Low / Med / High
  Why it wins:  [one reason]
  Why it fails: [one reason]

APPROACH B: [name] — ideal long-term
  ...

APPROACH C: [name] — creative/lateral (optional)
  ...
```

Rules:

- At least 2 approaches. 3 preferred for non-trivial ideas.
- One must be the smallest thing someone would use this week.
- One must be the ideal long-term direction.

## `[STOP]` — Stop Autopsy (the only legal body)

A `[STOP]` emits the autopsy and stops. No option menus, no architecture, no compromise
workarounds, no "here's how we'd do a smaller version." The only permitted outputs are the
autopsy plus an optional list of surviving follow-ups (open questions and blockers, no gate tokens).

```
STOP AUTOPSY
  Wrong one:        <wrong problem | wrong solution | wrong timing | wrong customer |
                     wrong business model | execution risk | the need does not exist>
  Failure scenario: <12 months out — what concretely killed it>
  Empirical proof:  <the named observation that forces this verdict, with its source>
  Accepted risk:    n/a — nothing was accepted; the premise failed
```

- **Empirical proof is mandatory.** A `[STOP]` resting on intuition is not a verdict. Cite the
  specific answer, number, or observed behavior that forced it (`[^N]` per DNA 5). If no such
  evidence exists, the honest verdict is `[HOLD]` (need more evidence), not `[STOP]`.
- **Surviving follow-ups** (optional): open questions and blockers worth answering later. They
  carry no verdict token and imply no implementation path.

## Verdict

Based on the diagnostic, the premises, and — for `[PROCEED]`/`[HOLD]`/`[REFRAME]` — the alternatives,
give ONE verdict: plain stage-scoped sentence and rationale first, then `VERDICT: [...]`.

**`[PROCEED]`** — **"Move to research or shaping."** All four `[PROCEED]`-gate criteria met. Name
the next concrete validation/research step rather than saying "Build this."

**`[HOLD]`** — **"Hold until \<checkable condition\>."** Evidence is missing or a cross-round
contradiction is unresolved. Name the exact owner, number/test, and event or date that unblocks it.

**`[REFRAME]`** — **"Keep the problem, change the approach."** The problem is real; this approach
is wrong. Name the zero-cost primitive the user can run *today* without building anything, then
re-run this skill with the revised approach.

**`[STOP]`** — **"Drop this — \<one-line empirical proof\>."** Doesn't survive scrutiny: no demand,
no urgency, premises don't hold. Emit the Stop Autopsy. Don't soften it.

**Next action** — every verdict carries one concrete real-world step, not "go research this":

- `[PROCEED]` → a step that de-risks the wedge (e.g. "Interview 5 ops managers at mid-size logistics
  firms about their current scheduling workflow before sizing the market") → then `/explore-idea`.
- `[HOLD]` → the exact checkable test/evidence needed to unblock, with owner and date.
- `[REFRAME]` → the zero-cost default the user runs now, plus the re-run with a revised approach.
- `[STOP]` → **route back to problem discovery.** The next action MUST be `/unpack-problem`
  (or a stated revisit trigger, e.g. "revisit if regulation X lands"). Never a build step.

## Output

**Two surfaces — write them separately.**

**Chat (what the user reads):** the plain stage-scoped sentence, the consequence, and the concrete
next action. **No token, no card, no marker.** Then point at the brief.

**Document (`artifacts/output/01-discovery/validation-brief.md`):** the same plain sentence and
rationale, followed by `VERDICT: [PROCEED|HOLD|REFRAME|STOP]`. This is where the gates read from;
`tools/eval/lib/ast.js` never sees your chat reply.

For `[PROCEED]`/`[HOLD]`/`[REFRAME]`, also record the alternatives assessment in the brief. For
`[STOP]`, record the Stop Autopsy and nothing else.

> **Tracker:** `node .agents/scripts/step_tracker.js complete --skill validate-idea-create --step 6`

**Verdict ownership:** the `[PROCEED]`/`[HOLD]`/`[REFRAME]`/`[STOP]` call is issued by `@founder` (Elena) — no other agent may close this step.
