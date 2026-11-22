---
name: design
description: Defines product requirements from validated ideas, then produces detailed developer-ready specs. Use when the user says "design this", "write the PRD", "turn my prototype into requirements", "write user stories", "review the design", "design a prototype", or invokes /design. Covers prototype-first entry (static HTML/Tailwind CDN or Next.js/React/shadcn component battery), plus create, edit, and validate modes; routes the prototype track and requires designer–tech collaboration before handoff.
metadata:
  version: "1.2"
  last_updated: "2026-09-30"
---
# Design

<!-- router-skill -->

Bridges exploration and development. Takes validated ideas and turns them into a PRD with requirements, user stories, and detailed product specs with flows, interactions, and visual direction.

## When to invoke
- A validated, shaped, or problem-first brief exists at `artifacts/output/01-discovery/` and the user wants requirements, user stories, and screen specs produced from it
- The user arrives **prototype-first** — a Figma/Stitch export, a hand-coded HTML mock, or a Vespyr-built prototype — with no PRD yet (reverse mode)
- Specs exist and the user wants them refined (edit mode) or design-reviewed for consistency, accessibility, and gaps (validate mode)
- The user says "design this", "write the PRD", "turn my prototype into requirements", "review the design", or invokes `/design`

## When NOT to invoke
- No brief and no prototype exist yet — run `/validate-idea`, `/shape-up`, or `/unpack-problem` first
- Implementation is the ask and specs already exist and are approved — use `/develop`
- A PRD exists and only the code is missing, with no design question open

## Halt conditions
Any one halts the mode and escalates:
- A prototype is in scope but the `prototype_collaboration.md` checkpoint is missing or unsigned at handoff scope — `prototype_collab_gate.js verify` fails closed; escalate to `@product-designer` + `@tech-lead`
- The reverse-mode parity gate reports ghost or orphan evidence rows — a requirement that traces to nothing observable is a handoff failure, not a formatting preference
- The Step 0 staleness check reports a stale, broken, or partial freeze — halt loudly; do not proceed on a broken kernel
- Create mode is entered on an unvalidated idea at a commitment gate (budget, headcount, or calendar) — escalate to `/grill-me` first per the Intent Escalation Ladder

## Prerequisites
- Reverse mode (two sub-tracks):
  - **`generated`** — Vespyr-built prototype in the project + `artifacts/output/03-strategy/SPEC.md` Spec Kernel (Review 10 §4); no `requirements.md` yet.
  - **`imported`** — externally-authored prototype (Figma export, Google Stitch, hand-coded HTML) placed in `artifacts/input/prototype/`; no SPEC.md required — the kernel is reverse-derived (step-0e); no `requirements.md` yet.
- Create/edit/validate: `artifacts/output/01-discovery/validation-brief.md` OR `idea-brief.md` OR `shaped-brief.md`

  **A user prompt is itself a valid brief.** This skill's own trigger is the user saying
  "design this" or "write the PRD", which produces a prompt and not a file at a canonical
  path. Requiring the artifact above before create mode can start made the primary trigger
  unable to reach the primary mode: a blind run on a clinical trial brief had to fabricate an
  `idea-brief.md` and record a deviation, because the only sanctioned route to the missing
  file was `/explore-idea` — market and competitive research, irrelevant to an internal,
  already-funded product.

  **Normalise, do not fabricate.** Write the prompt to the canonical path and label its
  provenance:

  ```markdown
  # Idea Brief
  <!-- DERIVED FROM THE USER PROMPT by /design step 01a. Not produced by /validate-idea,
       /shape-up, or /unpack-problem. No upstream research was commissioned. -->
  ```

  Then mark every unavailable upstream artifact `[ABSENT — not commissioned]` rather than
  running `/explore-idea` to manufacture one. A brief that says which research you skipped,
  and why, is more useful than market analysis of a market you are not entering.

  Only escalate to `/validate-idea`, `/shape-up`, or `/unpack-problem` when the prompt is
  genuinely an unvalidated idea at a commitment gate — budget, headcount, or calendar. That
  is the escalation the Intent Ladder requires; it is not an entry fee.
- `artifacts/output/02-research/market-analysis.md` (optional if entering via `shape-up` with all assumptions verified)
- `artifacts/output/02-research/competitive-analysis.md` (optional if entering via `shape-up`)
- `artifacts/output/02-research/user-personas.md` (optional if entering via `shape-up`)
- `artifacts/output/02-research/journey-map.md` (optional — written by `/journey-map`, consumed by screen specs)
- `artifacts/output/02-research/usability-test-kit.md` (optional — ux-researcher kit; results return via ux-research-report.md)

