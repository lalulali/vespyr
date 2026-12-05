---
metadata:
  version: "2.8.0"
  last_updated: "2026-11-25"
  source_file: "https://github.com/blader/humanizer/blob/main/SKILL.md"
  note: "The 29 upstream patterns + 4 Vespyr/Quirly Plain-Clarity & Anti-Circumlocution patterns (30-33) + 10 Structure, Staging & Honesty patterns (34-43, added 2.8.0); split into this file (02s)."
---

# AI Writing Patterns — the 43-pattern catalog

Patterns 1–29 were extracted verbatim from the upstream humanizer catalog by 02s, and 30–43 are Vespyr additions, so this skill body
stays under the 500-line guideline. The operating rules (task, tone selection,
voice calibration, personality, process, output format) live in `../SKILL.md`.

**Load this file when you need the exhaustive list or the before/after reference.**
Scanning for patterns? Read the `**Words to watch:**` line under each heading first —
that is the fast path. Read the full entry only when you need the worked example.

Upstream: `github.com/blader/humanizer`, file `SKILL.md` at the repo root, branch `main` (MIT).
Bump `metadata.version` here and in `../SKILL.md` together when either changes.

---

## CONTENT PATTERNS

### 1. Undue Emphasis on Significance, Legacy, and Broader Trends

**Words to watch:** stands/serves as, is a testament/reminder, a vital/significant/crucial/pivotal/key role/moment, underscores/highlights its importance/significance, reflects broader, symbolizing its ongoing/enduring/lasting, contributing to the, setting the stage for, marking/shaping the, represents/marks a shift, key turning point, evolving landscape, focal point, indelible mark, deeply rooted

**Problem:** LLM writing puffs up importance by adding statements about how arbitrary aspects represent or contribute to a broader topic.

**Before:**
> The Statistical Institute of Catalonia was officially established in 1989, marking a pivotal moment in the evolution of regional statistics in Spain. This initiative was part of a broader movement across Spain to decentralize administrative functions and enhance regional governance.

**After:**
> The Statistical Institute of Catalonia was established in 1989 to collect and publish regional statistics independently from Spain's national statistics office.

### 2. Undue Emphasis on Notability and Media Coverage

**Words to watch:** independent coverage, local/regional/national media outlets, written by a leading expert, active social media presence

**Problem:** LLMs hit readers over the head with claims of notability, often listing sources without context.

**Before:**
> Her views have been cited in The New York Times, BBC, Financial Times, and The Hindu. She maintains an active social media presence with over 500,000 followers.

**After:**
> In a 2024 New York Times interview, she argued that AI regulation should focus on outcomes rather than methods.

### 3. Superficial Analyses with -ing Endings

**Words to watch:** highlighting/underscoring/emphasizing..., ensuring..., reflecting/symbolizing..., contributing to..., cultivating/fostering..., encompassing..., showcasing...

**Problem:** AI chatbots tack present participle ("-ing") phrases onto sentences to add fake depth.

**Before:**
> The temple's color palette of blue, green, and gold resonates with the region's natural beauty, symbolizing Texas bluebonnets, the Gulf of Mexico, and the diverse Texan landscapes, reflecting the community's deep connection to the land.

**After:**
> The temple uses blue, green, and gold colors. The architect said these were chosen to reference local bluebonnets and the Gulf coast.

### 4. Promotional and Advertisement-like Language

**Words to watch:** boasts a, vibrant, rich (figurative), profound, enhancing its, showcasing, exemplifies, commitment to, natural beauty, nestled, in the heart of, groundbreaking (figurative), renowned, breathtaking, must-visit, stunning

**Problem:** LLMs have serious problems keeping a neutral tone, especially for "cultural heritage" topics.

**Before:**
> Nestled within the breathtaking region of Gonder in Ethiopia, Alamata Raya Kobo stands as a vibrant town with a rich cultural heritage and stunning natural beauty.

**After:**
> Alamata Raya Kobo is a town in the Gonder region of Ethiopia, known for its weekly market and 18th-century church.

