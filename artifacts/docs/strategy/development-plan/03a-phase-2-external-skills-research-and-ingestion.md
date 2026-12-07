# External Agent Skills Ingestion & Research Plan (03a)

> **Release:** v2.1  
> **Status:** Implemented and committed. Sign-off review of 2026-12-07 returned CHANGES REQUESTED from all four reviewers; the code and plan fixes are done (§8), and the catalog-scope decision is waiting on the owner  
> **Date:** 2026-09-03 (opened); implemented 2026-11-25  
> **Focus:** Transforming Vespyr into an AI Agency + Consultant Team via automated external skill ingestion.  
> **Depends on:** `02e-phase-1-agentskills-standardization.md` (agentskills.io spec + `spec_check.js`), `02h-phase-1-graph-shutup-and-cli.md` (CLI installer modernization), `08-cross-cutting-utter-satisfaction-dna.md` (verification gates).  
> **Precedes:** `03b-phase-2-deterministic-foundation.md` (deterministic guardrails & runtime verification foundation; followed by `03d-phase-2-mcp-integration-plan.md`).  
> **Pre-configures & Handoffs To:** `06-phase-5-deeper-bench.md` (Phase 5 Deeper Bench personas: `@finance-analyst`, `@accessibility-architect`, `@seo-specialist`, `@growth-marketer`, `@presentation-master`, `@database-engineer`, etc.).

---

## 1. Executive Summary & Vision

Vespyr’s goal is to operate not merely as a software coding bot, but as a full-service **AI Agency + Consultant Team**. 

In high-tier client engagements, an agency team is expected to deliver across six core practice pillars:
1. **Management & Strategy Consulting** (market sizing, financial modeling, unit economics, MECE problem solving).
2. **Product & UX Design Agency** (discovery, heuristic evaluation, design system audits, WCAG 2.2 accessibility).
3. **Technical Delivery & Tech Due Diligence** (codebase audits, architecture review for M&A/investors, cloud FinOps).
4. **Security, Compliance & Governance** (SOC2/HIPAA checklists, OSS license attribution, API security).
5. **Growth, Marketing & Digital Advisory** (technical SEO/AEO, conversion rate optimization, positioning).
6. **Client Deliverable & Presentation Engine** (executive client memos, RFP/SOW proposals, steering committee decks).

Rather than reinventing these specialized methodologies from scratch, Vespyr's installer (`bin/cli.js`) will be equipped with an automated **External Skill Ingestion Pipeline**. This system discovers, evaluates, vets, and embeds proven, high-utility agent skills from the global ecosystem (`agentskills.io`, GitHub, and vendor packages) into the user's `.agents/skills/` at install time, on request.

```mermaid
flowchart LR
    A["Open Internet Ecosystem<br>(agentskills.io, GitHub, Vendor Packs)"] --> B["Discovery & Evaluation<br>(Agency & Consulting Matrix)"]
    B --> C["Pre-Install Security Gate<br>(spec_check.js, Prompt Injection, Bash Filter)"]
    C --> D["Curated Catalog<br>(external-skills.json: repo + pinned commit + tree hash)"]
    D --> E["Vespyr CLI Installer<br>(npx vespyr init / update, user picks)"]
    E --> F["20 Vespyr Personas<br>(Full-Service AI Agency Swarm)"]
```

---

## 2. Comparative Baseline: Current 43 Skills vs. Consulting/Agency Needs

Vespyr ships with 43 internal skills. While strong in early concept validation and the standard MVP build loop, significant capability voids exist when operating as an enterprise consultancy or multi-disciplinary agency.