If entering from `shape-up` with all assumptions verified, research artifacts are optional.
If entering from `explore-idea`, all research artifacts should exist. If any are missing, load `explore-idea` first.

## Skill chain
- Prev: `explore-idea` or `shape-up`
- Next: `develop`

## Primary personas
- `@product-manager` — owns requirements, user stories, and PRD scope
- `@product-designer` — owns screen specs, design tokens, and product spec

These personas are invoked by step files. The router declares them so the agent knows which reasoning personas are active for this skill before loading steps.

## Harness adherence (non-negotiable)
> **Intent gate:** entering Create mode on an unvalidated idea at a commitment gate (budget/headcount/calendar about to be committed)? Escalate to `/grill-me` first (Intent Escalation Ladder Level 3 — `vespyr-dna.md`). Ordinary ambiguities stay at Levels 0–2.

- Follow the step sequence for the selected mode exactly. Do NOT skip steps or reorder them.
- Each step file is a contract. Read it fully before executing. Step files override general guidelines.
- Mode detection is automatic. The router decides reverse/create/edit/validate (reverse checked first, A1). Do NOT ask the user which mode unless the intent is genuinely ambiguous.

## Mode selection + routing
Detect by checking for existing artifacts + parsing user wording:
**Step 0 — Scope Gate (non-skippable):** anchor scope first via `steps/step-00-scope-and-decision-anchoring.md`; the selected mode is the locked track. Step 0 also runs the staleness hook (`step0_staleness.js` — a stale, broken, or partial baseline hash blocks every mode; script failure halts loudly). `step_tracker.js` exits 1 if Step 1 begins without a locked track.
Intent triage at gate: Clear (C ≥ 0.85) runs the locked track; Ambiguous (0.50–0.85) halts to a 2–3 Track Fork; Trivial (C < 0.50) executes directly. Gate enforced in all `step_tracking` modes including `off` (DNA 4).

- **Reverse (checked FIRST — A1)** → `prototype-inventory.md` exists ∧ no `requirements.md`; or the user arrives prototype-first (prototype source present, no requirements). Two sub-tracks resolved at Step 0:
  - **`generated`** (Vespyr-built prototype + existing SPEC.md kernel) → `steps/step-01d-ingest-prototype.md`.
  - **`imported`** (external prototype in `artifacts/input/prototype/`, no SPEC.md) → `steps/step-01e-ingest-imported.md`, then `steps/step-00e-derive-kernel.md`.
- **Create** → no `requirements.md` or `product-spec.md` exists (and no prototype-first signal). Route: `steps/step-01a-load-prd-brief.md`
- **Edit** → artifacts exist, user wants to refine. Route: `steps/step-01b-load-existing.md`
- **Validate** → artifacts exist, user wants design review. Route: `steps/step-01c-heuristic-eval.md`

If unclear, ask: "Are you designing from scratch, refining existing specs, reviewing a design, or turning a prototype into a PRD?"

## Prototype track gate (two supported ways)

The design skill supports two explicit prototype tracks. The user prompt is authoritative; project detection is evidence, not permission to override an explicit request.

| Track | Use when | Runtime | UI contract | Lint contract |
|---|---|---|---|---|
| `static-html` | Early exploration, visual/interaction validation, or a quick prototype | Vanilla HTML/CSS/JS + Tailwind Browser CDN | shadcn-flavored visual language: semantic tokens, familiar component patterns, responsive states; **not actual shadcn components** | No React, Next.js, or `@shadcn/lint` requirement. Validate the CDN, token layer, states, and interactions in R1. |
| `nextjs-component` | Engineering-ready prototype, reusable components, or a direct path to implementation | Next.js + React + Tailwind + shadcn source components | Real shadcn components and project `components.json` | `npm run lint` must execute `@shadcn/lint` with zero `shadcn/*` violations. |

At Step 0, resolve the track in this order:

1. An explicit user choice wins (`static HTML/CDN` or `Next.js/React/shadcn`).
2. A recorded project preference may supply the default, but never overrules an explicit user choice.
3. If no choice is recorded and prototyping is in scope, pause with a two-track fork: **static HTML** (recommended for simple exploration) or **Next.js component battery** (recommended when the prototype is intended for implementation). Do not silently choose based on `shadcn_gate detect`.
4. Record the selected track and runtime in `project-context.md` through the memory controller.

Run the deterministic helper with the selected track:

```bash
node .agents/scripts/shadcn_gate.js detect --track <static-html|nextjs-component> --json
node .agents/scripts/shadcn_gate.js verify --track <static-html|nextjs-component> --prototype <file> --json
```