### 5. Vague Attributions and Weasel Words

**Words to watch:** Industry reports, Observers have cited, Experts argue, Some critics argue, several sources/publications (when few cited)

**Problem:** AI chatbots attribute opinions to vague authorities without specific sources.

**Before:**
> Due to its unique characteristics, the Haolai River is of interest to researchers and conservationists. Experts believe it plays a crucial role in the regional ecosystem.

**After:**
> The Haolai River supports several endemic fish species, according to a 2019 survey by the Chinese Academy of Sciences.

### 6. Outline-like "Challenges and Future Prospects" Sections

**Words to watch:** Despite its... faces several challenges..., Despite these challenges, Challenges and Legacy, Future Outlook

**Problem:** Many LLM-generated articles include formulaic "Challenges" sections.

**Before:**
> Despite its industrial prosperity, Korattur faces challenges typical of urban areas, including traffic congestion and water scarcity. Despite these challenges, with its strategic location and ongoing initiatives, Korattur continues to thrive as an integral part of Chennai's growth.

**After:**
> Traffic congestion increased after 2015 when three new IT parks opened. The municipal corporation began a stormwater drainage project in 2022 to address recurring floods.

## LANGUAGE AND GRAMMAR PATTERNS

### 7. Overused "AI Vocabulary" Words

**High-frequency AI words:** Actually, additionally, align with, crucial, delve, emphasizing, enduring, enhance, fostering, garner, highlight (verb), interplay, intricate/intricacies, key (adjective), landscape (abstract noun), pivotal, showcase, tapestry (abstract noun), testament, underscore (verb), valuable, vibrant

**Problem:** These words appear far more frequently in post-2023 text. They often co-occur.

**Before:**
> Additionally, a distinctive feature of Somali cuisine is the incorporation of camel meat. An enduring testament to Italian colonial influence is the widespread adoption of pasta in the local culinary landscape, showcasing how these dishes have integrated into the traditional diet.

**After:**
> Somali cuisine also includes camel meat, which is considered a delicacy. Pasta dishes, introduced during Italian colonization, remain common, especially in the south.

### 8. Avoidance of "is"/"are" (Copula Avoidance)

**Words to watch:** serves as/stands as/marks/represents [a], boasts/features/offers [a]

**Problem:** LLMs substitute elaborate constructions for simple copulas.

**Before:**
> Gallery 825 serves as LAAA's exhibition space for contemporary art. The gallery features four separate spaces and boasts over 3,000 square feet.

**After:**
> Gallery 825 is LAAA's exhibition space for contemporary art. The gallery has four rooms totaling 3,000 square feet.

### 9. Negative Parallelisms and Tailing Negations

**Problem:** Constructions like "Not only...but..." or "It's not just about..., it's..." are overused. So are clipped tailing-negation fragments such as "no guessing" or "no wasted motion" tacked onto the end of a sentence instead of written as a real clause.

**Before:**
> It's not just about the beat riding under the vocals; it's part of the aggression and atmosphere. It's not merely a song, it's a statement.

**After:**
> The heavy beat adds to the aggressive tone.

**Before (tailing negation):**
> The options come from the selected item, no guessing.

**After:**
> The options come from the selected item without forcing the user to guess.

### 10. Rule of Three Overuse

**Problem:** LLMs force ideas into groups of three to appear comprehensive.

**Before:**
> The event features keynote sessions, panel discussions, and networking opportunities. Attendees can expect innovation, inspiration, and industry insights.

**After:**
> The event includes talks and panels. There's also time for informal networking between sessions.

### 11. Elegant Variation (Synonym Cycling)

**Problem:** AI has repetition-penalty code causing excessive synonym substitution.

**Before:**
> The protagonist faces many challenges. The main character must overcome obstacles. The central figure eventually triumphs. The hero returns home.

**After:**
> The protagonist faces many challenges but eventually triumphs and returns home.

### 12. False Ranges

