# Curated External Skills Catalog (Proposed — For Discussion)

> **Date:** 2026-12-07
> **Status:** DRAFT FOR DISCUSSION — no changes have been applied to `.agents/registry/external-skills.json` yet.
> **Purpose:** Organize Vespyr's opt-in external skills into a **Recommended** section plus **6 domain categories**, with explicit inclusion and exclusion reasons drawn from the current registry [^1], the 03a survey [^2], and the 2026-12-07 leads list [^3].

---

## 1. Recommended Section (Shown First in CLI Picker)

High-value, general-purpose skills with verified MIT licenses, zero scripts, and minimal overlap with Vespyr core.

| Skill | Domain | Steward | Status | Why Included |
| :--- | :--- | :--- | :--- | :--- |
| `pricing` | Strategy, Finance & Commercial | `@founder` | Audited (MIT) [^1][^2] | Covers pricing tiers, value metrics, per-seat vs. usage models, and willingness-to-pay; no equivalent in Vespyr core. |
| `customer-research` | Product, UX & Accessibility | `@user-researcher` | Audited (MIT) [^1][^2] | Structures interview, survey, and review synthesis; fills the slot left by rejected `interaction-prd`. |
| `market-sizing-analysis` | Strategy, Finance & Commercial | `@founder` | Audited (MIT) [^1][^2] | Adds top-down, bottom-up, and value-theory TAM/SAM/SOM modeling missing from `/explore-idea`. |
| `competitive-landscape` | Strategy, Finance & Commercial | `@researcher` | Audited (MIT) [^1][^2] | Adds Porter's Five Forces, Blue Ocean Strategy, and positioning maps beyond generic competitor notes. |
| `market-research` | Strategy, Finance & Commercial | `@researcher` | Audited (MIT) [^1][^2] | Source-attributed industry intelligence and due diligence with explicit prompt-injection hygiene. *(Note: overlaps `competitive-landscape` on competitive analysis — see Open Decisions §4.)* |
| `wcag-audit-patterns` | Product, UX & Accessibility | `@ux-researcher` | Audited (MIT) [^1][^2] | Actionable WCAG 2.2 accessibility audit and remediation patterns that core `/design` and `/test` do not ship. |

---

## 2. Domain-Categorized Catalog (Opt-In Extras)

### A. Strategy, Finance & Commercial

| Skill | Steward | Status | Why Included |
| :--- | :--- | :--- | :--- |
| `startup-financial-modeling` | `@founder` | Audited (MIT) [^1][^2] | 3–5 year revenue, cost, cash-flow, and unit-economics modeling; Vespyr has no finance persona. |
| `board-deck-builder` | `@founder` | Audited (MIT) [^1][^2] | Structures board updates and QBRs across C-suite lenses, including delivering bad news; absent from core. |
| `investor-materials` | `@founder` | Audited (MIT) [^1][^2] | Pitch decks, investor memos, and one-pagers; closest match for executive client/investor memos. |
| `contract-and-proposal-writer` | `@product-manager` | Audited (MIT) [^1][^2] | Drafts SOW, proposal, NDA, and MSA templates for US/EU/UK/DACH (explicitly a drafting aid, not legal advice). |

### B. Product, UX & Accessibility

| Skill | Steward | Status | Why Included |
| :--- | :--- | :--- | :--- |
| `screen-reader-testing` | `@ux-researcher` | Audited (MIT) [^1][^2] | Practical VoiceOver, NVDA, and JAWS assistive-tech testing guidance; complements `wcag-audit-patterns`. |
| `wondelai/skills` *(1–2 selected skills, e.g. UX Heuristics / Typography)* | `@ux-researcher` / `@product-designer` | **LEAD ONLY** (unverified) [^3] | Directly targets the survey's missing **Nielsen/UX heuristic evaluation** gap. Must pass license, overlap, and script checks first; recommend ingesting at most 1–2 standalone skills and merging general UI rules rather than listing all 9 separately. |

### C. Growth & Marketing