For `static-html`, `verify` checks the HTML source, Tailwind CDN reference, token layer, critical states, feedback states, and absence of an unintended React/Next implementation; `@shadcn/lint` is explicitly not applicable. For `nextjs-component`, it requires a real component source tree, Next/React/Tailwind/shadcn evidence, and an executed clean `npm run lint` path with `@shadcn/lint`. `auto` remains available for detection-only diagnostics, not for a committed prototype decision.

The shadcn MCP remains optional for the `nextjs-component` track; MCP never gates design.

## Create mode step sequence
1. Load PRD Brief → `steps/step-01a-load-prd-brief.md`
2. Define Personas → `steps/step-02a-define-personas.md`
3. User Stories → `steps/step-03a-user-stories.md`
4. Screen States → `steps/step-04a-screen-states.md`
5. Design Tokens → `steps/step-05a-design-tokens.md`
6. Handoff → `steps/step-06a-handoff.md`

## Prototype collaboration checkpoint

Prototyping is a cross-functional phase, not a designer-only artifact. When a prototype is in scope, `@product-designer` and `@tech-lead` must review it before downstream synthesis or handoff. For architecture-impacting work, `@architect` joins the review.

The checkpoint uses `.agents/templates/product/prototype-collaboration-template.md` and records `prototype-collaboration.md` with:

- selected track (`static-html` or `nextjs-component`) and runtime
- prototype URL/file and the observed states/interactions reviewed
- token and responsive mapping
- static-to-component mapping (for `static-html`) or component/API boundary (for `nextjs-component`)
- accessibility, feasibility, and implementation risks
- decisions, open questions, and a collaborator state of `SATISFIED` or `BLOCKED`

A missing checkpoint is a handoff failure. Run `node .agents/scripts/prototype_collab_gate.js verify --record <collaboration> --track <track> --prototype <prototype> --scope <handoff|r1-evidence> --json`. The `r1-evidence` scope validates bounded evidence extraction and may preserve an explicit `Implementation handoff: BLOCKED`; the `handoff` scope requires accessibility, feasibility, and aggregate sign-off. Stale, mismatched, unsigned, or out-of-scope records fail closed. Do not convert a static prototype into a component implementation implicitly; record the conversion as a separate decision.

## Reverse mode step sequence (prototype-first)

Two sub-tracks share the same synthesis spine (Evidence Ledger → PRD synthesis → parity gate). They differ only in ingest source and kernel origin.

**`generated` sub-track** (Vespyr-built prototype, existing SPEC.md kernel):
1. Ingest Prototype → `steps/step-01d-ingest-prototype.md`
2. Evidence Ledger → `steps/step-02d-evidence-ledger.md`
3. PRD Synthesis (looped create steps 02a→05a, ledger as fixed input) → `steps/step-03d-prd-synthesis.md`
4. Parity Gate → `steps/step-04d-parity-gate.md`
5. Spike Rollback (Sync Contract v2 — invoked only on QA falsification) → `steps/step-05d-sync-contract.md`

**`imported` sub-track** (external prototype in `artifacts/input/prototype/`, kernel derived):
1. Ingest Imported Prototype → `steps/step-01e-ingest-imported.md`
2. Derive Spec Kernel → `steps/step-00e-derive-kernel.md` (reverse-derives SPEC.md; runs only when no kernel exists)
3. Evidence Ledger → `steps/step-02d-evidence-ledger.md`
4. PRD Synthesis → `steps/step-03d-prd-synthesis.md`
5. Parity Gate → `steps/step-04d-parity-gate.md`
6. Spike Rollback (only on QA falsification) → `steps/step-05d-sync-contract.md`

**Tracking note.** Step 3 above re-runs the create-mode authoring steps `02a`→`05a` with the
Evidence Ledger as fixed input (see `step-03d-prd-synthesis.md`). Those step files declare
`mode: create`, so a `--skill design-reverse` tracker listing shows only the `d`/`e` steps and
omits the synthesis work reverse mode actually performs. That is correct — the files are
create steps and their tracking labels are shared — but the tracker's list is **not** a
complete account of what a reverse run does. Track the synthesis loop against
`design-create` steps 2–5, and use `design-reverse` for steps 0e–5d.

**What the baseline hash can promise:** both sub-tracks record a SHA-256 of the prototype file and compare against it later, so a drift is always detectable. They differ in how strong that promise is. The `generated` sub-track uses a **prototype baseline hash** — Vespyr made the file, so it can promise nothing will change it. The `imported` sub-track uses an **import baseline hash** — it proves the file you gave me is unchanged since ingest, but **cannot** detect edits made in the origin design tool (Figma/Stitch). Keeping the imported snapshot in sync with the design tool is a human responsibility; the engine enforces file parity only, never origin parity.