**Problem:** LLMs use "from X to Y" constructions where X and Y aren't on a meaningful scale.

**Before:**
> Our journey through the universe has taken us from the singularity of the Big Bang to the grand cosmic web, from the birth and death of stars to the enigmatic dance of dark matter.

**After:**
> The book covers the Big Bang, star formation, and current theories about dark matter.

### 13. Passive Voice and Subjectless Fragments

**Problem:** LLMs often hide the actor or drop the subject entirely with lines like "No configuration file needed" or "The results are preserved automatically." Rewrite these when active voice makes the sentence clearer and more direct.

**Before:**
> No configuration file needed. The results are preserved automatically.

**After:**
> You do not need a configuration file. The system preserves the results automatically.

## STYLE PATTERNS

### 14. Em Dash Overuse

**Problem:** LLMs use em dashes (—) more than humans, mimicking "punchy" sales writing. In practice, most of these can be rewritten more cleanly with commas, periods, or parentheses.

**Before:**
> The term is primarily promoted by Dutch institutions—not by the people themselves. You don't say "Netherlands, Europe" as an address—yet this mislabeling continues—even in official documents.

**After:**
> The term is primarily promoted by Dutch institutions, not by the people themselves. You don't say "Netherlands, Europe" as an address, yet this mislabeling continues in official documents.

### 15. Overuse of Boldface

**Problem:** AI chatbots emphasize phrases in boldface mechanically.

**Before:**
> It blends **OKRs (Objectives and Key Results)**, **KPIs (Key Performance Indicators)**, and visual strategy tools such as the **Business Model Canvas (BMC)** and **Balanced Scorecard (BSC)**.

**After:**
> It blends OKRs, KPIs, and visual strategy tools like the Business Model Canvas and Balanced Scorecard.

### 16. Inline-Header Vertical Lists

**Problem:** AI outputs lists where items start with bolded headers followed by colons.

**Before:**
> - **User Experience:** The user experience has been significantly improved with a new interface.
> - **Performance:** Performance has been enhanced through optimized algorithms.
> - **Security:** Security has been strengthened with end-to-end encryption.

**After:**
> The update improves the interface, speeds up load times through optimized algorithms, and adds end-to-end encryption.

### 17. Title Case in Headings

**Problem:** AI chatbots capitalize all main words in headings.

**Before:**
> ## Strategic Negotiations And Global Partnerships

**After:**
> ## Strategic negotiations and global partnerships

### 18. Emojis

**Problem:** AI chatbots often decorate headings or bullet points with emojis.

**Before:**
> 🚀 **Launch Phase:** The product launches in Q3
> 💡 **Key Insight:** Users prefer simplicity
> ✅ **Next Steps:** Schedule follow-up meeting

**After:**
> The product launches in Q3. User research showed a preference for simplicity. Next step: schedule a follow-up meeting.

### 19. Curly Quotation Marks

**Problem:** ChatGPT uses curly quotes ("...") instead of straight quotes ("...").

**Before:**
> He said "the project is on track" but others disagreed.

**After:**
> He said "the project is on track" but others disagreed.

## COMMUNICATION PATTERNS

### 20. Collaborative Communication Artifacts

**Words to watch:** I hope this helps, Of course!, Certainly!, You're absolutely right!, Would you like..., let me know, here is a...

**Problem:** Text meant as chatbot correspondence gets pasted as content.

**Before:**
> Here is an overview of the French Revolution. I hope this helps! Let me know if you'd like me to expand on any section.

**After:**
> The French Revolution began in 1789 when financial crisis and food shortages led to widespread unrest.

### 21. Knowledge-Cutoff Disclaimers

**Words to watch:** as of [date], Up to my last training update, While specific details are limited/scarce..., based on available information...

**Problem:** AI disclaimers about incomplete information get left in text.

**Before:**
> While specific details about the company's founding are not extensively documented in readily available sources, it appears to have been established sometime in the 1990s.

**After:**
> The company was founded in 1994, according to its registration documents.

