# 03a Survey: Candidate External Skills

> **Date:** 2026-11-25  
> **Part of:** `03a-phase-2-external-skills-research-and-ingestion.md` (milestone M7)  
> **Method:** Repo facts (license, stars, last push) come from the GitHub API on 2026-11-25.[^1] Gate results come from `skill_audit.js` 1.0.0 run against each skill folder at the repo's latest commit that day. A gate pass is necessary, not sufficient: the three pilot skills were also read by hand (see "Read-through").

The first round surveyed 24 candidates and listed 3 pilots. The second round (below) added 11 more, for 35 candidates in all. Two of them are the findings that matter most: `interaction-prd` cannot be ingested at all, and the gate passes a skill that a human reads as unsafe for Vespyr.

## Candidates

Disposition key: **CATALOG** (listed in `external-skills.json`), **CANDIDATE** (passes the gate, not yet read by hand, not listed), **REFERENCE ONLY**, **REJECT**.

| # | Practice | Skill | License | Stars | Last push | Gate | Disposition | Reason |
| :-- | :-- | :-- | :-- | --: | :-- | :-- | :-- | :-- |
| 1 | 1 Strategy / 5 Growth | [`pricing`](https://github.com/coreyhaines31/marketingskills/tree/main/skills/pricing) | MIT | 62,532 | 2026-11-24 | pass | **CATALOG** (pilot) | Packaging, tiers, willingness to pay. No equivalent in core. Steward: `@founder`. |
| 2 | 2 Product / UX | [`customer-research`](https://github.com/coreyhaines31/marketingskills/tree/main/skills/customer-research) | MIT | 62,532 | 2026-11-24 | pass | **CATALOG** (pilot) | Interview and survey synthesis. Takes the slot planned for `interaction-prd`. Steward: `@user-researcher`. |
| 3 | Token reduction | [`caveman`](https://github.com/JuliusBrussee/caveman/tree/main/skills/caveman) (JuliusBrussee) | Apache-2.0 | 122,725 | 2026-11-24 | pass (after the 2026-11-25 relaxation) | **CATALOG** (pilot, opt-in) | Cuts filler from replies. Stays on only after the user invokes it; "stop caveman" turns it off; drops to full sentences for security warnings, irreversible actions and anything saved to files. Marked `style_altering`: conflicts with DNA 8, so never on by default. Steward: `@technical-writer`. |
| 4 | 1 Strategy | [`competitor-profiling`](https://github.com/coreyhaines31/marketingskills/tree/main/skills/competitor-profiling) | MIT | 62,532 | 2026-11-24 | pass | CANDIDATE | Dated competitor profiles. Not read yet; overlap with `/explore-idea` unchecked. |
| 5 | 5 Growth | [`seo-audit`](https://github.com/coreyhaines31/marketingskills/tree/main/skills/seo-audit) | MIT | 62,532 | 2026-11-24 | pass | CANDIDATE | Technical SEO audit. Fits the Phase 5 `@seo-specialist`. |
| 6 | 5 Growth | [`copywriting`](https://github.com/coreyhaines31/marketingskills/tree/main/skills/copywriting) | MIT | 62,532 | 2026-11-24 | pass | CANDIDATE | Page copy. Core has `/humanize` for editing but nothing for writing marketing copy. |
| 7 | 1 Strategy | [`cfo-advisor`](https://github.com/alirezarezvani/claude-skills/tree/main/c-level-advisor/skills/cfo-advisor) | MIT | 30,455 | 2026-11-25 | pass, but 3 script files dropped | CANDIDATE (hold) | The skill text may point at the 3 scripts we leave out, which would give the agent dead instructions. Read before listing. |
| 8 | 1 Strategy | [`stress-test`](https://github.com/alirezarezvani/claude-skills/tree/main/c-level-advisor/executive-mentor/skills/stress-test) | MIT | 30,455 | 2026-11-25 | pass | REFERENCE ONLY | Likely overlaps `/validate-idea` and `/grill-me` (not read). If it adds rules, MERGE them; do not add a second skill. |
| 9 | 2 Product / UX | [`interaction-prd`](https://github.com/996pm/interaction-prd) | none | 34 | 2026-09-03 | not run | **REJECT** | No license. Ships a Python init script and a Node server, so it is not plain markdown. All text is Chinese. |
| 10 | 2 Product / UX | [`one-line-prototype`](https://github.com/Sunnyshinnny776/one-line-prototype) | Apache-2.0 | 2 | 2026-11-15 | fail (HTML, CSS and SVG assets) | REFERENCE ONLY | The PRD plus prototype idea fits `@product-manager`, but the skill bundles HTML, CSS and SVG assets and the repo is also a Node package. 2 stars. |
| 11 | 2 Product / UX | [`ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | MIT | 153,953 | 2026-11-24 | fail (747 KB data file over the limit) | REFERENCE ONLY | Large data files and scripts. A rule source for `@product-designer`, not an install. |
| 12 | 2 Product / UX | [`deslop-ui`](https://github.com/kmaida/deslop-skills) | none | 17 | not recorded (repo has no license, so nothing could be listed) | not run | REFERENCE ONLY | No license. Already handled by MERGE for the writing half. |
| 13 | 3 Engineering | [`superpowers`](https://github.com/obra/superpowers) | MIT | 326,178 | 2026-11-24 | not run | REFERENCE ONLY | A full software method per its description; likely overlaps `/develop`, `/plan`, `/review`. Not read. |
| 14 | 3 Engineering | [`to-spec`](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec) | MIT | 332,539 | 2026-11-25 | fail (extra frontmatter key `disable-model-invocation`) | REJECT | Overlaps `/plan`. Fails the open spec. |
| 15 | 3 Engineering | [`agent-skills`](https://github.com/addyosmani/agent-skills) | MIT | 120,312 | 2026-11-24 | not run | REFERENCE ONLY | The description suggests overlap with our developer and reviewer workflow. Not read. |
| 16 | 4 Security | [`trailofbits/skills`](https://github.com/trailofbits/skills) | CC-BY-SA-4.0 | 8,421 | 2026-11-24 | not run | **REJECT** | Share-alike license is not on the allowlist. |
| 17 | 4 Security | [`getsentry/skills`](https://github.com/getsentry/skills) | Apache-2.0 | 1,201 | 2026-11-14 | not run | REFERENCE ONLY | Written for the Sentry team's own codebase. |
| 18 | 6 Deliverables | [`anthropics/skills`](https://github.com/anthropics/skills) | none reported | 200,215 | 2026-11-16 | not run | REJECT | GitHub reports no repo license, so Tier 0 fails. Per-skill terms were not checked. |
| 19 | 6 Deliverables | [`openai/skills`](https://github.com/openai/skills) | none reported | 29,120 | 2026-10-28 | not run | REJECT | No repo license. |
| 20 | 6 Deliverables | [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) | none reported | 34,891 | 2026-11-20 | not run | REJECT | No repo license. |
| 21 | Token reduction | [`caveman`](https://github.com/Shawnchee/caveman-skill/tree/main/caveman) (Shawnchee) | MIT | 83 | 2026-10-24 | pass | REFERENCE ONLY | A smaller derivative. It was listed first, then replaced by entry 3 on 2026-11-25 because only one skill can be named `caveman`. |
| 22 | Token reduction | [`caveman-mode`](https://github.com/tohmsc/caveman-mode) (tohmsc) | MIT | 70 | 2026-04-04 | **pass** | **REJECT** | The text says "always active" and "do not switch back to normal mode". That overrides the user's control and DNA 8. The gate cannot see it. |
| 23 | Discovery only | [`awesome-agent-skills`](https://github.com/VoltAgent/awesome-agent-skills) | MIT | 37,533 | 2026-11-15 | n/a | REFERENCE ONLY | A list, not a skill. Useful for finding more. |
| 24 | Discovery only | [`awesome-claude-skills`](https://github.com/ComposioHQ/awesome-claude-skills) | none | 80,271 | 2026-09-18 | n/a | REFERENCE ONLY | A list, not a skill. |

Not surveyed: `K-Dense-AI/claude-scientific-skills` and `affaan-m/everything-claude-code` both answered "moved permanently" and were skipped.

## Second round: filling the §3 wish list (2026-11-25)

I listed every `SKILL.md` in seven aggregator repos (1,495 skills), matched names against the wish list in §3 of the plan, and ran the gate on 26 matches. 23 passed, 1 failed and 2 could not be tested. 11 were added to the catalog.

| Catalog entry | Source repo (license) | Fills | Steward |
| :-- | :-- | :-- | :-- |
| `market-sizing-analysis` | [wshobson/agents](https://github.com/wshobson/agents) (MIT) | TAM/SAM/SOM sizing | `@founder` |
| `startup-financial-modeling` | wshobson/agents | Revenue, cost and cash-flow models, unit economics | `@founder` (no persona owns finance) |
| `board-deck-builder` | [alirezarezvani/claude-skills](https://github.com/alirezarezvani/claude-skills) (MIT) | Board and investor decks | `@founder` |
| `competitive-landscape` | wshobson/agents | Porter's Five Forces, Blue Ocean, positioning | `@researcher` |
| `wcag-audit-patterns` | wshobson/agents | WCAG 2.2 audit | `@ux-researcher` |
| `screen-reader-testing` | wshobson/agents | VoiceOver, NVDA and JAWS testing | `@ux-researcher` |
| `cost-optimization` | wshobson/agents | Cloud cost review (AWS, Azure, GCP, OCI) | `@devops-engineer` (owns FinOps in the contracts) |
| `terraform-module-library` | wshobson/agents | Reusable Terraform modules | `@devops-engineer` |
| `contract-and-proposal-writer` | alirezarezvani/claude-skills | SOW, proposal, NDA, MSA drafts | `@product-manager` |
| `seo-audit` | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) (MIT) | Technical SEO | `@performance-engineer` (per plan §4.1) |
| `copywriting` | marketingskills | Page copy | `@technical-writer` (per plan §4.1) |

**Passed the gate but not added:**

| Skill | Why not |
| :-- | :-- |
| `soc2-audit-prep`, `gdpr-audit-prep`, `iso27001-audit-prep` (alirezarezvani) | Each tells the agent to run Python scripts through `${CLAUDE_PLUGIN_ROOT}` and names a `/compliance-os:` command. We leave scripts out, so those lines would point at nothing. |
| `saas-metrics-coach`, `cfo-advisor`, `cloud-finops`, `terraform-patterns`, `competitive-teardown`, `roadmap-communicator`, `rfp-responder`, `tech-debt-tracker` (alirezarezvani) | Built around 1 to 6 Python scripts we drop. Revisit if you approve scripts for a specific skill. |
| `pptx-slide-specification` (wshobson) | One of four skills in a deck plugin. Alone it may lack the others. |
| `pci-compliance`, `gdpr-data-handling` (wshobson) | Narrow. Add when a project needs them. |
| `competitor-profiling` (marketingskills) | Overlaps `competitive-landscape`. One is enough. |

**Failed:** `a11y-audit` (alirezarezvani) has binary assets. Two `github/awesome-copilot` skills could not be tested because the repo tarball is over our 50 MB download limit.

**Gate changes this round.** Three wshobson skills failed only because their frontmatter has an extra `version:` key. Unknown keys are now warnings for external skills, except keys that grant the agent capabilities (`allowed-tools`, `hooks`, `tools`, `permission`, `mcp`, `shell`, `bash`, `agent`), which are errors. A comment inside a fenced code sample no longer counts as a hidden instruction, because `<!-- always on -->` in a GDPR consent-banner example set it off.

**Still no source found** for: MECE issue trees, Nielsen heuristic evaluation, conversion-rate audit (`cro` exists in marketingskills, not added), technical due diligence, license and SBOM audit, OWASP API security audit, executive client memo. Compliance (SOC 2, GDPR, ISO 27001) has candidates, but they depend on scripts.

**How deeply I checked.** The gate ran on every file. For the 11 I scanned every file for commands, installs, links and script references, and read the descriptions and selected sections. I did not read every line. One flagged item: `contract-and-proposal-writer` tells the agent to install `pandoc` for DOCX output, and it is drafting help, not legal advice. Its default is `ask`.

## Third round: ruflo, ECC and BMAD (2026-11-25)

I cloned all three repos and indexed every `SKILL.md`: ruflo has 403 files (331 unique names), ECC has 1,089 files (331 unique names, many are copies for other tools or translations), BMAD has 36. Then I checked which ones work without the project's own runtime.

| Repo | License | Stars | Verdict | Why |
| :-- | :-- | --: | :-- | :-- |
| [ruvnet/ruflo](https://github.com/ruvnet/ruflo) | MIT | 82,398 | **REJECT** for ingestion | Only 49 of 331 skills mention no ruflo tool, MCP call or plugin path, and none of those 49 is a general skill: they are swarm, memory and cost-tracking helpers for ruflo itself. The rest drive ruflo's runtime (`mcp__` calls, `npx ruflo`, AgentDB). Installed here they would give the agent instructions for tools that do not exist. Consistent with the earlier hive-mind ruling. |
| [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | MIT plus a trademark notice (GitHub reports "NOASSERTION", so our license check would stop it) | 55,727 | **REJECT** for ingestion, REFERENCE ONLY | Two reasons. First, the skills run on BMAD's own install: `bmad-ingest` starts with `uv run {project-root}/_bmad/scripts/resolve_config.py` and says "BMad is not set up here" if that is missing. Second, most overlap what we already ship: its PM, analyst, architect, developer and UX agents are our personas under other names (and would clash with Sarah, Vera and Rex); `bmad-advanced-elicitation`, `bmad-brainstorming`, `bmad-party-mode`, `bmad-code-review`, `bmad-retrospective` match `/elicitation`, `/brainstorming`, `/round-table`, `/review`, `/retro`. Ideas worth a look for MERGE: `bmad-walkthrough` (guided human review of a PR) and `bmad-shard-pro` (split long documents so agents can navigate them). |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) (renamed from `everything-claude-code`) | MIT | 310,480 | **CATALOG** for 5 skills | 275 of its 328 canonical skills are single-folder and need no ECC runtime. Most are language and framework patterns (Django, Rails, Rust and so on) that fit developers, not the gaps in the plan. Five fill real gaps and are listed below. |

**ECC skills added** (all single `SKILL.md`, no scripts, default `opencode: ask`):

| Catalog entry | Fills | Steward | Notes |
| :-- | :-- | :-- | :-- |
| `market-research` | Source-attributed market and competitor research, investor due diligence | `@researcher` | Has a section on treating fetched pages as data, never as instructions. Uses the `firecrawl` MCP server only when it is configured. |
| `investor-materials` | Pitch decks, investor memos, one-pagers, fundraising financial models | `@founder` | Closest match to the missing "client memo". Mentions the ECC skill `frontend-slides`, which is not installed. |
| `healthcare-phi-compliance` | PHI handling, audit logging, encryption, leak prevention | `@security-engineer` | Self-contained. |
| `hipaa-compliance` | HIPAA entry point: covered entities, BAAs, breach posture | `@security-engineer` | A thin layer on top of `healthcare-phi-compliance`. It also names an ECC reviewer agent we do not have; that line does nothing here. |
| `web-perimeter-owasp-2025-audit` | OWASP Top 10:2025 surface checks on a live site: headers, CDN cache poisoning, exposed manifests | `@security-engineer` | Dual use. It runs `curl` probes against a target, with a written safety contract (non-destructive, bounded, cache-busted). Only run it against a site you own. The skill itself says it does not cover access control, injection or authentication. |

**Not added from ECC:**

| Skill | Why not |
| :-- | :-- |
| `competitive-platform-analysis`, `benchmark-methodology`, `competitive-report-structure` | A three-skill chain that overlaps `competitive-landscape`. |
| `product-lens`, `product-capability` | Overlap `/validate-idea` and `/design`. |
| `accessibility`, `seo` | Duplicate `wcag-audit-patterns` and `seo-audit`. |
| `brand-discovery`, `brand-voice`, `marketing-campaign`, `content-engine` | No marketing persona yet (Phase 5). |
| `orch-*`, `dev-team`, `delivery-gate`, `agentic-os` | Orchestration and hook skills that compete with Vespyr's own workflow and personas. |
| `deep-research` | Needs the `firecrawl` and `exa` MCP servers. |

## What the pilot taught us

| Finding | What went wrong | Consequence | Done |
| :-- | :-- | :-- | :-- |
| `interaction-prd` has no license | The repo has no license file, and it needs a Python script and a Node server. | Nothing can be ingested or translated. The Chinese translation question is closed. Sarah gets `customer-research` instead. If you still want it, ask the author to add a license. | Rejected |
| The gate passes `caveman-mode` (tohmsc) | Pattern checks cannot read intent. The skill says it is always on and cannot be switched off. | A human read-through before listing is required. The skill file says so. | Rejected on read-through |
| A broad pattern flagged ordinary text | `competitor-profiling` says "proceed without asking" about URLs the user already gave. Tier 3 called it a bypass. | Narrowed the pattern to "without asking for confirmation, approval or permission". Test added. | Fixed |
| House style blocked a valid skill | The same skill names the tool `WebFetch`, which our own checker rejects as harness-specific. | For external skills that rule is now a warning. Only the open spec stops an install. | Fixed |
| The most popular token-reduction skill failed Tier 1 (now listed) | It uses a folded YAML description. Our checker rejects those for our own skills because our tools read frontmatter with a simple scanner. | Relaxed for external skills only: a folded or literal description is read as one string. Our own skills keep the strict rule. Test added. Swapping it in then exposed that `catalog add` read the same description as empty; fixed and tested. | Fixed |
| Command stubs broke `verify` | OpenCode writes a command file per skill after the manifest is pinned. External skills had none in the manifest. | The installer now re-pins the manifest after the harness step. Found only by a real install. | Fixed |

## Read-through (the real control)

I fetched the exact pinned files for the three pilots. I read each `SKILL.md` header and rules, and scanned every file for links, commands, file writes and key or token handling. I did not read every reference file line by line, so treat this as a scan plus a partial read. Results:

| Skill | Files | What it makes the agent do | Anything to flag |
| :-- | :-- | :-- | :-- |
| `pricing` | `SKILL.md`, 4 references, `evals/evals.json` | Asks about the business, then walks through pricing axes, tiers and research methods. It reads `.agents/product-marketing.md` if present. | Cross-references to sibling skills (`paywalls`, `offers`) that are not installed. Harmless text. |
| `customer-research` | `SKILL.md`, 2 references, `evals/evals.json` | Per its description: structures interviews, surveys and review analysis. Body only scanned. | Links to the upstream repo's tool pages. No commands. |
| `caveman` (JuliusBrussee) | `SKILL.md`, `README.md` | Shortens replies. Never changes code, paths, numbers or exact errors. Drops to full sentences for security warnings, irreversible actions, confusion, and anything saved outside chat. | Conflicts with DNA 8 when on. Off by default and labelled in the picker. The README's own measurement says the default `caveman` voice saves 3% of output tokens at the median against a plain "Answer concisely." prompt (single run, ten prompts, "inside the noise"); `ultracave` saves 35%. |

The three skills print no commands to run and fetch nothing. Links are informational.

[^1]: GitHub REST API, `GET /repos/{owner}/{repo}`, queried 2026-11-25. A sign-off reviewer re-queried five of the repos on 2026-12-07: the licenses matched; star counts and last-push dates had moved, as expected for a dated snapshot.