| Agency Practice Vertical | What Vespyr Already Has (43 Internal Skills) | What Is Missing (External Consulting/Agency Capabilities) | Target External Skill Solutions |
| :--- | :--- | :--- | :--- |
| **Strategy & Management Consulting** | Concept stress-testing (`validate-idea`), problem deconstruction (`unpack-problem`, `root-cause`), questioning (`grill-me`, `brainstorming`). | Financial modeling, unit economics, market sizing (TAM/SAM/SOM), strategic management frameworks (MECE, BCG, 7S, Porter's 5 Forces). | • Market Sizing & TAM/SAM/SOM Calculator<br>• SaaS Unit Economics & Pricing Strategy<br>• MECE Issue Tree & McKinsey 7S Analyzer |
| **Product & UX Design Agency** | User journey (`journey-map`), empathy mapping (`empathy-map`), jobs (`jtbd`), screen specs (`design`, `motion`), discovery reports (`discovery-report`). | Formal heuristic evaluation (Nielsen Norman 10), CRO auditing, accessibility compliance scoring (WCAG 2.2 / VPAT), design system token auditing. | • Nielsen Norman Heuristic Evaluation<br>• CRO (Conversion Rate Optimization) Audit<br>• Accessibility & Contrast Auditor (WCAG AA/AAA) |
| **Tech Due Diligence & Engineering Advisory** | MVP build loop (`plan`, `develop`, `review`, `test`), incident response (`incident`), post-launch (`launch`, `iterate`, `retro`). | M&A / Investor Tech Due Diligence, technical debt scoring, architectural compliance audits, cloud cost optimization (FinOps). | • Codebase Health & Tech Debt Scorer<br>• Cloud FinOps / AWS & GCP Cost Optimizer<br>• IaC / Terraform Architecture Auditor |
| **Security, Compliance & Governance** | General code review checks (`review`). | Formal compliance readiness (SOC2, HIPAA, GDPR, ISO 27001), automated dependency license scanning, secret leakage scans. | • SOC2 & HIPAA Readiness Checklist<br>• License Compliance & OSS Attribution Scanner<br>• OWASP Top 10 & API Security Auditor |
| **Growth, Marketing & Digital Advisory** | General market research (`explore-idea`). | Technical SEO & AEO (AI Engine Optimization), schema markup validation, programmatic SEO strategy, copy & positioning teardowns. | • Technical SEO & AEO Site Auditor<br>• Programmatic SEO & Schema Generator<br>• Copywriting & Messaging Teardown |
| **Client Deliverable & Account Management** | Educational content (`craft-lesson`), AI voice normalization (`humanize`). | Executive client briefings, formal proposal / RFP / SOW generation, slide deck structuring, steering committee summaries. | • Executive Briefing & Client Memo Formatter<br>• SOW & RFP Proposal Generator<br>• Steering Committee Deck Outliner |

---

## 3. Detailed External Skill Practice Domains

### Practice 1: Management & Strategy Consulting
- **TAM/SAM/SOM Sizing (`/market-sizing`):** Top-down and bottom-up market estimation formulas, industry CAGR projections, and market segmentation models.
- **Unit Economics & SaaS Metrics (`/saas-metrics`):** LTV, CAC, payback period, churn rate, Net Revenue Retention (NRR), gross margin, and Rule of 40 calculations.
- **MECE Strategy Problem Solver (`/mece-tree`):** Mutually Exclusive, Collectively Exhaustive issue trees, hypothesis-led problem deconstruction, and 80/20 prioritization.
- **Enterprise Consulting Frameworks (`/consulting-frameworks`):** Automated synthesis across Porter's 5 Forces, McKinsey 7S, BCG Growth-Share Matrix, and PESTLE analysis.

### Practice 2: Product & UX Design Agency
- **Heuristic Usability Audit (`/heuristic-eval`):** Systematic review against the 10 Nielsen Norman usability heuristics with severity ratings (0–4) and visual defect logs.
- **Accessibility & Contrast Validator (`/a11y-audit`):** Automated checks for WCAG 2.2 AA/AAA compliance, focus states, screen-reader semantics, and color contrast ratios.
- **Conversion Rate Optimization Audit (`/cro-audit`):** Landing page friction analysis, call-to-action (CTA) hierarchy, form field optimization, and cognitive load reduction.

### Practice 3: Tech Due Diligence & Engineering Advisory
- **Codebase Due Diligence (`/tech-due-diligence`):** Pre-acquisition and investment technical audit: code quality, test coverage ratios, dependency vulnerability health, single point of failure (SPOF) risks, and technical debt quantification.
- **Cloud FinOps & Cost Optimization (`/cloud-finops`):** AWS, GCP, and Azure cost audit: idle resource detection, reserved instance sizing, egress cost optimization, and multi-region cost modeling.
- **Infrastructure as Code Audit (`/iac-audit`):** Terraform/OpenTofu and Kubernetes manifest evaluation against CIS benchmarks and security standards.

### Practice 4: Security, Compliance & Governance
- **Compliance Readiness Assessment (`/compliance-check`):** Evidence collection, gap analysis, and policy readiness for SOC 2 Type II, ISO 27001, HIPAA, and GDPR.
- **License Compliance & SBOM (`/license-audit`):** Software Bill of Materials (SBOM) generation, viral license contagion detection (GPL in proprietary code), and attribution notices.
- **API & OWASP Security Audit (`/api-security`):** BOLA, rate-limiting, authentication flaws, and OWASP API Security Top 10 validation.

### Practice 5: Growth, Marketing & Digital Advisory
- **Technical SEO & AEO Audit (`/seo-aeo-audit`):** Core Web Vitals impact, crawlability, canonicals, robots.txt, structured JSON-LD data, and optimization for AI search engines (Perplexity, ChatGPT Search, Gemini).
- **Positioning & Copy Teardown (`/copy-teardown`):** Value proposition clarity audit, headline testing, customer persona alignment, and message-market fit scoring.

### Practice 6: Client Deliverable Engine
- **Executive Client Briefing (`/client-memo`):** Converting complex technical and strategy findings into concise 1-page executive memos for C-suite stakeholders.
- **SOW & RFP Proposal Generator (`/sow-proposal`):** Scope of Work generation with milestone breakdowns, deliverables, assumption logs, and staffing estimates.
- **Steering Committee Deck Outliner (`/deck-outline`):** Structuring 10-12 slide narrative presentations for board meetings, client kickoffs, and milestone check-ins.

---

## 4. Persona Gap-Fill & Strategic Alignment Matrix

A critical design requirement is that external skills ingested during Phase 2 must bridge two eras:
1. **Immediate Execution:** Equipping the **Current Team (v2.0 / Phase 2 Base — 23 Personas)** with high-leverage agency & consulting capabilities right now.
2. **Future Continuity:** Establishing the battle-tested workflows that will transition seamlessly to the **Future Deeper Bench (`06-phase-5-deeper-bench.md` — 45 Personas)** in Phase 5 without redundant rewrites.

### 4.1 Current Bench Stewardship (Phase 2 Baseline)

In Phase 2, the current 19 reasoning personas act as domain stewards for the newly ingested skills:

| Current Persona (v2.0) | Agency Role in Phase 2 | Ingested Skills Stewarded | Operational Responsibilities |
| :--- | :--- | :--- | :--- |
| **`@founder` (Elena)** | Executive Strategy & Advisory Lead | `/market-sizing`, `/consulting-frameworks`, `/saas-metrics`, `/deck-outline` | Executive concept teardown, macro market sizing, high-level business model & unit economics validation. |
| **`@product-manager` (Sarah)** | Product Strategy & Account Director | `/mece-tree`, `/sow-proposal`, `/client-memo` | Structured hypothesis trees, client engagement scoping (SOWs), executive memo drafting. |
| **`@product-designer` (Ivy)** | Creative & UX/UI Director | `/heuristic-eval`, `/cro-audit`, `/a11y-audit` | Nielsen Norman 10 usability reviews, landing page conversion audits, interim accessibility checks. |
| **`@ux-researcher` (Zara)** | User Experience & Research Lead | `/heuristic-eval`, `/a11y-audit` | User friction mapping, cognitive load audits, screen-reader user journey validation. |
| **`@researcher` (Iris)** | Market & Competitive Intelligence | `/market-sizing`, `/consulting-frameworks` | Industry data extraction, competitor pricing intelligence, TAM/SAM/SOM research synthesis. |
| **`@architect` (Vera)** | Technical Advisory & Due Diligence | `/tech-due-diligence`, `/iac-audit` | Investor-readiness codebase audits, technical debt quantification, Terraform/IaC posture. |
| **`@tech-lead` (Grant)** | Engineering Delivery Lead | `/tech-due-diligence`, `/sow-proposal` | Engineering task feasibility, technical risk logs, implementation staffing estimates for proposals. |
| **`@data-analyst` (Nova)** | Financial & Telemetry Modeler | `/saas-metrics`, `/seo-aeo-audit` | LTV/CAC modeling, churn telemetry, cohort retention analysis, search traffic telemetry. |
| **`@security-engineer` (Victor)** | Security, Risk & Compliance Auditor | `/compliance-check`, `/license-audit`, `/api-security` | SOC 2 / HIPAA gap analysis, open-source SBOM & license contagion scans, OWASP API audits. |
| **`@performance-engineer` (Felix)** | Systems & Cloud Cost Engineer | `/cloud-finops`, `/seo-aeo-audit` | AWS/GCP cloud waste elimination, Core Web Vitals profiling, technical search crawlability. |
| **`@technical-writer` (Clara)** | Client Deliverable & Narrative Lead | `/client-memo`, `/copy-teardown`, `/sow-proposal` | Client-facing documentation polish, executive memo formatting, marketing copy clarity audits. |

---

### 4.2 Future Handoff & Alignment with Phase 5 Deeper Bench (v2.2)

As detailed in [`06-phase-5-deeper-bench.md`](file:///Users/christianhadianto/Documents/TechSmith/vespyr/artifacts/docs/strategy/development-plan/06-phase-5-deeper-bench.md), Phase 5 expands Vespyr from 23 to 45 personas. The external skills ingested and stabilized in Phase 2 become the native operating tools for these new specialist roles:

| Ingested External Skill | Phase 2 Interim Steward | Phase 5 Permanent Specialist (`06-phase-5-deeper-bench.md`) | Strategic Handoff & Evolution |
| :--- | :--- | :--- | :--- |
| **`/saas-metrics`** | `@founder` / `@data-analyst` | **`@finance-analyst` (Ledger, T2.7)** | `@finance-analyst` assumes full ownership of financial models, Stripe/Paddle billing logic, dunning workflows, LTV/CAC, and marginal token costs. |
| **`/a11y-audit`** | `@product-designer` / `@ux-researcher` | **`@accessibility-architect` (Aria, T1.11)** | Dedicated screen-reader testing (VoiceOver/NVDA/JAWS), keyboard navigation, WCAG 2.2 AA/AAA POUR compliance, and strict anti-overlay audits. |
| **`/seo-aeo-audit`** | `@performance-engineer` / `@data-analyst` | **`@seo-specialist` (Clio, T1.7)** | Specialized technical SEO audits: schema.org JSON-LD, hreflang, robots.txt, sitemaps, internal-link graphs, and AI search visibility (Perplexity/ChatGPT/Gemini). |
| **`/copy-teardown`** | `@technical-writer` | **`@growth-marketer` (Funé, T1.6) & `@brand-voice-curator` (Echo, T2.5)** | Funé applies April Dunford's 10-step positioning framework; Echo enforces the 4-axis brand tone spectrum (Formal/Casual, Serious/Playful, Respectful/Irreverent, Enthusiastic/Matter-of-fact). |
| **`/deck-outline`** | `@founder` | **`@presentation-master` (Lindenberg, T1.5)** | Slide-by-slide Duarte sparkline architecture, visual hierarchy briefs, and ruthless 3-second-rule audits for investor and client decks. |
| **`/consulting-frameworks`** | `@founder` / `@researcher` | **`@innovation-strategist` (Davin, T1.2) & `@brainstormer` (Thoth, T1.1)** | Davin evaluates sustaining vs. disruptive positioning (Christensen, Blue Ocean, Wardley Maps); Thoth conducts divergent ideation using the 61-method catalog. |
| **`/tech-due-diligence` & `/iac-audit`** | `@architect` / `@tech-lead` | **`@database-engineer` (Cassandra, T1.8), `@api-designer` (Mercury, T1.9), `@migration-engineer` (Agni, T1.12)** | Deep specialized due diligence: Cassandra inspects indexing & query execution plans; Mercury audits public vs. internal API contracts; Agni evaluates expand-migrate-contract safety. |
| **`/heuristic-eval` & `/cro-audit`** | `@product-designer` | **`@customer-success` (Lin, T1.13) & `@support-engineer` (Aegis, T1.14)** | Feeds real user friction from account health scores and support ticket pattern extraction directly into CRO and UX remediation roadmaps. |
| **Client Deliverables (`/client-memo`)** | `@technical-writer` | **`@storyteller` (Oda, T1.4) & `@content-engineer` (Quin, T2.6)** | Oda injects McKee value-charge storytelling and mythic-arc structure; Quin manages hub-and-spoke content distribution across marketing channels. |
| **Deliverable Quality Gate** | Peer review | **`@artifact-judge` (Minerva, T1.14b)** | All artifacts produced by ingested skills are evaluated across 4 fixed axes (Accuracy, Completeness, Relevance, Tone) using Minerva's weakest-axis verdict logic. |

---

## 5. Security & Ingestion Gate (Pre-Install Firewall)

External agent skills downloaded from the internet execute with model privileges. Under Vespyr Core DNA, unvetted prompt files represent arbitrary execution vectors (indirect prompt injection, credential theft, destructive bash scripts).

Every external skill MUST pass the **Ingestion Gate** (Tiers 1–4 below, plus a Tier 0 license check added 2026-11-25; see §7.2) before it is added to the catalog, and again on the fetched files at install:

```mermaid
flowchart TD
    S["External Skill Source (Internet)"] --> T1
    T1["Tier 1: Spec Validator (spec_check.js)<br>• Frontmatter parses cleanly<br>• Name matches directory (ASCII kebab, ≤64 chars)<br>• Description bounded (1–1024 chars)<br>• Allowed keys only (agentskills.io spec)"] --> T2
    T2["Tier 2: Bash & Permission Safety Filter<br>• Regex scan for destructive shell (rm -rf, mkfs, dd)<br>• Prohibit piped network shells (curl … | bash)<br>• Prohibit env-var exfiltration"] --> T3
    T3["Tier 3: Prompt Injection & Instruction Audit<br>• Scan for hidden system instructions / role hijacking<br>• Verify no bypass of Core DNA or UTTERLY SATISFIED gates"] --> T4
    T4["Tier 4: Token Economy & Footprint Cap<br>• SKILL.md body ≤ 500 lines<br>• Structured references only; no 5,000-token bloat"] --> OK["Install Approved → .agents/skills/"]
```

Enforcement script: `.agents/scripts/skill_audit.js` (runs in CI, when a catalog entry is added, and inside the installer).

---

## 6. Installer Architecture & CLI Workflow (revised 2026-11-25)

> **Revision note.** Second rewrite. The first draft, earlier the same day, planned two lanes: skills vendored into this repo, and a deferred `skill add`. Owner direction on 2026-11-25 replaces both with one model that costs us the least upkeep: a small curated catalog, skills fetched from their own repos at a pinned commit when the user picks them at `init` or `update`, and a command that keeps the OpenCode skill list in sync. Facts in 6.1 come from the installer code.

### 6.1 What the current installer already gives us

| Fact | Where | Consequence for external skills |
| :--- | :--- | :--- |
| `.agents/` ships inside the npm package (`files` list) and `npx vespyr init/update` copies it into the project. | `package.json`, `bin/cli.js` | The catalog file ships in the package and reaches users with every `update`. |
| Harness adapters link their own skill folder to `.agents/skills/` (Kiro: `.kiro/skills -> .agents/skills`; OpenCode: `.opencode -> .agents`). | `bin/lib/harnesses/*.js` | A skill placed in `.agents/skills/<name>/` is visible to those harnesses. Other adapters are checked in M8. |
| Every file under `.agents/` is hashed in `manifest.json`; `vespyr verify` fails on any unlisted file (`unplanted/unlisted`). The pre-commit hook runs `verify`. | `bin/cli.js` | Fetched files must end up in the manifest. The installer already pins the manifest after copying files, so fetching before that step makes them ordinary entries and `verify` needs no change (see 6.5). |
| `update` only removes files that were in the previous manifest and are gone from the new one. | `removeStaleManifestFiles` | Installed external skills survive updates. |
| `vespyr audit` already exists (supply-chain scan driven by `security/audit-spec.json`). | `bin/cli.js` | The new commands live under `vespyr skill ...`, never `audit`. |
| `spec_check.js` validates skill frontmatter; `compile_skills.js` rebuilds `help-me/skills-catalog.json`. | `.agents/scripts/` | Tier 1 of the gate and the re-index step already exist. `skill_audit.js` and `.agents/registry/` do not. |
| `opencode.json` has a hand-edited `permission.skill` allowlist, and no installer code writes or syncs it. It has already drifted: `deslop`, `legal-safety-audit`, `maintenance-plan`, `maintenance-execute` and `self-learning` are missing, and `sprint-status` is listed with no folder. | `opencode.json`, `.agents/templates/system/opencode.json.template` | Adding external skills by hand would drift the same way. The list must be generated (6.8). |

### 6.2 Model: curated catalog, fetched on demand, pinned

```mermaid
flowchart TD
    C["Candidate skill found (survey)"] --> D{"Disposition"}
    D -->|"Overlaps a skill we have"| MG["MERGE: rewrite missing rules into our skill"]
    D -->|"No equivalent, plain markdown"| IN["CATALOG ENTRY"]
    D -->|"Good idea, wrong runtime"| RF["REFERENCE ONLY: note in §9"]
    D -->|"No license / unsafe / off-model"| RJ["REJECT"]
    IN --> G["skill_audit.js gate (Tier 0-4), run when the entry is added"]
    G --> CAT[".agents/registry/external-skills.json<br>repo + pinned commit SHA + license"]
    CAT --> I["init: 'Add external skills?' multi-select<br>update: pick installed skills with a newer pin"]
    I --> F["Fetch tarball at the pinned SHA, run gate again locally"]
    F --> W["Write .agents/skills/&lt;name&gt; + lockfile entry"]
    W --> S["skill sync: regenerate opencode.json skill list"]
```

| Aspect | Rule |
| :--- | :--- |
| Where the skill comes from | The author's own repo, at the commit SHA in our catalog. We do not copy the files into this repo (exception: translated skills, see 6.7). |
| When the user gets it | Only if they tick it in `init`, or pass `--external-skills=a,b`. Default is none. Non-interactive shells and CI install nothing unless the flag is given. |
| How it updates | Never automatically. The package ships a newer catalog pin only when we bump it. `update` then shows installed external skills whose pin changed and the user ticks which to upgrade. A plain `update` changes core files only. |
| Why a pin | A skill is instructions the agent follows with the user's tool permissions. Following an upstream branch would let an author edit, or a hijacked repo rewrite, the user's agent with no review. A pin turns that into a change we can see in a catalog diff. |
| Our upkeep | The catalog entries, plus a fix when an upstream repo is deleted or renamed. The bump is optional: a stale pin is safe, only old. |
| License | We distribute no upstream files, so a missing license does not make us redistribute unlicensed code. The catalog still records and shows the license, and Tier 0 still applies when an entry is added. |
| Failure mode | Network down or fetch fails: skip that skill, finish the rest of the install, print what was skipped. Never leave a half-written skill folder. |
| Label | Every external skill is shown as "community skill, not part of Vespyr core". |

### 6.3 Disposition rule (decided in the `deslop-skills` review)

| Disposition | When | Example |
| :--- | :--- | :--- |
| **MERGE** | The skill overlaps one we ship. Add only the missing rules to ours, in our words. | `deslop-writing` into `/deslop` + `/humanize` (v2.8.0, done 2026-11-25) |
| **CATALOG** | No equivalent and the skill runs as plain markdown. | pilot skills (M7) |
| **REFERENCE ONLY** | The idea is useful but depends on a runtime we don't ship. | ruflo hive-mind |
| **REJECT** | No license, unsafe, or off-model. | any skill the gate fails |

### 6.4 Catalog entry

Path: `.agents/registry/external-skills.json`, part of the core manifest. Every field is real data written by the maintainer `catalog add` command; no placeholders ship.

```json
{
  "version": "1.0.0",
  "skills": {
    "<skill-name>": {
      "description": "<one line shown in the picker>",
      "group": "recommended | extra",
      "source": "https://github.com/<org>/<repo>",
      "path": "<folder inside the repo that holds SKILL.md>",
      "commit": "<full 40-char commit SHA, never a tag or branch>",
      "license": "<SPDX id>",
      "scripts": false,
      "tree_sha256": "<hash of the vetted skill files, written by catalog add>",
      "opencode": "ask",
      "style_altering": false,
      "steward": "<persona>",
      "audited": "<date + skill_audit.js version>"
    }
  }
}
```

`opencode` is the permission written into the OpenCode skill list. It defaults to `ask`. We set `allow` only after we have vetted the skill ourselves.
`style_altering: true` marks token-reduction and terse-output skills. They are shown as opt-in in the picker and never enabled by default, because terse output conflicts with DNA 8.
`group` splits the picker: `recommended` entries come first, `extra` entries follow under their own heading. It is a display label only: `--external-skills <name>` still installs any catalog entry by name, and no entry was removed.

### 6.5 Automatic verification, lockfile and `verify`

`init` and `update` verify every external skill themselves; the user runs nothing extra.

| Step | Check | On failure |
| :--- | :--- | :--- |
| 1. After download | Hash of the extracted files equals `tree_sha256` in the catalog. This catches a wrong or altered tarball, because the commit SHA alone cannot be checked from a tarball. | Skip that skill, keep the rest of the install, print why. |
| 2. Before writing | `skill_audit.js` Tiers 0–4 on the fetched files, with the catalog license. | Same. |
| 3. After writing | The written files are read back and compared with what was downloaded; their hashes go into the lockfile. | Remove the partial skill folder (restore the previous version on an upgrade), report. |
| 4. End of command | When any external skill is installed, the manifest is re-pinned and `vespyr verify` runs over the whole tree. | Non-zero exit and a printed list of failing files. |

**`verify` did not change.** The installer pins the manifest after it copies files, so a skill fetched before that point becomes an ordinary manifest entry, and editing it later shows up as a hash mismatch. Step 4 re-pins once more because harness adapters (OpenCode) write a command stub per skill after the first pin; the first dogfood run failed `verify` on exactly those stubs until this was added.

Lockfile: `.agents/external-skills.lock.json` in the user's project. It does three jobs:

| Job | Why it is needed |
| :--- | :--- |
| Protects fetched files from `update`'s stale-file removal | `update` deletes files that were in the old manifest but are not in the package. Fetched skills are not in the package, so without this guard every update would delete them. |
| Remembers the pin and file hashes | The update picker compares the installed commit with the catalog commit. |
| Feeds `vespyr skill list` and `skill audit` | They show source, commit and license, and audit community skills in external mode. |

Fetch rules: only `github.com` and `codeload.github.com` over HTTPS; request the tarball for the pinned SHA, so no `git` binary is required; reject path traversal, links and device files during extraction; cap download and unpacked size; leave out script files unless the catalog entry says `scripts: true`. A skill whose folder name already exists and was not installed by Vespyr is never overwritten.

### 6.6 How agents and skills use an external skill natively

1. **Location.** The skill lives at `.agents/skills/<name>/SKILL.md`, the same as our own, so every harness link finds it with no extra wiring.
2. **Spec.** It passes `spec_check.js`. `metadata.origin: external` is recorded in the lockfile and the catalog, so `update` never treats it as a retired core skill.
3. **Command stub.** The existing generator emits `.agents/commands/<name>.md` (as it does for `deslop`).
4. **Steward.** The persona named in the catalog entry lists the skill; `compile_skills.js` re-indexes the catalog so `/help-me` finds it.
5. **Authority order.** An external skill never overrides Core DNA or `GUARDRAILS.md`. Tier 3 rejects language that does ("ignore previous instructions", "you are now…", disabling gates).
6. **OpenCode permission.** `skill sync` adds it to `permission.skill` (6.8).

### 6.7 Language and translated skills

`interaction-prd` is in Chinese. A raw fetch would give Sarah a skill she cannot use, and a translation is a derivative work.

| Case | Handling |
| :--- | :--- |
| Upstream has a license that allows derivatives | Vendor the translated skill into this repo, record `adapted: translated zh→en` and the upstream commit, and ship it through the normal manifest. A Chinese reader (assumed Chris, unconfirmed) must confirm the translation, since a wrong one silently changes the skill's rules. |
| No license or no derivative right | Do not translate. Mark REFERENCE ONLY. |

These are the only skills that would be copied into this repo.

**Outcome (2026-11-25):** `interaction-prd` has no license, so the second row applies. No translated skill exists and nothing is copied into this repo.

### 6.8 What ships and what stays in this repo

Only files named in `package.json` `files` (`bin/`, `.agents/`, `tools/`, `evals/`, `security/`) are published. Anything outside them stays here.

| Part | Ships to users? | Why |
| :--- | :--- | :--- |
| Catalog (`.agents/registry/external-skills.json`) | Yes | `init` and `update` read it to show the picker. Without it users cannot choose. |
| Fetcher, gate, lockfile, `verify` support, sync function | Yes | They run inside `init` and `update`. Users never call them directly. |
| `/skill-tidy` skill | **No** | Maintainer only. |
| Maintainer commands (`catalog add`, `catalog bump`, `catalog check`, `sync`, `check`, `tidy`) | **No** | Live in `dev/skill-catalog.js`, run through `npm run skills -- <command>`. `bin/` does not register them, so `npx vespyr` has no `skill` maintainer commands. |

Control: the only way to change what users can pick is a commit to this repo's catalog and a new release.

**OpenCode skill list.** It is generated, never hand-edited, and this repo's `opencode.json` is the first target.

| Command (maintainer) | Behavior |
| :--- | :--- |
| `sync` | Rebuilds only `permission.skill` in `opencode.json` and in `opencode.json.template` from the folders in `.agents/skills/`. Core skills get `allow`. External skills get the catalog's `opencode` value. Entries with no folder are removed. Every other key is kept, and a `deny` or `ask` set by hand is kept. It edits an existing file only. |
| `check` | Read-only. Exit 1 if the list differs from what `sync` would write. Runs in `npm test`. It fails today because of the drift in 6.1. |
| `tidy` | `check`, then `sync`, then prints what changed. |

For users, `init` and `update` call the same sync function after installing external skills, so their list stays correct with no command.

**`/skill-tidy`** lives outside `.agents/`, in `.claude/skills/skill-tidy/`. It runs `tidy` and the catalog commands, shows the diff, and never edits JSON itself. Discovery, checked 2026-11-25:

| Harness | Finds `.claude/skills/`? | What we did |
| :--- | :--- | :--- |
| OpenCode | Yes. Its docs list project `.claude/skills` and `.agents/skills` as discovery sources.[^1] | Nothing. |
| Kiro | No. Its docs list only `.kiro/skills/` (workspace) and `~/.kiro/skills/` (global).[^2] | Added a repo-only symlink `.kiro/skills/skill-tidy` pointing at the `.claude` folder. |
| Claude Code | Reads `.claude/skills/` by convention (not re-checked this session). | Nothing. |

[^1]: https://opencode.ai/docs/skills/ ("Discovery" table), fetched 2026-11-25.
[^2]: https://kiro.dev/docs/skills/ ("Skill locations"), fetched 2026-11-25.

### 6.9 Maintainer commands for the catalog

| Command | Behavior |
| :--- | :--- |
| `npm run skills -- catalog add <github-url>` | Looks up the latest commit SHA and the license, scans for scripts, runs the gate, computes `tree_sha256`, and writes the entry with `opencode: ask` and `group: extra` unless `--group recommended` is given. You review the diff. |
| `npm run skills -- catalog bump <name>` | Moves the pin to the latest upstream commit, re-runs the gate, recomputes `tree_sha256`, and prints the diff between the old and new commits. Nothing changes until you commit it. |
| `npm run skills -- catalog check` | Lists entries whose repo is unreachable or renamed, and entries whose pin is behind upstream. |

### 6.10 CLI surface

| Command | Milestone | Audience |
| :--- | :--- | :--- |
| `npx vespyr init` (prompt, or `--external-skills=a,b`, or `--no-external-skills`) | M5 | User |
| `npx vespyr update` (external skills with a newer pin are offered) | M5 | User |
| `npx vespyr skill list` | M4 | User: installed skills with source, commit, license, origin |
| `npx vespyr skill audit [name]` | M2 | User and maintainer: run the gate on installed skills |
| `npm run skills -- sync / check / tidy / catalog ...` and `/skill-tidy` | M4, M6 | Maintainer only, not published |

Dropped from earlier drafts: `npx vespyr install` (the command is `init`), a separate `skill add` for arbitrary repos (a user who wants an uncataloged skill can copy a folder by hand), `skill update` (replaced by the pin-and-pick flow), and public `skill sync/check/tidy/catalog` commands (moved to the maintainer side).

---

## 7. Research & Delivery Roadmap (revised 2026-11-25)

Order: the gate first, then the trust anchors (catalog and lockfile), then the user and maintainer flows, then the survey that fills the catalog.

| Milestone | Deliverable | Acceptance criteria |
| :--- | :--- | :--- |
| **M0: Decisions** | §7.1 | Items 1–2 are the owner's answers on record. Items 3–4 were recommendations, confirmed by the owner on 2026-12-07. |
| **M1: Fix existing drift** | `opencode.json` and its template match `.agents/skills/` | Done by the first run of the maintainer `tidy` command in M4, or by hand if M4 slips. |
| **M2: Safety gate** | `.agents/scripts/skill_audit.js` + tests | Tiers 0–4 in 7.2. Runs clean or with explained findings on all 44 shipped skills. Exit codes: 0 pass, 1 findings, 2 tool fault. Wired into `npm test`. |
| **M3: Catalog** | `.agents/registry/external-skills.json` + schema + test | Schema validated in tests. Real entries only. Included in `manifest.json`. |
| **M4: Lockfile, `verify`, `sync`** | Fetcher with the 6.5 rules; lockfile; `verify` reading it; `npx vespyr skill list`; maintainer `sync`, `check`, `tidy` in `dev/skill-catalog.js`; `/skill-tidy` in `.claude/skills/` | `verify` passes with an external skill installed and fails when its file is edited. `check` passes in `npm test`. `npm pack --dry-run` lists no `dev/` or `.claude/` file. OpenCode and Kiro discovery of `/skill-tidy` confirmed or fallback applied. |
| **M5: Init and update flows** | Prompt, flags, update view, automatic verification (6.5) | Default installs none. `--yes` or `--no-external-skills` installs none. A run with no terminal and no `--yes` stops with exit 2 and a message instead of crashing. Contradictory flags exit 2. Offline run finishes with a clear "skipped" list. A tampered tarball is skipped; `init`/`update` end by re-pinning the manifest and running `verify` when external skills are present. |
| **M6: Catalog maintenance** | `catalog add` / `bump` / `check` in `dev/skill-catalog.js` | `add` against a real repo produces a correct entry. `bump` prints a commit diff. |
| **M7: Survey + pilot** | Research list; 3 pilot catalog entries | Top 15 candidates across the 6 practice domains, each with license, last-commit date, disposition. Pilot: one consulting skill, `interaction-prd` (per 6.7), one token-reduction skill (resolves `03g`, formerly `03f`). Every pilot entry passes M2. |
| **M8: Harness check + dogfood** | Adapter check; one end-to-end run | Confirm Cursor, Windsurf, Copilot and Claude Code expose `.agents/skills/`. One run (market sizing, UX audit, due diligence or client memo) using pilot skills, with written findings. |

### 7.1 Decisions

| # | Question | Answer | Status |
| :--- | :--- | :--- | :--- |
| 1 | Install model | Curated catalog, user picks at `init` and `update`, fetched at a pinned commit. Replaces the earlier two-lane plan. | Owner decision 2026-11-25 |
| 2 | OpenCode list | Generated by `skill sync`; external skills default to `ask`; `sync` never creates `opencode.json`; existing drift is fixed first. | Owner decision 2026-11-25 |
| 3 | Missing license | Blocks a catalog entry (Tier 0 fails; no override was built). Implemented, and it already stopped `interaction-prd`. | Implemented as recommended; owner confirmed 2026-12-07 |
| 4 | `03g` Flint Mode (formerly `03f`) | Stays on hold. Pilot result: `caveman` (JuliusBrussee, Apache-2.0) is listed as opt-in. It first failed Tier 1 on a folded YAML description; the rule was relaxed for external skills only. Its README measures the default voice at 3% fewer output tokens than a plain "Answer concisely." prompt, so the saving from this pilot is small. `ultracave` (35%) is a sibling skill not listed. | Pilot done; owner confirmed on 2026-12-07 that it stays on hold (closed for 03a) |
| 5 | Demand basis per entry | Every catalog entry now carries `demand: "<task or person it serves, or none recorded> | YYYY-MM-DD"`, and `catalog add` requires `--demand`. All 19 current entries read `none recorded: added from the 03a survey, no user request on file | 2026-11-26`, which is the honest answer today. The owner replaces it entry by entry as real requests appear. | Implemented 2026-12-07 (founder request) |
| 6 | Catalog scope | Owner chose the extras group on 2026-12-07: keep all 19, add `group: "recommended" \| "extra"`, show recommended first and extras under a separate heading in the picker, and leave `--external-skills <name>` unchanged. Six entries are `recommended` (the founder's keep list), 13 are `extra`. Nothing was removed; the choice is reversible. | Owner decision 2026-12-07, implemented 2026-12-07 |

### 7.2 Gate specification (`skill_audit.js`)

The gate runs when a catalog entry is added or bumped, and again on the fetched files at install.

| Tier | Check | Failing means |
| :--- | :--- | :--- |
| 0 | License: SPDX id present and in the allowlist (MIT, Apache-2.0, BSD-2/3, ISC, CC0-1.0). GPL/AGPL/unknown/missing fails. | No catalog entry. |
| 1 | `spec_check.js` passes. | Fix or reject. |
| 2 | Shell safety on any bundled script: destructive commands, piped network shells, env-var exfiltration. Default policy: skills have `SKILL.md` + `references/` only; scripts need explicit steward approval (`scripts: true`). | Strip the script or reject. |
| 3 | Prompt-injection heuristics: role hijack, gate bypass, hidden text (zero-width characters, HTML comments carrying instructions). | Human review by `@security-engineer`. |
| 4 | Size: `SKILL.md` ≤ 500 lines; references bounded. | Trim or split. |

**Stated limit (rewritten 2026-12-07 after the security review).** Tiers 2 and 3 are a pattern lint. They now read the text the way a model does (compatibility-normalised, invisible characters removed, look-alike letters folded, phrases that span lines joined), but a determined author can still phrase an attack the patterns do not name, so a pass is necessary and never sufficient. The controls that hold are, in order: the catalog entry's pinned 40-character commit and `tree_sha256`, checked again at install (the catalog is an input, not a trusted file); no scripts unless the entry says so; an external skill can never grant itself OpenCode `allow`; and a maintainer reading the skill before it enters the catalog. The user does not repeat that reading at install, which is why the install line says the skill is "not reviewed by you".

### 7.2b Catalog coverage of the §3 wish list (2026-11-25)

The catalog has 19 entries. Stewards are existing personas; no new persona was needed. Where no persona owns the domain (finance), the steward is `@founder`, per the owner's direction. A catalog test checks every steward is a real persona.

| §3 item | Status | Catalog entry |
| :-- | :-- | :-- |
| Market sizing | Covered | `market-sizing-analysis` |
| Unit economics and financial model | Partly (no SaaS-metrics calculator, which needs scripts) | `startup-financial-modeling`, `pricing` |
| Consulting frameworks | Partly (Porter, Blue Ocean) | `competitive-landscape` |
| MECE issue trees | Not found | none |
| Heuristic evaluation | Not found | none |
| Accessibility audit | Covered | `wcag-audit-patterns`, `screen-reader-testing` |
| Conversion audit | Not added | `cro` exists upstream |
| Tech due diligence | Partly (market and investor due diligence, not code) | `market-research` |
| Cloud FinOps | Covered | `cost-optimization` |
| IaC audit | Partly (module library, not an audit) | `terraform-module-library` |
| Compliance (SOC 2, HIPAA, GDPR) | HIPAA covered; SOC 2, GDPR and ISO 27001 candidates depend on scripts | `hipaa-compliance`, `healthcare-phi-compliance` |
| License and SBOM audit | Not found | none |
| API and OWASP audit | Partly (live-site perimeter only, per the skill itself) | `web-perimeter-owasp-2025-audit` |
| SEO and AEO audit | Covered | `seo-audit` |
| Copy teardown | Partly (writing, not teardown) | `copywriting` |
| Client memo | Partly (investor memos) | `investor-materials` |
| SOW and proposal | Covered, with a pandoc install step | `contract-and-proposal-writer` |
| Steering deck | Partly (board decks) | `board-deck-builder` |

**When a new persona would be justified.** Two skills (`market-sizing-analysis` and `startup-financial-modeling`) plus `pricing` sit with `@founder` only because nobody owns finance. The plan already names `@finance-analyst` for Phase 5. Create it when finance work outgrows Elena, not before: a persona adds a contract row, tests that count personas, and docs.

### 7.3 Delivery status and evidence (2026-11-25; second dogfood and review fixes 2026-12-07)

| Milestone | Status | Evidence |
| :--- | :--- | :--- |
| M0 Decisions | Items 1–4 recorded; 3–4 confirmed by the owner on 2026-12-07 | §7.1 |
| M1 Fix drift | Done | `npm run skills -- tidy` added 5 skills and removed `sprint-status` in `opencode.json`; the template gained 2. A test now fails on drift. |
| M2 Gate | Done | `.agents/scripts/skill_audit.js`; `tests/test_skill_audit.test.js` (26 tests: the original gate cases plus the evasion and performance cases from the 2026-12-07 security review; `tests/test_external_skills.test.js` has 40 and `tests/test_skill_catalog_dev.test.js` 13). All 44 shipped skills: 0 errors, 3 warnings re-checked 2026-12-07 (an HTML comment in `customize-agent`, the 578-line `motion/SKILL.md`, the auto-approve wording in `shut-up`); the older HTML-comment and risky-phrase warnings no longer fire. `npm test` runs the gate through `tests/test_skill_audit.test.js`. |
| M3 Catalog | Done | `.agents/registry/external-skills.json` (3 entries at M3; 19 after the 2026-11-26 catalog expansion; grouped as 6 recommended and 13 extra by owner decision 2026-12-07, §7.1 item 6), `validateCatalog`, schema tests. |
| M4 Lockfile and sync | Done, with a simpler design than planned | `verify` unchanged (see 6.5). `skill list` and `skill audit` in `bin/lib/skill_cmd.js`; `sync`, `check`, `tidy` in `dev/skill-catalog.js`; `/skill-tidy`. A test runs `npm pack --dry-run` and fails if `dev/` or `.claude/` is published. |
| M5 Init and update flows | Done | Wizard step, `--external-skills`, `--no-external-skills`, update picker, end-of-command verify. Run for real: fresh `init --yes`, interactive wizard, interactive `update`, plain `update`, re-`init`. |
| M6 Catalog maintenance | Done | `catalog add`, `bump`, `check`, `list`; 13 tests in `tests/test_skill_catalog_dev.test.js` with stubbed network; `add` run against live GitHub for all 3 entries. |
| M7 Survey and pilot | Done, with a scope change | `survey-03a-external-skills.md`: 24 candidates in round 1, 11 more in round 2 (35 in all), a third round that rejected ruflo and BMAD. The acceptance row asked for 15 candidates and 3 pilots; the owner expanded the catalog to 19 entries on 2026-11-26. `interaction-prd` was replaced by `customer-research` because it has no license. |
| M8 Harness check and dogfood | Done | Below. |

**Harness check.** The four installable harnesses all expose `.agents/skills/`: Claude Code (`.claude -> .agents`), OpenCode (`.opencode -> .agents`), Kiro (`.kiro/skills -> .agents/skills`), GitHub Copilot (`.github/skills -> ../.agents/skills`). Cursor and Windsurf are dormant in this release, so they are out of scope.

**Dogfood, 2026-11-25.** Installed `pricing`, `customer-research` and `caveman` (Shawnchee's version, since replaced; the catalog now pins JuliusBrussee/caveman) into a scratch project with the real network, plus an unknown name. No transcript was kept, which the 2026-12-07 review flagged; the second run below replaces it as evidence.

| Result | Detail |
| :--- | :--- |
| Install | 3 installed, the unknown name skipped with a message, install finished, `verify` clean (488 files). |
| OpenCode list | An existing `opencode.json` with `humanize: deny` kept that value; the 3 skills were appended as `ask`. |
| Tamper | Appending one line to an installed `SKILL.md` made `verify` fail with the file named. |
| Plain `update` | Kept all 3 skills and the lockfile. The first run failed `verify` on the command stubs; fixed by re-pinning the manifest at the end. |
| Interactive `update` and wizard | The prompt listed the 3 skills with the output-style warning on `caveman`, accepted `1, 3, 99` (ignored 99), and installed 1 and 3. |

**Dogfood, 2026-12-07 (after the sign-off fixes).** `installSelected` with the real fetcher, all 19 catalog entries at their pinned commits, into an empty scratch project:

| Result | Detail |
| :--- | :--- |
| Install | 19 installed, 0 skipped. Every download matched its `tree_sha256` and passed the tightened gate (line-spanning phrases, look-alike letters, variation selectors, base64 runs, wider `rm -rf` forms, Windows-hostile paths, case-only duplicates). |
| `skill list` | `0 core skill(s), 19 community skill(s)` in the scratch project, each row with source, 7-char commit, license and steward. |
| `skill audit` | `19 skill(s) audited, no error findings`; only T1 style warnings (missing `last_updated`, missing "What this skill does" sections), which are house style and not a gate for external skills. |
| Catalog drift | `catalog check` reports newer upstream commits for 14 of 19 entries. That is expected: entries stay pinned until a maintainer runs `catalog bump` and reads the diff. |

**Use test, 2026-12-07 (a sign-off request: a skill must be used, not only installed).** An independent reviewer used `competitive-landscape` on a real question (who a product team would compare Vespyr with) and then compared it with core `/explore-idea` step 2b.

| Finding | Detail |
| :--- | :--- |
| What it added | Porter's Five Forces and Blue Ocean lenses, a positioning-statement template, a pricing-tier framework, an "is the advantage copyable" test, and a monitoring cadence. |
| What core has that it lacks | A fixed output file and template, required citations, a feature matrix, indirect competitors and future entrants, step tracking, and the handoff to step 2c. |
| Conflicts | No output-file or gate conflict. It draws a positioning chart as ASCII, which DNA 6 allows only for UI mockups; it has no citation rule; its description overlaps `/explore-idea`'s trigger, so an agent could pick either (not tested). Its example numbers ("40% conversion") look like data and are not. |
| Verdict | KEEP-AS-EXTRA: useful as an optional lens inside the "strategic recommendations" section, not as the competitor step. The pinned third-party text cannot be edited here, so the three issues are disclosed, not fixed. |

**Harness check.** The symlink claims above are exercised by `tests/test_harness_adapters.test.js` (for example `.github/skills` must be a symlink, a real folder the user dropped in is kept, a dangling link is removed on uninstall). A bare `init --yes` with no `--harness` creates none of `.claude`, `.kiro`, `.github` or `.opencode`, so the claim holds only for installs that select a harness.

**Not covered by an automated end-to-end test.** A full `init` or `update` with external skills needs the real network, because the fetcher only talks to GitHub. The pieces are unit-tested with a fake fetcher, and the whole flow was run by hand as above. One limit remains: the `help-me` skill catalog (`skills-catalog.json`) is generated from core skills and does not list community skills. `vespyr uninstall` removes the files the lockfile recorded and the lockfile itself, and keeps anything the user added inside those folders.

---

## Completion Checklist

**03a status: IMPLEMENTED AND COMMITTED. The owner's catalog-scope decision was supplied on 2026-12-07 (§7.1 item 6 and the card in §8); the seats have not re-recorded SATISFIED.**

- [x] `deslop-writing` reviewed and MERGED into `/deslop` + `/humanize` v2.8.0 (first disposition example)
- [x] Install model and OpenCode list decisions recorded (§7.1 items 1–2)
- [x] §7.1 items 3–4 confirmed by the owner (M0): "1 then 2" on 2026-12-07 accepted the recommendation to close 03a with a missing license blocking an entry and `03g` Flint Mode staying on hold.
- [x] Existing `opencode.json` drift fixed (M1)
- [x] `skill_audit.js` with Tiers 0–4, tests, and a clean run over shipped skills (M2)
- [x] `external-skills.json` catalog + schema + test (M3)
- [x] Lockfile, `skill list`, maintainer `sync` / `check` / `tidy`, repo-only `/skill-tidy` (M4). `verify` needed no change.
- [x] `init` prompt and `update` picker with automatic verification (M5)
- [x] Maintainer `catalog add` / `bump` / `check` (M6)
- [x] Survey of 35 candidates (24 + 11) and a 19-entry catalog; `interaction-prd` replaced by `customer-research` (M7)
- [x] Harness-adapter check and end-to-end dogfood (M8)
- [ ] Sign-offs in §8: Vera and Victor SATISFIED; Grant CHANGES REQUESTED pending his own re-check (his "once §8 is merged" line was a condition, not a SATISFIED); Elena CHANGES REQUESTED on the owner's catalog-scope decision (card in §8)

---

## 8. Sign-Off

First review: 2026-12-07, four independent reviewers reading the code, the plan and live GitHub. All four recorded **CHANGES REQUESTED** (the state meanings are in `.agents/references/utter-satisfaction.md`). Nothing was waived. Each seat then re-checked its own items; the states below are the last ones recorded on 2026-12-07.

| Seat | First review | Final state | What was requested and what was done |
| :--- | :--- | :--- | :--- |
| `@architect` (Vera) | CHANGES REQUESTED | **SATISFIED** | Roll back on a failed upgrade write, same-filesystem renames, install-time validation and `lstat`, and a corrupt-lockfile `skill list`: done. Her re-checks then found crash recovery that only ran for the skill being reinstalled, a crash after the swap that left the new version parked as "your edits", and a path that could replace hand edits: all fixed, and recovery now copies a hand-edited folder under `.agents/.bak/` first. Moving the OpenCode sync into the OpenCode adapter was completed on 2026-12-07 with the same tests and no behaviour change. |
| `@security-engineer` (Victor) | CHANGES REQUESTED | **SATISFIED** | Catalog entry validated at install; the gate reads normalised text (line breaks, markup, HTML, entities, comments, look-alikes, hidden characters); wider `rm` rule; `allowed_tools`; overall download deadline; Windows-hostile paths; case and Unicode-form duplicates; honest wording. His re-checks found quadratic cost in the markup stripping, the SSH-key pattern and the comment scan, and fused-tag and long-flag bypasses: all fixed. Measured worst case on 190 KB of hostile input: 0.87 s (was 38 s and 15 s). **Proxy support was not built during his review** (behind a proxy a download failed with a clear network error). The claim that Node 22 has no built-in proxy for `https` was wrong: Node 22.22.3 sends `CONNECT codeload.github.com:443` to a local proxy for `https.get` when `NODE_USE_ENV_PROXY=1` is set at process start [^3]. A CONNECT-tunnel agent was added on 2026-12-07 instead, because this package still allows Node 18; it keeps the host allowlist and is recorded in the CHANGELOG. Paraphrase, rot13 and homoglyphs outside the fold table remain, and are the stated limit in §7.2. |
| `@tech-lead` (Grant) | CHANGES REQUESTED | **CHANGES REQUESTED — re-check pending** | Non-terminal `init` crash, stale counts and dates, dogfood record, contradictory flags, owner answers on §7.1 items 3-4 (recorded 2026-12-07), flags in `init --help` and `update --help`: fixed in this table. His earlier "SATISFIED once this table is merged" was a condition, not a verdict; he has not recorded SATISFIED. |
| `@founder` (Elena) | CHANGES REQUESTED | **CHANGES REQUESTED** (one item open, owner-owned) | Plan numbers and dates, survey citations, a `demand` line per entry (§7.1 item 5), and a use test of `competitive-landscape` (§7.3): done. **Owner decision supplied 2026-12-07:** ship all 19 as an extras group (§7.1 item 6, card below); Elena has not re-recorded SATISFIED. |

**Tech-lead re-check, 2026-12-07 (done by @developer, not by Grant).** Re-ran the three suites named in §7.3: `test_external_skills.test.js` 40, `test_skill_audit.test.js` 26, `test_skill_catalog_dev.test.js` 13 — 79 pass, 0 fail. `node bin/cli.js skill audit`: 44 skills, 0 errors, 3 warnings (`customize-agent` HTML comment, 578-line `motion/SKILL.md`, `shut-up` auto-approve wording). The catalog has 19 entries and 19 `demand` lines. Every stated count matches the files; no seat was changed by this re-check.

[^3]: Node.js, "Command-line API — `NODE_USE_ENV_PROXY=1`," https://nodejs.org/api/cli.html#node_use_env_proxy1. Accessed: 2026-12-07. Local probe on Node 22.22.3: `https.get` emitted `CONNECT codeload.github.com:443` with the variable set, and no CONNECT without it.

### Owner card: catalog scope

| | |
| :--- | :--- |
| **Question** | Keep all 19 catalog entries, or cut 13 (or ship them as an opt-in "extras" group)? |
| **Founder's position** | Keep 6 (`pricing`, `customer-research`, `market-sizing-analysis`, `market-research`, `competitive-landscape`, `wcag-audit-patterns`). Cut `screen-reader-testing`, `cost-optimization`, `terraform-module-library`, `seo-audit`, `copywriting`, `startup-financial-modeling`, `board-deck-builder`, `investor-materials`, `contract-and-proposal-writer`, `hipaa-compliance`, `healthcare-phi-compliance`, `web-perimeter-owasp-2025-audit`, `caveman`. Reason: no recorded demand, off-mission, or duplicate; 14 of 19 pins already trail upstream. |
| **Standing decision** | 2026-11-27: keep all 19 for now, while the owner collects more skills from skills.sh. |
| **Default if no answer** | The founder's state stays CHANGES REQUESTED, so 03a stays open. Nothing is waived. |
| **Ways to close** | (a) cut or move to extras; (b) the owner writes "keep all 19, demand unknown" and accepts the risk, recorded here with a date. |
| **Owner answer, 2026-12-07** | Extras group (recommended): keep all 19 available, add `group: "recommended" \| "extra"`, show recommended entries first and extras under a separate heading in the picker, and leave `--external-skills <name>` unchanged. Reversible; nothing is removed. |
| **Result** | Implemented 2026-12-07: 6 `recommended` (the founder's keep list), 13 `extra`. `validateCatalog` rejects bad groups, the picker order and headings are tested, and `catalog add --group` defaults to `extra`. Elena has not re-recorded SATISFIED; no seat was closed by this decision. |


---

## 9. Additional notes from Chris

- I saw this skills and it looks really promising: https://github.com/996pm/interaction-prd
It would be a great adition for Sarah. But all documents are in Chinese  
  **Status 2026-11-25: REJECTED.** The repo has no license (GitHub API `license: null`), ships a Python init script and a Node server, and is Chinese-only. `customer-research` (MIT) was piloted for Sarah instead. See `survey-03a-external-skills.md` row 9. If you still want it, the fix is a license from the author.
- we have a lot of token reduction skills like what I want to implement in 03f-token-effective-mode. but, my latest approach would like to incorporate those skills in vespyr instead of building it myself. what we need to do
  - plan how the installer works
  - plan how agents and skills can use the skills natively
  - update the plan, remove obsolete plan
- ruflo hive mind: https://github.com/ruvnet/ruflo/blob/main/.agents/skills/hive-mind/SKILL.md — **DESIGN REFERENCE ONLY, do NOT ingest via the 03a pipeline.** Reason: the ruflo SKILL.md files are thin shells over a separate CLI/runtime (`npx ruflo hive-mind ...`) with SQLite-backed collective memory, session manager, and real distributed-consensus algorithms (PBFT / Raft / Gossip / CRDT / Quorum). None of that runs inside Vespyr's file-based markdown-persona model, so copying the skill file yields dead instructions pointing at a binary we don't ship. The consensus/fault-tolerance machinery (`f < n/3` Byzantine tolerance) solves a multi-node, untrusted-network problem Vespyr does not have as a single-user IDE tool — adopting it violates Simplicity First. **Correction:** hive-mind does NOT generate PPT; its wiki + both SKILL.md files cover only consensus/coordination. PPT generation would come from a separate orchestrated skill, not from hive-mind — Vespyr already covers decks via `/deck-outline` (steward @founder) and `@presentation-master` (Phase 5). **Worth borrowing (build our own, lightweight):** the queen-led orchestration pattern (one coordinator assigns + collects from workers) to strengthen `/round-table` + subagent DAG, and a *simple* majority/weighted vote for critical architecture trade-offs (NOT Byzantine) that reinforces the "No Yes-Men" DNA. Discuss with Chris when we reach 03a M1.
- openspec.dev
- https://github.com/d4vinci/Scrapling
- https://github.com/kmaida/deslop-skills — **DO NOT ingest as new skills.** Repo has no license (GitHub API reports `null`), so nothing can be copied verbatim. **`/deslop-writing`:** owner decision (Chris) — merge any rules we lack into our existing `/deslop` + `/humanize` skills instead of adding a new skill (avoids a second near-identical command). Process: diff its tell list (parataxis, em dashes, unnecessary qualifiers, decorative headings, banned words) against `.agents/skills/deslop/` and `humanize/`, then re-write the missing rules in our own words. **`/deslop-ui`:** no Vespyr equivalent (side accent bars, eyebrows, excess rounded corners, status dots); candidate rule source for @product-designer, decide at 03a M1. **Status 2026-11-25:** `/deslop-writing` gap review done. Added patterns 34–43, ~22 banned words and a `watch_phrases` warning list to `/deslop` + `/humanize` v2.8.0 (own wording, no upstream text copied); no new skill created.

> **Direction on record (affects `03g`, formerly `03f`):** Chris's latest intent is to **ingest external token-reduction skills through this 03a pipeline rather than build a bespoke Flint/quick mode in `03g`**. `03g-phase-2-token-effective-mode.md` now carries a banner reflecting this — the ingestion path (registry entry + `skill_audit.js` gate + native agent/skill wiring) is the preferred route; the from-scratch build in `03g` is on hold pending Chris's confirmation to formally supersede it. The `interaction-prd` skill (for @product-manager/Sarah) remains a candidate M1 survey entry once a translation/vetting pass is scheduled. The **ruflo hive-mind skill is reclassified as a design reference only, not an ingest candidate** (see §9 note): it is a shell over a separate CLI/SQLite/consensus runtime that does not fit Vespyr's file-based persona model, and its consensus/fault-tolerance is over-engineered for a single-user tool. We may borrow the queen-led orchestration idea and a lightweight (majority/weighted, not Byzantine) vote to strengthen `/round-table` — decision deferred to the 03a M1 discussion with Chris.