### 22. Sycophantic/Servile Tone

**Problem:** Overly positive, people-pleasing language.

**Before:**
> Great question! You're absolutely right that this is a complex topic. That's an excellent point about the economic factors.

**After:**
> The economic factors you mentioned are relevant here.

## FILLER AND HEDGING

### 23. Filler Phrases

**Before → After:**
- "In order to achieve this goal" → "To achieve this"
- "Due to the fact that it was raining" → "Because it was raining"
- "At this point in time" → "Now"
- "In the event that you need help" → "If you need help"
- "The system has the ability to process" → "The system can process"
- "It is important to note that the data shows" → "The data shows"

### 24. Excessive Hedging

**Problem:** Over-qualifying statements.

**Before:**
> It could potentially possibly be argued that the policy might have some effect on outcomes.

**After:**
> The policy may affect outcomes.

### 25. Generic Positive Conclusions

**Problem:** Vague upbeat endings.

**Before:**
> The future looks bright for the company. Exciting times lie ahead as they continue their journey toward excellence. This represents a major step in the right direction.

**After:**
> The company plans to open two more locations next year.

### 26. Hyphenated Word Pair Overuse

**Words to watch:** third-party, cross-functional, client-facing, data-driven, decision-making, well-known, high-quality, real-time, long-term, end-to-end

**Problem:** AI hyphenates common word pairs with perfect consistency. Humans rarely hyphenate these uniformly, and when they do, it's inconsistent. Less common or technical compound modifiers are fine to hyphenate.

**Before:**
> The cross-functional team delivered a high-quality, data-driven report on our client-facing tools. Their decision-making process was well-known for being thorough and detail-oriented.

**After:**
> The cross functional team delivered a high quality, data driven report on our client facing tools. Their decision making process was known for being thorough and detail oriented.

### 27. Persuasive Authority Tropes

**Phrases to watch:** The real question is, at its core, in reality, what really matters, fundamentally, the deeper issue, the heart of the matter

**Problem:** LLMs use these phrases to pretend they are cutting through noise to some deeper truth, when the sentence that follows usually just restates an ordinary point with extra ceremony.

**Before:**
> The real question is whether teams can adapt. At its core, what really matters is organizational readiness.

**After:**
> The question is whether teams can adapt. That mostly depends on whether the organization is ready to change its habits.

### 28. Signposting and Announcements

**Phrases to watch:** Let's dive in, let's explore, let's break this down, here's what you need to know, now let's look at, without further ado

**Problem:** LLMs announce what they are about to do instead of doing it. This meta-commentary slows the writing down and gives it a tutorial-script feel.

**Before:**
> Let's dive into how caching works in Next.js. Here's what you need to know.

**After:**
> Next.js caches data at multiple layers, including request memoization, the data cache, and the router cache.

### 29. Fragmented Headers

**Signs to watch:** A heading followed by a one-line paragraph that simply restates the heading before the real content begins.

**Problem:** LLMs often add a generic sentence after a heading as a rhetorical warm-up. It usually adds nothing and makes the prose feel padded.

**Before:**
> ## Performance
>
> Speed matters.
>
> When users hit a slow page, they leave.

**After:**
> ## Performance
>
> When users hit a slow page, they leave.

---

## PLAIN-WORD CLARITY & ANTI-CIRCUMLOCUTION PATTERNS

### 30. Fancy / Pretentious Thesaurus Words (Sesquipedalian Slop)

**Words to watch:** utilize/utilization (use), commence (start), endeavor (try), ascertain (find out), elucidate (explain), ameliorate (fix/improve), exacerbate (worsen), ubiquitous (everywhere/common), myriad/plethora (many), ephemeral (brief), juxtaposition (contrast), dichotomy (split), cognizant (aware), facilitate (help), paramount (first/vital), quintessential (classic), multifaceted (complex), conundrum (problem), labyrinthine (twisting), inexorable (unstoppable), coalesce (gather/merge), disseminate (spread), subsequently (later/then), furthermore/moreover (also)

