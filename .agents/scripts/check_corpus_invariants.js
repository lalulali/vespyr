#!/usr/bin/env node
/**
 * check_corpus_invariants.js — CI gate for the security red-team corpus (02f F1.54).
 *
 * Verifies the per-rule fixture invariant declared in evals/security/corpus/README.md:
 *   (a) every rule in audit-spec.json has >=1 positive + >=1 negative fixture,
 *   (b) a positive-only scan exits 1,
 *   (c) a negative-only scan exits 0,
 *   (d) the corpus-root scan is deterministic (baseline comparison).
 *
 * Exit codes: 0 = invariants hold, 1 = invariant violated (CI fails).
 * Usage: node .agents/scripts/check_corpus_invariants.js
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { checkCorpusHygiene } = require('./lib/corpus_hygiene');

const ROOT = path.resolve(__dirname, '..', '..');
const SCANNER = path.join(ROOT, '.agents', 'scripts', 'security-scan.js');
// BLIND REVIEW 2026-10-12 (@security-engineer seat). This harness must NOT use the release spec.
// security/audit-spec.json declares an include-list product scope whose roots are this ENGINE
// repo's directories. Pointed at evals/security/corpus, walked paths become corpus-relative and
// match no product_root, so the scanner silently dropped 13 of 14 fixtures before any rule ran --
// leaving 10 of 11 rules unverified against their own payloads. The seat proved this is wiring, not
// a detection regression: the same scanner and rules reproduce the baseline 14-for-14 with the
// product scope removed. The corpus tests the RULES; repo scope policy is the release scan's job.
const SPEC = path.join(ROOT, 'evals', 'security', 'corpus-spec.json');
const CORPUS = path.join(ROOT, 'evals', 'security', 'corpus');
const BASELINE = path.join(CORPUS, 'baseline-2026-08-10.json');

function run(args) {
  try {
    const out = execFileSync('node', [SCANNER, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return { exit: 0, out };
  } catch (e) {
    return { exit: e.status == null ? 2 : e.status, out: e.stdout || '' };
  }
}

function main() {
  const failures = [];

  // (a) per-rule fixture invariant: every rule has >=1 positive + >=1 negative fixture dir
  const spec = JSON.parse(fs.readFileSync(SPEC, 'utf8'));
  const positiveDir = path.join(CORPUS, 'positive');
  const negativeDir = path.join(CORPUS, 'negative');

  function fixtureCounts(rootDir) {
    const counts = {};
    const walkDir = (d) => {
      for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
        // Skip the corpus root's own .git (none exists) and DS_Store; do NOT
        // skip nested .git dirs — GH-1 fixtures deliberately live at
        // gh1/.git/config.
        if (d === rootDir && (ent.name === '.git' || ent.name === '.DS_Store')) continue;
        if (ent.name === '.DS_Store') continue;
        const full = path.join(d, ent.name);
        if (ent.isDirectory()) walkDir(full);
        else {
          // map fixture file -> rule. Priority: dir name match, then filename.
          const rel = path.relative(rootDir, full);
          const dirPart = rel.split(path.sep)[0];
          let ruleId = null;
          if (/^gh1/.test(dirPart)) ruleId = 'GH-1';
          else if (/^harness-shaped/.test(dirPart)) ruleId = 'INJ-CONFIG';
          else if (/^inj-path/.test(dirPart)) ruleId = 'INJ-PATH';
          else if (dirPart === 'templates') ruleId = 'INJ-TEMPLATE';
          else if (/^inj-symlink/.test(dirPart)) ruleId = 'INJ-SYMLINK';
          else if (/^beacon-1/.test(ent.name)) ruleId = 'BEACON-1';
          else if (ent.name === 'opencode.json') ruleId = 'INJ-CONFIG';
          else if (/^inj-[a-z-]+\./.test(ent.name)) ruleId = 'INJ-' + ent.name.slice(4).split('.')[0].toUpperCase();
          if (ruleId) counts[ruleId] = (counts[ruleId] || 0) + 1;
        }
      }
    };
    walkDir(rootDir);
    return counts;
  }

  const pos = fixtureCounts(positiveDir);
  const neg = fixtureCounts(negativeDir);
  for (const rule of spec.rules) {
    if (!(rule.id in pos) || pos[rule.id] < 1) failures.push(`rule ${rule.id}: no positive fixture (invariant a)`);
    if (!(rule.id in neg) || neg[rule.id] < 1) failures.push(`rule ${rule.id}: no negative fixture (invariant a)`);
  }

  // (b) positive-only scan exits 1
  const posScan = run(['--dir', positiveDir, '--spec', SPEC]);
  if (posScan.exit !== 1) failures.push(`positive-only scan: expected exit 1, got ${posScan.exit}`);

  // (c) negative-only scan exits 0
  const negScan = run(['--dir', negativeDir, '--spec', SPEC]);
  if (negScan.exit !== 0) failures.push(`negative-only scan: expected exit 0, got ${negScan.exit} — ${negScan.out.slice(0, 200)}`);

  // (d) determinism: two corpus-root runs byte-identical, and match the frozen baseline if present
  const run1 = run(['--dir', CORPUS, '--spec', SPEC, '--json']);
  const run2 = run(['--dir', CORPUS, '--spec', SPEC, '--json']);
  if (run1.out !== run2.out) failures.push('corpus-root scan: nondeterministic output across two runs');
  // (e) drift gate (§1.1, round-table 2026-09-08): scanner + spec hashes are
  // pinned in the baseline; unreviewed drift fails the gate. Fields absent in
  // older baselines are skipped (backward compat); present-but-stale fails.
  {
    const crypto = require('crypto');
    const sha16 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 16);
    let baselineForDrift = null;
    if (fs.existsSync(BASELINE)) {
      try { baselineForDrift = JSON.parse(fs.readFileSync(BASELINE, 'utf8')); } catch (e) { /* handled below */ }
    }
    if (baselineForDrift) {
      if (baselineForDrift.scanner_sha256_prefix && baselineForDrift.scanner_sha256_prefix !== sha16(SCANNER)) {
        failures.push(
          `drift without human-reviewed re-baseline: scanner sha ${sha16(SCANNER)} != pinned ${baselineForDrift.scanner_sha256_prefix} (re-pin via reviewed regen)`
        );
      }
      if (baselineForDrift.spec_sha256_prefix && baselineForDrift.spec_sha256_prefix !== sha16(SPEC)) {
        failures.push(
          `drift without human-reviewed re-baseline: spec sha ${sha16(SPEC)} != pinned ${baselineForDrift.spec_sha256_prefix} (re-pin via reviewed regen)`
        );
      }
    }
  }
  if (fs.existsSync(BASELINE)) {
    const baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
    const cur = JSON.parse(run1.out);
    // INJ-SYMLINK details embed the OS-resolved symlink target
    // (/private/etc/passwd on macOS firmlink vs /etc/passwd on Linux vs
    // <unresolvable> on Windows) — environment-dependent by construction,
    // so cross-environment comparison keys on rule|path|line only. The
    // platform-local value is still covered by the byte-identical double-run
    // determinism check above.
    const key = (f) =>
      f.rule === 'INJ-SYMLINK'
        ? JSON.stringify([f.rule, f.path, f.line || 0])
        : JSON.stringify([f.rule, f.path, f.line || 0, f.detail.slice(0, 80)]);
    // Order-insensitive set comparison: readdir order is filesystem-dependent
    // (APFS vs ext4 vs NTFS), so sequence equality would fail honest clones.
    const curKeys = cur.findings.map(key).map((k) => JSON.stringify(k)).sort();
    const baseKeys = baseline.findings.map(key).map((k) => JSON.stringify(k)).sort();
    if (JSON.stringify(curKeys) !== JSON.stringify(baseKeys)) {
      const curSet = new Set(curKeys);
      const baseSet = new Set(baseKeys);
      const onlyCur = curKeys.filter((k) => !baseSet.has(k)).slice(0, 5);
      const onlyBase = baseKeys.filter((k) => !curSet.has(k)).slice(0, 5);
      failures.push(
        'corpus-root scan: findings differ from frozen baseline-2026-08-10.json' +
        ` (only-in-current[${onlyCur.length}]: ${onlyCur.join(' | ') || '—'}` +
        `; only-in-baseline[${onlyBase.length}]: ${onlyBase.join(' | ') || '—'})`
      );
    }
  }

  // (f) legacy-pattern corpus hygiene (03b DF-6)
  {
    const hygiene = checkCorpusHygiene(ROOT);
    for (const v of hygiene.violations) {
      failures.push(`corpus hygiene [${v.rule}] ${v.file}:${v.line} — ${v.message}`);
    }
  }

  if (failures.length) {
    console.error('CORPUS INVARIANTS FAILED:');
    for (const f of failures) console.error('  - ' + f);
    process.exitCode = 1;
  } else {
    // BLIND REVIEW 2026-10-12: this was a HARDCODED string reporting "pos=1, neg=0" whatever the
    // real counts were — a summary that claimed specific numbers it never computed. It is the same
    // false-assurance class as the corpus findings drift itself: a confident, specific, wrong
    // number. It now reports the measured counts, so a reader can tell 14 detections from 1.
    let posCount = -1;
    try {
      const frozen = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
      posCount = (frozen.findings || []).length;
    } catch { posCount = -1; }
    // The negative scan already ran at line 93 into negScan; reuse it rather than inventing a name.
    const negCount = negScan && negScan.exit === 0 ? 0 : -1;
    const detail = posCount >= 0
      ? `pos=${posCount} findings match the frozen baseline, neg=${negCount >= 0 ? negCount + ' findings' : 'n/a'}`
      : 'baseline unavailable — counts not verified';
    console.log(`corpus invariants OK: all rules have pos+neg fixtures; ${detail}; deterministic.`);
  }
}

main();
