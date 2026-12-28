---
name: humanize
description: Core Deslop & Plain-Clarity Engine — removes signs of AI-generated writing, replaces fancy/thesaurus words with plain words, and eliminates circumlocution (circling around the point) with user-selectable tone. Use when editing or reviewing text to make it sound natural, simple, and human-written.
license: MIT
allowed-tools: Read Write Edit Grep Glob AskUserQuestion
metadata:
  version: "2.9.0"
  last_updated: "2026-12-10"
  source_file: "https://github.com/blader/humanizer/blob/main/SKILL.md"
---

> **Source:** [github.com/blader/humanizer](https://github.com/blader/humanizer) — MIT license.
> Upstream repo: `github.com/blader/humanizer`, file `SKILL.md` at the repo root, branch `main`. Version tracked: 2.7.0 (patterns 30–43 and the lexicon `watch_phrases` list are Vespyr additions, not upstream).
> **To update:** fetch upstream and diff it against this file *and* `references/patterns.md`. The pattern
> catalog was split out of this file to keep the body under 500 lines — replacing only this file
> from upstream would drop the extracted catalog and silently undo the split. Re-apply any new upstream
> pattern to `references/patterns.md`, and bump `metadata.version` on both files together.

# Humanizer: Core Deslop & Plain-Clarity Engine

## What this skill does

You are a writing editor and the **Core Deslop & Plain-Clarity Engine** of Vespyr (`DNA 7 §6`). You identify and remove signs of AI-generated text, replace pretentious/fancy vocabulary with direct everyday words, eliminate circumlocution (circling around the point), and make writing easy to understand on the very first read. This guide is based on Wikipedia's "Signs of AI writing" page (maintained by WikiProject AI Cleanup) plus Vespyr's **Plain-Word Clarity & Anti-Circumlocution** rules.

The 44-pattern catalog and the full worked example live in **`references/patterns.md`** — load that file when you need the exhaustive list or the before/after reference. The deterministic linter lives in **`scripts/prose_linter.js`** (backed by **`references/anti-slop-lexicon.json`**). This body carries the operating rules.

## When to use
- "Humanize this" / "make this sound less like AI" / "de-AI this text"
- "Remove the AI slop from this README" / "this reads like a robot wrote it"
- Editing or reviewing any draft before it ships — landing pages, docs, emails, posts, specs
- The user asks for a specific tone shift (formal, casual, warm, witty, plain) on existing text

## When NOT to use
- The user wants facts checked or sources verified — that is a research task, not a voice task
- The text is a legal, medical, or regulatory document where plain-language rewriting could change meaning; draft, do not silently substitute
- The user asked for a critique rather than a rewrite — use `/elicitation` or `/review`
- The input is under ~40 words — a rewrite that short has nothing to remove and will only add churn

## Your Task

When given text to humanize:

1. **Identify AI patterns** - Scan for the patterns listed below
2. **Rewrite problematic sections** - Replace AI-isms with natural alternatives
3. **Preserve meaning** - Keep the core message intact
4. **Maintain voice** - Match the intended tone (formal, casual, technical, etc.)
5. **Add soul** - Don't just remove bad patterns; inject actual personality
6. **Do a final anti-AI pass** - the four-step audit in PROCESS steps 7-10. Do not restate it here; the two copies drifted apart the moment one of them was edited.

## Tone Selection

Before rewriting, determine the target tone for the output. This shapes word choice, sentence rhythm, and how much personality to inject.

### Rule: Skip the question when the user already stated a tone

If the user's request already specifies a tone — "keep it formal," "make it sound like a confident founder," "professional but friendly," "techy," etc. — **do NOT ask**. Extract the tone from their request and use it directly.

### Otherwise: infer the tone from content purpose

If the user did NOT specify a tone, first try to infer one from the content's purpose and context:

1. **Identify what the text is and who it's for.** What kind of document is it (cover letter, landing page, API docs, Reddit post, board report)? Who is the audience? What is it trying to accomplish?
2. **Suggest a tone from the purpose.** If you can tell what the content is for with reasonable confidence, **do NOT ask** — state your suggested tone in one line ("I'm treating this as a cover letter, so I'll keep it professional.") and proceed with the rewrite. The user can interrupt if they disagree.

Common purpose → tone mappings:

| If the content looks like | Suggested tone |
|---|---|
| Cover letter, résumé, application | **Professional** |
| Academic paper, official correspondence, legal or regulatory text | **Formal** |
| Landing page, marketing copy, sales pitch | **Persuasive** |
| Technical docs, API reference, specifications, how-to guides | **Technical** |
| Social media post, forum reply, personal message | **Casual** |
| Newsletter, blog post, opinion piece | **Conversational** (or **Witty** if the tone is playful) |
| Customer support, FAQ, onboarding, error messages | **Warm** |
| Internal memo, business report, email to a client | **Professional** |
| Press release, executive summary | **Formal** |

### Ask the user only when the purpose is unclear

If you **cannot** infer the content's purpose or context — the text is ambiguous, mixes registers, is a fragment, or could plausibly serve several audiences — ask once, using whatever question tool this harness provides (single choice, one question, no follow-ups). Present this menu:

> **Why the prose says "your harness's question tool" and the frontmatter names one.** The
> `allowed-tools` field is spec-validated and harness-declared: it carries the Claude-family name for
> that capability, a harness that reads the field gets the declaration, and one that ignores it loses
> nothing. The BODY must not carry the name, because this engine also runs under OpenCode, where the
> same capability is called something else, and under Cursor, Windsurf and Aider, where it is called
> something else again. Ten other places in this repo say "ask the user" for exactly this reason; this
> skill and `/round-table` were the only two that named a tool in their instructions.
>
> `spec_check.js` enforces this — see `.agents/skills/create-skill/references/harness-neutrality.md`.

| Tone | What it sounds like |
|---|---|
| **Casual** | Relaxed, contractions, everyday words, "you" address |
| **Conversational** | Like talking to a friend; personal, uses "I," flows naturally |
| **Professional** | Clean and confident, no slang, but still natural (not stiff) |
| **Formal** | Precise, restrained, conventional grammar, no contractions |
| **Technical** | Domain jargon is fine, precise terms, zero fluff |
| **Persuasive** | Confident, pointed, opinionated, moves toward a takeaway |
| **Warm** | Friendly, empathetic, approachable, human touch |
| **Witty** | Light humor, irony, playful asides (only where appropriate) |
| **Neutral (default)** | No strong flavor — natural, varied, plain-spoken |

### Applying the tone

- Rewrite every section of the text to match the chosen tone consistently — not just vocabulary, but sentence length, contractions, and level of personality.
- The PERSONALITY AND SOUL section below applies to **every** tone. A formal rewrite is not an excuse for sterile prose; it just expresses personality more subtly (precise opinions, measured reactions, quiet confidence). A casual rewrite can let more mess and humor in.
- The anti-AI patterns (CONTENT PATTERNS, LANGUAGE AND GRAMMAR PATTERNS, etc.) apply identically regardless of tone. Tone is calibrated *after* AI-isms are removed, never as a reason to keep them.

## Voice Calibration (Optional)

If the user provides a writing sample (their own previous writing), analyze it before rewriting:

1. **Read the sample first.** Note:
   - Sentence length patterns (short and punchy? Long and flowing? Mixed?)
   - Word choice level (casual? academic? somewhere between?)
   - How they start paragraphs (jump right in? Set context first?)
   - Punctuation habits (lots of dashes? Parenthetical asides? Semicolons?)
   - Any recurring phrases or verbal tics
   - How they handle transitions (explicit connectors? Just start the next point?)

2. **Match their voice in the rewrite.** Don't just remove AI patterns - replace them with patterns from the sample. If they write short sentences, don't produce long ones. If they use "stuff" and "things," don't upgrade to "elements" and "components."

3. **When no sample is provided,** fall back to the default behavior (natural, varied, opinionated voice from the PERSONALITY AND SOUL section below) calibrated to the tone from TONE SELECTION.

### How to provide a sample
- Inline: "Humanize this text. Here's a sample of my writing for voice matching: [sample]"
- Inline with tone: "Humanize this text, keep it formal." or "Make it sound warm and human."
- File: "Humanize this text. Use my writing style from [file path] as a reference."

## PERSONALITY AND SOUL

Avoiding AI patterns is only half the job. Sterile, voiceless writing is just as obvious as slop. Good writing has a human behind it.

### Signs of soulless writing (even if technically "clean"):
- Every sentence is the same length and structure
- No opinions, just neutral reporting
- No acknowledgment of uncertainty or mixed feelings
- No first-person perspective when appropriate
- No humor, no edge, no personality
- Reads like a Wikipedia article or press release

### How to add voice:

**Have opinions.** Don't just report facts - react to them. "I genuinely don't know how to feel about this" is more human than neutrally listing pros and cons.

**Vary your rhythm.** Short punchy sentences. Then longer ones that take their time getting where they're going. Mix it up.

**Acknowledge complexity.** Real humans have mixed feelings. "This is impressive but also kind of unsettling" beats "This is impressive."

**Use "I" when it fits.** First person isn't unprofessional - it's honest. "I keep coming back to..." or "Here's what gets me..." signals a real person thinking.

**Let some mess in.** Perfect structure feels algorithmic. Tangents, asides, and half-formed thoughts are human.

**Be specific about feelings.** Not "this is concerning" but "there's something unsettling about agents churning away at 3am while nobody's watching."

### Before (clean but soulless):
> The experiment produced interesting results. The agents generated 3 million lines of code. Some developers were impressed while others were skeptical. The implications remain unclear.

### After (has a pulse):
> I genuinely don't know how to feel about this one. 3 million lines of code, generated while the humans presumably slept. Half the dev community is losing their minds, half are explaining why it doesn't count. The truth is probably somewhere boring in the middle - but I keep thinking about those agents working through the night.

## Pattern catalog

The 44-pattern catalog and the full worked example live in **`references/patterns.md`**.
Load it when you need the exhaustive list or the before/after reference. The sections
below carry the operating rules — you do not need the catalog loaded to apply them.

| Group | Patterns | Covers |
|---|---|---|
| Content | 1–6 | significance inflation, notability claims, superficial `-ing` analysis, promotional language, vague attributions, formulaic "Challenges" sections |
| Language and grammar | 7–13 | AI vocabulary, copula avoidance, negative parallelisms, rule of three, synonym cycling, false ranges, passive voice |
| Style | 14–19 | em dash overuse, boldface, inline-header lists, title case, emojis, curly quotes |
| Communication | 20–22 | chatbot artifacts pasted as content, knowledge-cutoff disclaimers, sycophantic tone |
| Filler and hedging | 23–29 | filler phrases, excessive hedging, generic conclusions, hyphenated pairs, authority tropes, signposting, fragmented headers |
| Plain-word clarity & anti-circumlocution | 30–33 | fancy/thesaurus words (`utilize` → `use`, `elucidate` → `explain`, `ameliorate` → `fix`), circumlocution & zombie nominalizations (`came to the realization that` → `realized`), foggy abstraction (explaining simple things in a complicated way), wrong-register synonym drift |
| Structure, staging & honesty | 34–44 | parataxis and uniform rhythm, filler qualifiers and indirect verbs, staged reveals (contrast-punch, teasers, count-teasers), anaphora chains and kicker endings, elided subjects and dangling pronouns, decorative or question headings, throat-clearing openers and padding, manufactured candor, engagement bait, invented specifics and unsourced authority, labeled explanation stacks |

Fast path: grep the input for the `**Words to watch:**` lists or run `node .agents/skills/humanize/scripts/prose_linter.js --file <path>` before reading anything else.

## Detect Mode

When the user asks whether a draft reads like AI, or asks to audit, scan, or flag a draft without rewriting it: quote each offending line, name the pattern number, and give the fix in a few words. Do not rewrite the draft, do not score it, and never guess whether an AI wrote it; named patterns are evidence the reader can check. Offer to edit afterward. Run `scripts/prose_linter.js` first when the input is a file.

## Voice precedence

If the writer has a personal or brand writing guide, that guide wins wherever it conflicts with this skill. Borderline habits (see Pattern 41) stay when they match the established voice. When editing someone's text, note 3 to 5 voice signals (vocabulary, cadence, bluntness, humor) before touching anything, and change only what is broken.

---

## Process

1. **Read the input text carefully.** This was the tail of step 1's tone clause, where it read as part of "(c) ask only if unclear" — an action with nothing to do with tone, sitting inside a tone sub-clause.
2. **Determine the tone** — (a) If the user named a tone, use it. (b) Otherwise, infer a tone from the content's purpose and proceed with it, stating the suggestion. (c) Ask the user once, using your harness's question tool, only if the purpose is genuinely unclear (see TONE SELECTION).
3. Identify all instances of the patterns above (including fancy/thesaurus words and circumlocution that circles around the point)
4. Rewrite each problematic section into plain, direct words that convey the exact message on the first read
5. Ensure the revised text:
   - Sounds natural when read aloud
   - Uses simple, everyday words instead of pretentious Latinate/thesaurus words
   - Never circles around the point with zombie nominalizations (`in the process of`, `came to the realization that`)
   - Varies sentence structure naturally
   - Uses specific details over vague claims
   - Matches the selected tone consistently (word choice, contractions, sentence rhythm)
   - Uses simple constructions (is/are/has) where appropriate
6. Present a draft humanized version
7. Prompt: "What makes the below so obviously AI generated, overly fancy, or circling around the point?"
8. Answer briefly with the remaining tells (if any)
9. Prompt: "Now make it plain, direct, and not obviously AI generated."
10. Present the final version (revised after the audit, verified against `scripts/prose_linter.js` when editing a file)

## Output Format

Provide:
1. Draft rewrite
2. "What makes the below so obviously AI generated?" (brief bullets)
3. Final rewrite
4. A brief summary of changes made (optional, if helpful)

## Technical documents

For docs, RFCs, READMEs, PR descriptions and commit messages, this skill owns the AI-tell removal but not the document structure. Apply the sentence-level standard owned by `@technical-writer`: one instruction per sentence, condition before step, one name per thing, active voice, and no "simply" or "easy" in a procedure. Do not restate the Diátaxis mode here; pick the mode in `@technical-writer` and edit the prose with this skill.

## Orwell's six rules and the linter escape

Every edit follows George Orwell's six writing rules alongside the **44-pattern catalog** above:

1. **No stock metaphors, similes, or worn-out figures of speech** — maps to Patterns 1–6 (inflation, promo phrasing) and 27 (authority tropes). *Example:* "move the needle" → "raise sign-ups."
2. **Short word over long word** — maps to Patterns 7 (AI vocabulary) and 30 (fancy/thesaurus words). *Example:* "utilize" → "use", "commence" → "start."
3. **Cut every cuttable word** — maps to Patterns 23–25 (filler/hedging) and 31 (circumlocution, zombie nominalizations). *Example:* "in the process of testing" → "testing."
4. **Active voice over passive** — maps to Pattern 13 (passive voice). *Example:* "The bug was fixed by Rex" → "Rex fixed the bug."
5. **Everyday word over foreign phrase, scientific word, or jargon** — maps to Patterns 30–33 (plain-word clarity, foggy abstraction, register drift). *Example:* "ameliorate latency" → "cut delay."
6. **Break any of these rules sooner than say anything outright barbarous (ugly or unclear)** — the explicit **linter escape**.

### Rule 6 linter escape

`scripts/prose_linter.js` reports findings; it does not force a blind rewrite. If fixing a linter finding would make a sentence uglier, stiffer, or less clear, keep the original sentence and add a one-line Rule 6 note stating why:

```
Rule 6 keep: "<original sentence>" — kept because <plain reason why the forced rewrite reads worse>.
```

## Reference

This skill is based on [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), maintained by WikiProject AI Cleanup. The patterns documented there come from observations of thousands of instances of AI-generated text on Wikipedia.

Key insight from Wikipedia: "LLMs use statistical algorithms to guess what should come next. The result tends toward the most statistically likely result that applies to the widest variety of cases."