**Problem:** LLMs frequently substitute ornate, academic, or Latinate words where a short, everyday word hits harder and is immediately understood.

**Before:**
> We endeavored to utilize the ubiquitous caching layer to ameliorate the latency conundrum and facilitate faster page loads.

**After:**
> We used the shared cache to fix the latency problem and speed up page loads.

### 31. Circumlocution & Circling Around the Point (Zombie Nominalizations)

**Words to watch:** came to the realization that, made a decision to, in the process of, gave a nod, experienced a feeling of, exhibited a tendency to, at this point in time, due to the fact that, for the purpose of, in light of the fact that, with regard to, serves as an indication of

**Problem:** AI talks *around* an action, emotion, or decision using multi-word noun wrappers ("zombie nouns") instead of stating what happened in one direct verb.

**Before:**
> The engineering team came to the realization that the queue was in the process of dropping messages, and made a decision to roll back the release.

**After:**
> The team realized the queue was dropping messages and rolled back the release.

### 32. Foggy Abstraction (Explaining Simple Things in a Complicated Way)

**Signs to watch:** Multi-clause sentences packed with abstract nouns (`institutionalization`, `methodologies`, `fragmentation`, `alignments`) where a reader has to read the sentence twice just to understand *who did what*.

**Problem:** AI wraps simple actions or ideas in complicated, academic machinery. Every sentence must pass the **One-Read Windowpane Test**: the reader understands what happened or what the point is on the very first read.

**Before:**
> Organizations that institutionalize asynchronous communication protocols mitigate the cognitive fragmentation inherent in synchronous status alignments.

**After:**
> Teams that write updates down instead of calling status meetings get more deep work done.

### 33. Wrong-Register Synonym Drift (Missing the Exact Word)

**Signs to watch:** Decorative or "adjacent" synonyms that sound impressive on the surface but miss the exact physical, technical, or emotional truth.

**Problem:** Trading accuracy for decoration confuses the reader. Always choose the single most accurate, concrete, everyday word that conveys the exact message.

---

## STRUCTURE, STAGING & HONESTY PATTERNS

Patterns 34–43 catch tells that survive a vocabulary pass: rhythm, staged reveals, empty headings, dangling references, and invented specifics. Informed by a review of the public `kmaida/deslop-skills` repo (no license, so every rule here is written fresh).

### 34. Parataxis and Uniform Rhythm

**Signs to watch:** Three or more short declarative sentences in a row; three consecutive sentences of about the same length.

**Problem:** A run of blunt sentences hides how the ideas relate (cause, contrast, condition). It reads like a list of slogans.

**Before:**
> The queue filled up. The workers stalled. The alerts fired late. The team rolled back.

**After:**
> The queue filled up and stalled the workers, so the alerts fired late and the team rolled back.

**Fix:** Join related thoughts with a conjunction, subordinate clause, semicolon, or comma. Mix a 4-word sentence with a 30-word one. Keep parallel, short sentences inside numbered steps and parameter tables, where predictability helps.

### 35. Qualifiers, Intensifiers, and Indirect Verbs

**Words to watch:** very, really, quite, rather, fairly, somewhat, basically, essentially, effectively, actually, generally, typically, "kind of", "sort of", "in general", "for the most part", is able to, has the ability to, makes it possible to, serves to, can be made to

**Problem:** These words soften a claim without adding information, or wrap a plain verb in scaffolding.

**Before:**
> The tool is basically able to parse the file quite quickly, which makes it possible to essentially skip the manual step.

**After:**
> The tool parses the file in 40 ms, so you can skip the manual step.

**Fix:** Delete the qualifier unless removing it changes the meaning. Real uncertainty stays, with a number when possible ("roughly 40%"). When a fix adds words and no information, the structure is wrong; restate the thought in one plain sentence.

### 36. Staged Reveals (Contrast-Punch, Teasers, Count-Teasers)

