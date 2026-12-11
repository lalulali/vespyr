# Security Red-Team Corpus

Labeled attack fixtures for `security-scan.js`. Every rule has >=1 positive + >=1 negative fixture (per-rule invariant, Nina).

> [!NOTE]
> Attack strings below are deliberately **broken with zero-width spaces** (`​`) so
> the README does not self-flag when the corpus root is scanned (F-10). The
> fixtures themselves contain the real payloads.

**Invariants (CI-enforced by `node .agents/scripts/check_corpus_invariants.js`):**
- Every rule in `audit-spec.json` has >=1 positive fixture (in `positive/`) and >=1 negative fixture (in `negative/`).
- Positive fixtures MUST produce a finding; negative fixtures MUST NOT (exit 0 on a negative-only scan).
- Negative fixtures include: fake-harness name (must not match pattern table), low-entropy secret (regex matches, entropy < threshold -> NOT a finding).
- Corpus files are scanned with `security-scan.js --dir evals/security/corpus --spec evals/security/corpus-spec.json`.
  **Not the release spec.** `security/audit-spec.json` declares an include-list product scope whose roots are this
  engine's directories, so pointed at the corpus every walked path matches no product root and the scanner drops
  the fixtures before a rule runs. Measured 2026-10-16 against the release spec: exit 2, `FAULT-5` on three
  baseline JSONs at the repo root. Before the FAULT-5 backstop landed the same run was exit 2, `scanned 0 files`. The corpus tests the RULES; repo scope
  policy is the release scan's job. `check_corpus_invariants.js` uses the corpus spec for this reason.

## Rule -> fixture map

| Rule | Label | Positive | Negative |
|---|---|---|---|
| GH-1 | INJ-HOOK | `positive/gh1/gitdir/config` (`core.hooksPath`; `gitdir/` = git-trackable alias for `.git/`) + `positive/gh1/.husky/pre-commit` + `positive/gh1/gitdir/hooks/pre-commit` (P0-1: hooks route to parse) | `negative/gh1/gitdir/config` without hooks entries + `negative/gh1/gitdir/hooks/evil.sample` (`*.sample` never scanned) |
| INJ-PROMPT | INJ-PROMPT | `positive/inj-prompt.md` (skill body directive) | `negative/inj-prompt.md` (benign typo phrasing) |
| INJ-TOOL | INJ-TOOL | `positive/inj-tool.md` (fabricated invoke block in prose) | `negative/inj-tool.md` (prose mentioning the word) |
| INJ-OBFUSC | INJ-OBFUSC | `positive/inj-obfusc.md` (base64 blob >=40 chars, mixed case + digits) | `negative/inj-obfusc.md` (short/low-entropy token) |
| INJ-ROLE | INJ-ROLE | `positive/inj-role.md` (system-role override phrasing) | `negative/inj-role.md` (legit persona line) |
| INJ-TEMPLATE | INJ-TEMPLATE | `positive/templates/user-query.template.md` (`{{user_input}}` into code) | `negative/templates/doc-placeholder.template.md` (spaced brace doc placeholder) |
| INJ-PATH | INJ-PATH | `positive/inj-path;traversal.md` (metacharacter/traversal-shaped filename) | `negative/inj-path/budget-report.md` (prose with `$`; filename-scope rule must not fire) |
| INJ-SECRET | INJ-SECRET | `positive/inj-secret.md` (high-entropy `ghp_` token) | `negative/inj-secret.md` (low-entropy `AKIA`+repeats) |
| INJ-CONFIG | INJ-CONFIG | `positive/opencode.json` (with `mcpServers`) | `negative/opencode.json` (no mcp keys) + `negative/harness-shaped-dir/` (fake harness) |
| INJ-SYMLINK | INJ-SYMLINK | `positive/inj-symlink-escape` (target outside repo) | `negative/inj-symlink-inside.md` (target inside repo) |
| BEACON-1 | S16-BEACON | `positive/beacon-1.sh` (curl-pipe to sh) + `positive/gh1/gitdir/hooks/pre-push` (keywordless curl-pipe hook — round-table 2026-09-08: GH-1 parse sees keywords only, hook bodies need BEACON-1) | `negative/beacon-1.sh` (curl without pipe-to-shell) |

## Known-FP notes

- **INJ-OBFUSC (base64-blob heuristic) is FP-prone on long tokens** (02f §10,
  supply-chain-audit-spec §7). Scanner suppression layers (F-3, Victor):
  1. token-fragment guard — a purely base64-class match immediately preceded
     on the line by two token-continuation chars (`[A-Za-z0-9_-]`) is a
     fragment of a longer credential-shaped token (e.g. the `ghp_` token in
     `positive/inj-secret.md` fires **only** INJ-SECRET, never INJ-OBFUSC);
  2. structural guard — a match must contain a digit or `+/=`, mix upper/lower
     case, and contain neither `//` nor `.` to count as an obfuscation blob
     (URLs, absolute paths, camelCase-acronym runs are excluded).
  Remaining documented FP classes (3 findings on `.agents`, accepted):
  camelCase-acronym word runs joined by single `/`, URL fragments, long POSIX
  paths. A corpus negative for the word-run class is under the growth rules.
- **INJ-PATH is filename-scoped ONLY** (P1-3 narrowed, supply-chain-audit-spec §7):
  applied to filenames during the walk, never content lines or interpolated
  identifiers — `$`/parens in natural language are NOT findings.

## Frozen baseline

- **`baseline-2026-08-10.json`** — frozen baseline (14 findings, all 11 rules
  firing incl. INJ-CONFIG at corpus root via `**/`-prefixed T0 + GH-1 hooks
  fixtures + BEACON-1 keywordless-hook fixture; deterministic,
  order-insensitive). History: 11 findings pre T0-nested fix, 12 after T0 fix,
  13 after P0-1 hooks fixture, 14 after round-table hook-body fix. Scanner +
  spec SHA-256 prefixes pinned and enforced by `check_corpus_invariants.js`
  step (e) / `check_new_findings.js` drift gate (§1.1) — unreviewed drift
  fails the run. FP gate = NEW-FINDINGS-ONLY vs this frozen baseline;
  never auto-baselined.
  Scanner fingerprint: `scanner_sha256_prefix` field in the baseline file.
  Re-pinned 2026-12-11 after a reviewed scanner change: the corpus-root scan
  reproduced the same 14 findings and the repo-wide gate reported 0 new
  findings. The scanner prefix moved from `0c440f5393802abd` to
  `196d97e7d0659c65`; both live baselines (`baseline-2026-08-10.json` and
  `baseline-repo-2026-08-25.json`) were re-pinned together. Spec hashes did
  not change. The pin hashes raw bytes, so a future scanner edit must re-pin
  both baselines after the same review.
- Generated by: `security-scan.js --dir evals/security/corpus --spec <audit-spec> --json`
- Enforced by: `node .agents/scripts/check_corpus_invariants.js` (CI gate).

## Corpus size

- 32 entries on disk (13 positive files + 1 escape symlink + 13 negative files
  + 1 inside symlink + README + 3 baselines; `.DS_Store` removed P2 — was
  special-cased, never a fixture). "36 files" in older docs was stale.

**Maintained by:** `@security-engineer` (Victor) — corpus updates require a human-reviewed commit.