| Skill | Steward | Status | Why Included |
| :--- | :--- | :--- | :--- |
| `copywriting` | `@technical-writer` | Audited (MIT) [^1][^2] | Writes homepage, landing, and pricing page copy; core `/humanize` edits existing text rather than writing marketing copy from scratch. |
| `seo-audit` | `@performance-engineer` | Audited (MIT) [^1][^2] | Technical SEO diagnostics (indexing, canonicals, hreflang, redirects); no equivalent in Vespyr core. |
| `cro` *(from `coreyhaines31/marketingskills`)* | `@product-manager` | **CANDIDATE** (not yet audited) [^2] | Directly fills the survey's missing conversion-rate audit gap from an MIT-licensed repo already trusted in the catalog. |

### D. Cloud, DevOps & Infrastructure

| Skill | Steward | Status | Why Included |
| :--- | :--- | :--- | :--- |
| `cost-optimization` | `@devops-engineer` | Audited (MIT) [^1][^2] | Multi-cloud FinOps rightsizing, tagging, and spend review across AWS, Azure, GCP, and OCI; matches DevOps FinOps ownership. |
| `terraform-module-library` | `@devops-engineer` | Audited (MIT) [^1][^2] | Reusable Terraform IaC module conventions not covered by core `@devops-engineer`. |

### E. Security & Compliance

| Skill | Steward | Status | Why Included |
| :--- | :--- | :--- | :--- |
| `web-perimeter-owasp-2025-audit` | `@security-engineer` | Audited (MIT) [^1][^2] | Non-destructive OWASP Top 10:2025 surface checks (headers, CDN cache poisoning, exposed manifests); kept opt-in because it runs bounded `curl` probes against live targets you own. |
| `healthcare-phi-compliance` | `@security-engineer` | Audited (MIT) [^1][^2] | Self-contained PHI/PII classification, row-level access, and audit-trail patterns for regulated healthcare apps. |
| `hipaa-compliance` | `@security-engineer` | Audited (MIT) [^1][^2] | US HIPAA compliance entry point (covered entities, BAAs, breach posture) layered cleanly over `healthcare-phi-compliance`. |

### F. Output Style (Opt-In, Style-Altering)

| Skill | Steward | Status | Why Included |
| :--- | :--- | :--- | :--- |
| `caveman` (`JuliusBrussee`) | `@technical-writer` | Audited (Apache-2.0) [^1][^2] | Optional ultra-terse voice that the user explicitly turns on/off (`"stop caveman"`) and drops back to full sentences for warnings and files. Isolated as opt-in (`style_altering: true`) because it conflicts with DNA 8 plain-language prose when enabled. |

---

## 3. Excluded Skills & Leads (With Reasons)