**Phrases to watch:** "It's not X. It's Y.", "No X. No Y. Just Z.", "The result?", "The catch:", "Here's the part nobody tells you", "What most people get wrong", "Here's the kicker", "Three takeaways, one of which will surprise you"

**Problem:** The sentence announces that a point is coming instead of stating it. Count-teasers use meta-nouns (things, takeaways, lessons) to promise a graded reveal. Counting concrete things is fine ("we tried four approaches and two shipped").

**Before:**
> The result? Faster builds. Here's the part nobody tells you: the cache needs warming.

**After:**
> Builds got 30% faster once the cache was warm. The first build after a deploy is still slow.

### 37. Anaphora Chains and Kicker Endings

**Signs to watch:** "It means X. It means Y. It means Z."; a closing one-line paragraph that announces significance ("That's it. That's the fix.", "This changes everything.").

**Problem:** Repeating the same opener for rhetorical build, or ending on a slogan, adds ceremony and no content.

**Fix:** Say the point once. Delete the kicker; do not rewrite it as a better metaphor. End on the last concrete sentence, or add a plain next action if the piece needs closure.

### 38. Elided Subjects, Predicates, and Dangling Pronouns

**Signs to watch:** A sentence that ends on an auxiliary ("Vocabulary self-syncs. Structural patterns don't."); a bare "This matters because..." or "That's the update" pointing at a whole prior clause; a fragment starting with "Which"; a pronoun whose noun sits in another sentence; a pronoun in a heading.

**Problem:** The reader has to scan backward to rebuild the meaning. Headings are worst, because readers reach them from a scan or a link with no earlier sentence.

**Before:**
> Vocabulary self-syncs. Structural patterns don't. Which is the real problem.

**After:**
> The script picks up vocabulary changes automatically, but structural patterns need a new regex.

**Fix:** Merge the fragment into the previous sentence first. Name the noun only when merging fails. A pronoun is fine when its noun is in the same sentence. Never add words just to satisfy this rule.

### 39. Decorative, Teasing, or Question Headings

**Words to watch:** The Bigger Picture, Final Thoughts, Looking Ahead, A Closer Look, What This Means, Wrapping Up, Conclusion; headings phrased as questions ("So what's the catch?").

**Problem:** A heading that could sit on top of any section tells scanners to skip it and tells screen-reader users nothing. Every heading should be a claim about its section.

**Before:**
> ## The Bigger Picture

**After:**
> ## Token exchange limits each credential to one task

**Fix:** Write the heading after the section. Standard documentation headings (Prerequisites, Installation, Configuration, Troubleshooting, API reference) are fine because readers rely on them.

### 40. Throat-Clearing Openers and Padding

**Signs to watch:** An opening paragraph that sets context before saying anything ("Agent security has changed a lot in recent years..."); three examples where one lands; a section that restates another; an answer longer than the question.

**Problem:** The news arrives late and the piece is longer than its job.

**Fix:** Delete-the-first-paragraph test: if the second paragraph works as the opener, cut the first. After drafting, delete any section, example, or paragraph the reader would not miss.

### 41. Manufactured Candor and Self-Annotating Significance

**Phrases to watch:** Honestly, / Frankly, / "Let me be direct" / "I'll be honest" / "To be clear," / "That said," / "Here's why that matters" / "This is deliberate" / "That's by design" / "This distinction matters" / "Two things can be true" / "Note that..." / "Want me to...?" (as a closing offer in written deliverables)

**Problem:** The writer announces honesty, importance, or intent instead of showing it. If a choice matters, the reason is the content.

**Before:**
> Honestly, the retry limit is three. This is deliberate.

**After:**
> The retry limit is three because the upstream API bans clients after five failures in a minute.

**Borderline:** "simply", "just", "chances are", "the good news is", "pro tip:" are overused by AI but common in human voice. Keep them when they match the writer's established voice or writing guide; strip them only when they are filler.

### 42. Engagement Bait and Social-Platform Tells