## Edit mode step sequence
1. Load Existing → `steps/step-01b-load-existing.md`
2. Identify Gaps → `steps/step-02b-identify-gaps.md`
3. Revise → `steps/step-03b-revise.md`
4. Finalize → `steps/step-04b-finalize.md`

## Validate mode step sequence
1. Heuristic Eval → `steps/step-01c-heuristic-eval.md`
2. Consistency Check → `steps/step-02c-consistency-check.md`
3. Accessibility Check → `steps/step-03c-a11y-check.md`
4. Lock & Handoff → `steps/step-04c-lock-handoff.md`

## Done when
Common to all modes:
- `@memory-controller session-write` has run, and the chat reply stated the outcome as one plain sentence with the consequence and the next action — never a bare gate token

**Create mode:**
- `requirements.md` and `user-stories.md` exist with at least one **real** story each. A copy of `user-story-template.md` satisfies the template's shape and no requirement — `template_conformance.js` now rejects it, and rejects a story that defines no acceptance criterion
- `product-spec.md` (plus `design.md`) exists with screen states, design tokens, and accessibility coverage
- **Every screen state table carries the four accessibility states** — keyboard, screen-reader, zoom/reflow, reduced-motion — as rows with acceptance criteria, not as a note. `step-04a-screen-states.md` defines them. "Accessibility coverage" is not satisfied by an NFR row and a checkbox: a blind run found create mode carried accessibility in exactly one line of prose, and the dedicated a11y step lives in **validate** mode's sequence, so the mode where screens are specified never ran it
- **If the brief names an affected user group, a persona exists for it** — a persona, not a paragraph, because a persona is what makes a focus order or an announcement a decision rather than a guess
- The selected prototype track and runtime are recorded in `project-context.md`
- `prototype-collaboration.md` exists with a `SATISFIED` disposition whenever prototyping was in scope

**Reverse mode:**
- The parity gate passes with zero ghost rows, and every FR/NFR, story, AC, screen state, and token decision cites at least one `L-NN` Evidence Ledger row

**Validate mode:**
- `ux-research-report.md` carries a **Review Gate** verdict — `VERDICT: [CONFIRMED]` / `[PARTIAL]` / `[FALSIFIED]`, bracketed so `tools/eval/lib/ast.js` can read it — preceded by a plain sentence a non-expert can act on
- The verdict is derived from the 🟢/🟡/🔴 scorecard that is in the same file, so the number in `Because:` matches the findings above it

**Edit mode:**
- `gap-map.md` carries the Review Gate verdict (`[CONFIRMED]` / `[PARTIAL]` / `[FALSIFIED]`), and every revised section has a change record naming the finding it closed
- Sections that hit the 2-cycle limit are named as open blocking findings, not carried forward silently

A mode with no completion contract is an unbounded step: the run ends when the agent gets bored, not when the work is done.

## Output artifacts

Full paths, so `step_tracker.js audit` can decide whether this skill ran untracked:

- `artifacts/output/03-strategy/requirements.md`
- `artifacts/output/03-strategy/user-stories.md`
- `artifacts/output/03-strategy/product-spec.md`
- `artifacts/output/03-strategy/product-spec.html`
- `artifacts/output/03-strategy/design.md`
- `artifacts/output/03-strategy/gap-map.md` — edit mode; holds the Review Gate verdict
- `artifacts/output/02-research/ux-research-report.md` — validate mode; also holds its verdict.
  Required in validate mode, optional in create mode.
- `artifacts/output/03-strategy/measurement-plan.md` — optional
- `artifacts/output/03-strategy/prototype-inventory.md` — reverse mode
- `artifacts/output/03-strategy/parity-report.md` — reverse mode
- `artifacts/output/03-strategy/prototype-collaboration.md` — whenever prototyping is in scope

Also written: `requirements.md`, `user-stories.md`, `product-spec.md`, `product-spec.html`, `design.md`, plus `measurement-plan.md` and `ux-research-report.md` (optional). When prototyping is in scope, also require `prototype-collaboration.md` with the selected track/runtime and designer–tech disposition.

**Validate mode's verdict lives in `ux-research-report.md`, not a separate file.** That file is required in validate mode — it is the only artifact carrying the gate. It is optional in create mode, where the gate is mechanical (`template_conformance.js`, `anti_generic_check.js`, `prototype_collab_gate.js`) and reports its own pass/fail.