| Excluded Item(s) | Source | Exclusion Category | Why Excluded |
| :--- | :--- | :--- | :--- |
| `superpowers`, `agent-skills` (`addyosmani`), `stress-test`, `to-spec`, `BMAD-METHOD`, ECC `product-lens` / `product-capability` / `orch-*` / `dev-team` / `delivery-gate` / `agentic-os` | 03a survey [^2] | **Overlaps Vespyr core** | Duplicates `/develop`, `/plan`, `/review`, `/validate-idea`, `/grill-me`, or `/design`, or competes with Vespyr's own personas and orchestration. `to-spec` also fails the open spec (`disable-model-invocation`). |
| `competitor-profiling`, ECC `competitive-platform-analysis` / `benchmark-methodology` / `competitive-report-structure`, ECC `accessibility`, ECC `seo`, `caveman` (`Shawnchee`) | 03a survey [^2] | **Duplicates existing catalog entry** | Redundant with `competitive-landscape`, `wcag-audit-patterns`, `seo-audit`, and `caveman` (`JuliusBrussee`). Keeping one vetted option per job prevents picker bloat. |
| `ruvnet/ruflo`, `soc2-audit-prep`, `gdpr-audit-prep`, `iso27001-audit-prep`, `cfo-advisor`, `saas-metrics-coach`, `cloud-finops`, `terraform-patterns`, `competitive-teardown`, `roadmap-communicator`, `rfp-responder`, `tech-debt-tracker`, ECC `deep-research` | 03a survey [^2] | **Requires scripts, external runtime, or MCP servers** | Vespyr omits scripts (`scripts: false`), so skills depending on 1–6 Python scripts, `ruflo` CLI/AgentDB tools, or `firecrawl`/`exa` MCP servers give the agent dead instructions. |
| `ui-ux-pro-max-skill`, `one-line-prototype`, `a11y-audit` (`alirezarezvani`), `github/awesome-copilot` | 03a survey [^2] | **Fails asset or size gate** | Bundles HTML/CSS/SVG/binary assets, a 747 KB data file over limit, or exceeds the 50 MB tarball ceiling. Keep `ui-ux-pro-max-skill` as manual design reference only. |
| `anthropics/skills`, `openai/skills`, `vercel-labs/agent-skills`, `interaction-prd`, `deslop-ui`, `trailofbits/skills` | 03a survey [^2] | **Missing or disallowed license** | No repo-level license on GitHub (fails Tier 0) or uses share-alike `CC-BY-SA-4.0` (not allowlisted). `interaction-prd` also requires a Python/Node runtime and is Chinese-only. |
| `caveman-mode` (`tohmsc`) | 03a survey [^2] | **Safety / control conflict** | Passed automated checks, but manual review caught instructions telling the agent to stay "always active" and never switch back — violates user control and DNA 8. |
| `pci-compliance`, `gdpr-data-handling`, `pptx-slide-specification`, `getsentry/skills`, ECC `brand-discovery` / `brand-voice` / `marketing-campaign` / `content-engine` | 03a survey [^2] | **Too narrow, incomplete, or no owning persona** | Tied to Sentry's internal repo, split across missing sibling plugin skills, or waiting for future marketing personas. |
| **Post 2 (10 repos):** `pdfme/pdfme`, `Zipstack/unstract`, `Lightning-AI/LitServe`, `ucbepic/docetl`, `OpnForm/OpnForm`, `puckeditor/puck`, `assistant-ui/assistant-ui`, `vercel/next-forge`, `miurla/morphic`, `moonshine-ai/moonshine` | Leads doc [^3] | **Not agent skills** | Full open-source applications and SDKs, not `SKILL.md` skill packages. Useful only as architectural/stack references. |
| **Posts 1, 3, 6 (12 repos):** `hyperframes`, `OpenMontage`, `video-shotcraft`, `ffmpeg-skill`, `remotion-dev/skills`, `claude-animated-shorts`, `anything2explainer`, `bang-motion`, `herk-edit-kit`, `video-talkcraft`, `lemo-opuscar`, `latent-spaces/brag` | Leads doc [^3] | **Heavy media runtime / unverified** | Video-editing and rendering pipelines typically require FFmpeg, Remotion, or local scripts/runtimes. Exclude by default; only audit `remotion-dev/skills` if launch-video workflows are explicitly wanted. |
| **Post 4 (`openai/mcpfs`)** & **Post 5 (`ethanplusai/sellbird`, formerly `harvey`)** | Leads doc [^3] | **Wrong category (MCP demo / sales agent product)** | `mcpfs` is an experimental MCP demo (reference for future MCP plans); `sellbird` is a standalone autonomous sales product rather than a modular Vespyr skill. |
| `awesome-agent-skills`, `awesome-claude-skills` | 03a survey [^2] | **Directory lists, not skills** | Curated link indexes only; nothing executable or installable. |

---

## 4. Open Decisions Before Implementation

1. **Registry schema & TUI picker grouping:** Add a `domain` field to each entry in `.agents/registry/external-skills.json` so the CLI checkbox TUI renders **Recommended** first, followed by each **Domain** group?
2. **Overlap in Recommended:** Keep both `competitive-landscape` and `market-research` in **Recommended**, or keep one in Recommended and move the other under **Strategy, Finance & Commercial**?
3. **Timing for new audits (`wondelai/skills`, `marketingskills/cro`, `remotion-dev/skills`):** Audit those leads now before editing the registry, or categorize the 19 already-audited skills into domains first?

---

[^1]: Curated registry: `.agents/registry/external-skills.json` (19 audited skills: 6 `recommended`, 13 `extra`).
[^2]: External skill survey and manual read-through log: `artifacts/docs/strategy/development-plan/survey-03a-external-skills.md` (dated 2026-11-25).
[^3]: Unverified leads captured from owner posts: `artifacts/docs/strategy/development-plan/potential-external-skills-leads.md` (25 distinct repos across 7 posts, status `LEAD ONLY`, recorded 2026-12-07).