**Phrases to watch:** "What's your take?", "Curious what others think", "Let me know in the comments", "Sound familiar?", "Let that sink in", "Read that again"; 🧵 or "Thread:" openers; stacks of 3+ hashtags; an emoji at the start of every line; markdown headers or asterisks in emails, DMs, and SMS.

**Problem:** These ask for attention instead of earning it.

**Fix:** End on the last concrete point. Zero to two hashtags, worked into the sentence. No markdown in plain-text channels.

### 43. Invented Specifics and Unsourced Authority

**Phrases to watch:** "Studies show", "experts agree", "research shows", "industry reports suggest", "many argue", "widely regarded as"; made-up anecdotes, quotes, names, or numbers.

**Problem:** Fake precision damages trust more than honest vagueness. This extends Pattern 5.

**Fix:** Name the source (who, what, when) or cut the claim. If a number is unknown, say "roughly" or say it is unknown. Present hypotheticals as hypotheticals ("imagine..."). Never fabricate a quote.

### 44. Labeled Explanation Stacks (In Short / Why Needed / Example / So)

**What it looks like:** the same bold label repeated down three or more paragraphs or list items — `**In short:**`, `**Why needed:**`, `**Example:**`, `**So:**` — with a sentence fragment after each. Also the two-column form: `| What it does | Why it matters |` rows where every cell is a compressed fragment.

**Problem:** the labels carry the logic instead of the sentence. The reader has to reassemble "what → why → example → therefore" from headings, and the connecting words that would show the link (`because`, `so`, `which is why`) are gone. This is the "very AI" tell the owner rejected: pattern 16 moved from bullets into paragraphs.

**Fix:** write connected sentences and let them do the linking. "STL splits one line of numbers into three layers: the repeating cycle, the long-term trend, and the leftover nobody can explain. The system checks only the leftover, so a normal busy Monday does not raise a false alarm." Same content, no scaffold, and the reason sits next to the claim.

**Where it is allowed:** requirement statements, user stories, gate cards, and reference tables of labels or numbers — the same exemption as pattern 16. Not allowed in explainers, research, teaching material, or onboarding docs (Vespyr DNA 10).

**Mechanical check:** `node .agents/skills/humanize/scripts/prose_linter.js --file <path> --explainer` fails on three or more bold-label lines in one block.

### Format notes for 14, 16 and tone

- **Pattern 14 (em dashes):** flag overuse; do not ban. Mechanical dash swaps (a spaced hyphen standing in for an em dash) are their own tell; restructure the sentence.
- **Pattern 16 (bold-label bullets):** flag in prose, posts, and emails. Allowed in specs, requirements, persona files, and reference tables, where Vespyr templates use them for scannability.
- **Contractions:** use them in Casual, Conversational, Warm, and Witty tones. Formal tone keeps them out.

---

## Full worked example

Extracted verbatim from the upstream catalog by 02s.

**Before (AI-sounding):**
> Great question! Here is an essay on this topic. I hope this helps!
>
> AI-assisted coding serves as an enduring testament to the transformative potential of large language models, marking a pivotal moment in the evolution of software development. In today's rapidly evolving technological landscape, these groundbreaking tools—nestled at the intersection of research and practice—are reshaping how engineers ideate, iterate, and deliver, underscoring their vital role in modern workflows.
>
> At its core, the value proposition is clear: streamlining processes, enhancing collaboration, and fostering alignment. It's not just about autocomplete; it's about unlocking creativity at scale, ensuring that organizations can remain agile while delivering seamless, intuitive, and powerful experiences to users. The tool serves as a catalyst. The assistant functions as a partner. The system stands as a foundation for innovation.
>
> Industry observers have noted that adoption has accelerated from hobbyist experiments to enterprise-wide rollouts, from solo developers to cross-functional teams. The technology has been featured in The New York Times, Wired, and The Verge. Additionally, the ability to generate documentation, tests, and refactors showcases how AI can contribute to better outcomes, highlighting the intricate interplay between automation and human judgment.
>
> - 💡 **Speed:** Code generation is significantly faster, reducing friction and empowering developers.
> - 🚀 **Quality:** Output quality has been enhanced through improved training, contributing to higher standards.
> - ✅ **Adoption:** Usage continues to grow, reflecting broader industry trends.
>
> While specific details are limited based on available information, it could potentially be argued that these tools might have some positive effect. Despite challenges typical of emerging technologies—including hallucinations, bias, and accountability—the ecosystem continues to thrive. In order to fully realize this potential, teams must align with best practices.
>
> In conclusion, the future looks bright. Exciting times lie ahead as we continue this journey toward excellence. Let me know if you'd like me to expand on any section!