Before handoff, run `node .agents/scripts/gate_preflight.js --root . --track <track> --prototype <file> --json` once. It runs every mechanical gate read-only and reports all failures in one pass, with each gate's fix hint. It is aggregation only: every gate stays authoritative and a failed gate still blocks. Do not fix gates one at a time by re-running — fix the reported lines, then re-run the preflight.

## Two surfaces — every mode

`/design` has four modes and they all end by telling the owner something. The rule is
stated here once because it applies to **all** of them, not to one step:

- **Document surface** — the canonical artifact carries the machine record: plain sentence
  first, then the bracketed card. Every gate token must be **bracketed**, because
  `tools/eval/lib/ast.js` only reads bracketed forms.
- **Chat surface** — the reply carries the human sentence, the consequence, and the next
  action. **Never** a gate token, and never a card field (`VERDICT:`, `Survived:`,
  `Because:`, `Next:`). A reader who has never seen this engine must be able to act on the
  sentence alone (`.agents/references/vespyr-dna.md` §Two surfaces).

State the consequence, not the label. `[PARTIAL]` is not "partial" — it is "the flow works,
but six states are unusable with a keyboard and none of that is fixed yet; @product-designer
owns it."

Per-step detail lives in the step files; this is the contract they all inherit.

## Which gate, when

This skill emits three different gates, and they are not interchangeable. Collapsing them is how a design review ends up reading as a build decision.

| Gate | Emitted by | Vocabulary | Answers |
|---|---|---|---|
| **Decision** | never | `[GO]` / `[RESHAPE]` / `[NO-GO]` | *should this be built* — owned by `/validate-idea` and `/shape-up`, **not** by `/design` |
| **Review** | validate mode (step 04c) | `[CONFIRMED]` / `[PARTIAL]` / `[FALSIFIED]` | *are these existing artifacts sound* |
| **Collaboration** | prototype checkpoint | `SATISFIED` / `BLOCKED` | *did designer and tech agree on the prototype* |

So `/design` must never write `[GO]` to mean "the design looks fine". Validate mode is judging artifacts that already exist, which is a Review Gate claim (`.agents/references/glossary.md`).

## Canonical document contracts

Create and reverse mode use the same document formats. The templates are authoritative; a compact report is not an acceptable substitute for `requirements.md` or `user-stories.md`.

| Artifact | Canonical source | Required output |
|---|---|---|
| `requirements.md` | `.agents/templates/product/prd-template.md` | Preserve the numbered PRD structure (§§1–14). Reverse mode fills §14 with the Evidence Ledger and mirrors `[OPEN]` questions to §12; create mode leaves reverse-only material explicitly not applicable. |
| `user-stories.md` | `.agents/templates/product/user-story-template.md` | Preserve the backlog tree, Epic → Feature → Story hierarchy, metadata, Business/Technical Requirements, Gherkin `AC-H`/`AC-U`/`AC-E`, UI/UX notes, data notes, out-of-scope items, and open questions. |
| `product-spec.md` / `design.md` | `.agents/templates/product/product-spec-template.md` / `.agents/templates/product/design.md` | Use the existing screen-spec and design-token templates; do not replace them with an evidence summary. |

In reverse mode, every authored persona, FR/NFR, story, acceptance criterion, screen state, and token decision must cite one or more `L-NN` Evidence Ledger rows. Keep the template's `Traces to PRD` field and append the ledger IDs to that field (or to the AC evidence line); do not replace the FR reference. A missing template section or required story field is a handoff failure, not a formatting preference.

## State & memory integration
At start, run: `node .agents/scripts/orchestrator_state.js status`, then `next`.

> **Neither `status` nor `next` is read-only.** Both create `artifacts/output/pipeline-state.json`,
> `artifacts/output/sprint-status.yaml`, and `artifacts/memory/project-context.md` on a tree
> where they do not exist; `next` can also flip the active phase from `pending` to `in-progress`.
> Measured from an empty tree: `status` alone creates all three. A blind run was told
> "`status` alone if you want to look without changing anything" and found otherwise — so that
> sentence was wrong, and it was my own error, not the reader's.
>
> To inspect without writing, read the files directly. There is no read-only variant. Also: `@memory-controller load product-manager [design — {feature}]`

**After PRD + user stories (create step 3 / edit step 3):** Write key product decisions:
```
@memory-controller write active-decisions.md
### [PRODUCT] {feature} design decisions [date: YYYY-MM-DD] [agent: @product-manager]
{key decisions: scope boundaries, prioritized stories, deferred items}
**Status:** active
```

**Memory:** Final step in each mode closes with `@memory-controller session-write` — mandatory per GUARDRAILS §Session Continuity. Include the selected prototype track, runtime, and collaboration disposition when prototyping was in scope.
