---
name: extract-and-verify-claims
description: Extract claims from a social post, reel, thread, or listicle and verify each item against its primary source before repeating it. Use when given claims about tools, prices, free access, or features to fact-check. Do not use for general market research with no source claims; use explore-idea instead.
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Extract and Verify Claims

## What this skill does

Prevents repeating hype or inaccurate pricing from viral posts and reels. Extracts every claim verbatim, checks primary sources, marks gated content honestly, and delivers a rebuilt usable version that does not depend on gated parts.

## When to use

- Given a post, reel transcript, thread, or listicle claiming tools are free, open-source, maintained, or have specific features.
- Before adopting or recommending any external repo or tool surfaced from social media.

Do not use this skill for open-ended market or competitor research with no source claim to verify; use `/explore-idea` instead.

## Workflow

### Step 1: Extract verbatim

List every claimed item exactly as stated, keeping the source's grouping.

### Step 2: Verify at the primary source

- **Free vs paid:** check the official pricing page (state tier, variant, and limits — a price for a part is not a price for the whole).
- **Existence & maintenance:** check the official repo page (license, last commit, open issues).
- **Features:** check official docs. A search snippet is **not** verification.

### Step 3: Emit a verdict table

Every extracted item gets exactly one verdict:

| Claim | Verdict (`true` / `partly true` / `wrong` / `unverifiable`) | Primary source checked | Date | Limits / tier / notes |
|---|---|---|---|---|

### Step 4: Name what is gated

List comment-to-unlock prompts, dead caption links, and paywalled configs explicitly as `gated` or `inaccessible`. Never present a gated artifact as obtained.

### Step 5: Deliver the rebuilt usable version

Rebuild the shortlist, checklist, or prompt from verified items only, and label it clearly as **rebuilt** (not the creator's gated artifact).