**Draft rewrite:**
> AI coding assistants speed up some tasks. In a 2024 study by Google, developers using Codex completed simple functions 55% faster than a control group, but showed no improvement on debugging or architectural decisions.
>
> The tools are good at boilerplate: config files, test scaffolding, repetitive refactors. They are bad at knowing when they are wrong. I have mass-accepted suggestions that compiled, passed lint, and still did the wrong thing because I stopped paying attention.
>
> Mira, an engineer at a fintech startup I interviewed, said she uses Copilot "like autocomplete for boring code" but reviews every line before committing. Jake, a senior dev at a larger company, disabled it after it kept suggesting patterns from a deprecated internal library.
>
> The productivity claims are hard to verify. GitHub says Copilot users "accept 30% of suggestions," but acceptance is not correctness, and correctness is not value. The 2024 Uplevel study found no statistically significant difference in pull-request throughput between teams with and without AI assistants.
>
> None of this means the tools are useless. It means they are tools. They do not replace judgment, and they do not eliminate the need for tests. If you do not have tests, you cannot tell whether the suggestion is right.

**What makes the below so obviously AI generated?**
- The rhythm is still a bit too tidy (clean contrasts, evenly paced paragraphs).
- The named people and study citations can read like plausible-but-made-up placeholders unless they're real and sourced.
- The closer leans a touch slogan-y ("If you do not have tests...") rather than sounding like a person talking.

**Now make it not obviously AI generated.**
> AI coding assistants can make you faster at the boring parts. Not everything. Definitely not architecture.
>
> They're great at boilerplate: config files, test scaffolding, repetitive refactors. They're also great at sounding right while being wrong. I've accepted suggestions that compiled, passed lint, and still missed the point because I stopped paying attention.
>
> People I talk to tend to land in two camps. Some use it like autocomplete for chores and review every line. Others disable it after it keeps suggesting patterns they don't want. Both feel reasonable.
>
> The productivity metrics are slippery. GitHub can say Copilot users "accept 30% of suggestions," but acceptance isn't correctness, and correctness isn't value. If you don't have tests, you're basically guessing.

**Changes made:**
- Removed chatbot artifacts ("Great question!", "I hope this helps!", "Let me know if...")
- Removed significance inflation ("testament", "pivotal moment", "evolving landscape", "vital role")
- Removed promotional language ("groundbreaking", "nestled", "seamless, intuitive, and powerful")
- Removed vague attributions ("Industry observers")
- Removed superficial -ing phrases ("underscoring", "highlighting", "reflecting", "contributing to")
- Removed negative parallelism ("It's not just X; it's Y")
- Removed rule-of-three patterns and synonym cycling ("catalyst/partner/foundation")
- Removed false ranges ("from X to Y, from A to B")
- Removed em dashes, emojis, boldface headers, and curly quotes
- Removed copula avoidance ("serves as", "functions as", "stands as") in favor of "is"/"are"
- Removed formulaic challenges section ("Despite challenges... continues to thrive")
- Removed knowledge-cutoff hedging ("While specific details are limited...")
- Removed excessive hedging ("could potentially be argued that... might have some")
- Removed filler phrases and persuasive framing ("In order to", "At its core")
- Removed generic positive conclusion ("the future looks bright", "exciting times lie ahead")
- Made the voice more personal and less "assembled" (varied rhythm, fewer placeholders)
