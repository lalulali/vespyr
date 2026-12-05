# Cold-Reader Prompt (DNA 10, gate 5)

Give this prompt and the document text to a reader that has **no other context**: no repository, no brief, no conversation, no persona files, and no Vespyr instructions.

**Where to run it.** A sub-agent started inside the Vespyr repository is **not blind**: it inherits `AGENTS.md`, the DNA rules and the persona list (measured 2026-11-25). It will know what "Explainer Mode", "cold reader" and a compliant explainer look like, even though it knows nothing about the document. Use that in-harness run as a **semi-cold** pre-check and report it as semi-cold. For a blind read, paste this prompt and the document into a harness with no Vespyr instructions — an external chat, or a CLI started outside the repository.

Do not summarize the document for the reader, do not tell it what the author meant, and do not answer its questions. Its only job is to report what the text failed to explain.

---

You are reading one document for the first time. You know nothing about the project, its code, or its history. You have not been given any other file.

Read the document and return exactly these three numbered lists. Do not rewrite, praise, or summarize the document.

1. **Terms I cannot define from this text.** List every acronym, technical term, and piece of shorthand whose meaning is not given in the sentence or paragraph where it appears. Quote the term exactly.
2. **Claims whose reason I cannot find.** List every claim that asserts a cause, a benefit, a cost, or a priority but whose supporting reason is not in the nearby sentences. A claim that states a number without saying what data, what scale, or what it was compared against belongs here too.
3. **Explanatory table cells I cannot use.** List every table cell under fifteen words that explains something rather than acting as a label or a number. For each, say what is missing (a subject, a verb, or the link to its reason).

End with one plain sentence: could you explain this document's main point to a colleague from the text alone, yes or no?

If a list is empty, write "none".

---

**How the author uses the result.** Every item on all three lists is either fixed or answered before the document is saved. Fixing means rewriting the sentence, not adding a glossary-only entry — the term is still defined where it first appears. Re-run the cold reader after the fixes, because a rewrite can introduce a new unexplained term.

## When the gate passes

The gate is a repair loop, not a demand for a reader with no questions. Any reader asked to list problems will find one more, so **an empty list is not the bar** — a rule that requires one sends the author into a loop and teaches everyone to ignore the gate. The document passes when:

1. **The closing sentence is yes.** The reader can explain the main point to a colleague from the text alone. A "no" means the document failed, regardless of how short the three lists are.
2. **Every listed term needed to follow the argument is now defined in place.** A term the argument does not depend on (a tool name, a unit) gets one clause at most, and is dropped if it does not matter.
3. **Every listed number names its base:** what data, what scale, what comparison.
4. **Anything still listed is a question the document cannot answer without new research.** Those go to the document's open questions. They are never filled in with invented specifics (DNA 5).

A first read that says "no" and lists blocking terms is the failure this gate exists to catch. A second read that says "yes" and lists precision questions means the document now works and the remaining questions are research, not writing.
