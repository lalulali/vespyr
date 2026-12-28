---
name: design-polish
description: Polish a built web page from AI-looking to publishable using the 27-item optical and unslop checklist plus phone and desktop screenshots. Use when a site or page is built and needs polish before publishing, or when UI looks AI-generated. Do not use for building a page from scratch or editing prose; use design and humanize instead.
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Design Polish

## What this skill does

Takes a built page from AI-looking to publishable by audit, checklist, and screenshots — never by redesign. Builds directly on `.agents/templates/architecture/repo-guardrails-template.md` §4 and `.agents/templates/product/design.md`.

## When to use

- A site or page is built and needs a pre-publish polish pass.
- Rendered UI feels generic, cramped, or AI-generated.

Do not use this skill to design or build a page from scratch (use `/design` and `/develop`), or to rewrite prose (use `/humanize`).

## Workflow

### Step 1: Audit first, fix second

No redesign, no content rewrite, no design-system swap. If a color must change, keep its meaning and change only the shade.

Run the deterministic source check against explicit paths:

```bash
node .agents/skills/design-polish/scripts/design_checks.js --path <file-or-dir> --json
```

Exit `0` means no static findings, `1` means findings, `2` means the check could not run (never treat exit `2` as a pass).

### Step 2: Apply the 27-item checklist

- **Layout and alignment:** (1) reduce shared alignment lines, (2) keep buttons on one line, (3) zero horizontal overflow at `375px`, (4) `svh` on full-screen sections, (5) hang quote marks outside text block.
- **Colour, shadow, and type:** (6) same-hue shades, (7) eased gradients, (8) hue-tinted shadows (no grey shadow on color), (9) no thin small text (`weight >= 400` under `14px`), (10) slashed zeros in code samples, (11) keep existing design system.
- **Motion:** (12) `>= 24 fps` compositor-only motion (`transform`/`opacity`), (13) fade overlapping elements as a group, (14) active highlights do not shift layout.
- **Accessibility and meaning:** (15) visible focus ring (`focus-visible`), (16) urgency stated in words, not red alone.
- **Publishing:** (17) `<title>`, `og:title`, `og:description`, and `og:image` set.
- **Component habits (unslop):** (18) no coloured left borders, (19) delete extra repeating text, (20) never nest modals, (21) plain copy, (22) critique then delete more, (23) badges for exceptions only, (24) reserve space for images/skeletons (no layout shift), (25) full-row click targets, (26) avoid emojis as icons, (27) one skeleton pattern matching content shape.

### Step 3: Screenshot before claiming any visual pass

Capture phone width (`375px`) and desktop width (`1280px`) via `verification-harness` (S10). Reading source code alone never passes a visual item. Mark anything not visually checked as `unverified`.

### Step 4: Effects cap (only when motion is needed)

Pick **at most two** from: magnetic button, stacking cards, number ticker, text scramble, shared element transition. Before implementing each chosen effect, state its: `trigger`, `duration`, `easing`, `mobile behavior`, `reduced-motion behavior`, and `performance cost`. Never ship all five.

### Step 5: References before invention

Name real app patterns studied (not adjectives like "modern" or "premium"). Before recommending a React component library, read `references/component-libraries.md` and re-check the live pricing page — cached notes are not guarantees.
