#!/usr/bin/env node
/**
 * synthetic_panel_check.js — mechanical gate for /synthetic-consumers.
 *
 * WHY THIS EXISTS. The skill's guardrails are prose: label the output unvalidated, never feed a
 * Decision Gate, never report subgroups, never hand-score. A report can violate every one of them and
 * still read well. This script checks the artifact, not the method.
 *
 * Invariants:
 *   - validation status is stated (unvalidated, or a real-data comparison with numbers)
 *   - the persona mix and the actual panel size are recorded
 *   - panels below the operational floor are labeled directional-only
 *   - the anchor sets and the mapper are named with a hash or version
 *   - the mapping provenance is recorded (embedding model, temperature, top_p)
 *   - an uncertainty interval accompanies every mean
 *   - no Decision Gate verdict appears in the report
 *   - no subgroup finding by gender, region or ethnicity appears
 *
 * STATED LIMITS: a green result means the report carries its caveats. It does not mean the anchors are
 * valid, the personas are representative, or the ranking predicts human demand. Nothing here can make a
 * synthetic panel into evidence.
 *
 * Usage: node synthetic_panel_check.js [--file <report.md>] [--json]
 * Exit codes: 0 conformant · 1 failures · 2 usage/IO error.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULT_FILE = 'artifacts/output/02-research/synthetic-panel.md';
const MIN_PANEL = 30;

function usage(msg) {
  if (msg) console.error(`[synthetic-check] ${msg}`);
  console.error('Usage: node synthetic_panel_check.js [--file <report.md>] [--json]');
  process.exit(2);
}

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') { flags.json = true; continue; }
    if (a === '--file') {
      flags.file = argv[++i];
      if (!flags.file) usage('--file needs a path');
      continue;
    }
    usage(`unexpected argument '${a}'`);
  }
  return flags;
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  const file = flags.file || DEFAULT_FILE;
  let text;
  try {
    text = fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
  } catch (err) {
    console.error(`[synthetic-check] cannot read '${file}': ${err.message}`);
    process.exit(2);
  }

  const failures = [];
  const warnings = [];
  const hasRealComparison = /\b(correlation attainment|KS similarity|test[- ]retest)\b/i.test(text)
    && /\b\d+(\.\d+)?%?\b/.test(text)
    && /\breal (data|panel|survey)/i.test(text);

  // Validation status.
  if (!/unvalidated screen/i.test(text) && !hasRealComparison) {
    failures.push('validation status: neither "unvalidated screen" nor a real-data comparison is stated');
  }
  if (hasRealComparison && !/assumption|skill threshold|not paper-backed/i.test(text)) {
    warnings.push('real-data comparison present but no threshold-assumption note — the paper establishes no pass/fail threshold');
  }

  // Persona mix and panel size.
  if (!/persona mix/i.test(text)) failures.push('personas: no "persona mix" recorded');
  const sizeMatch = text.match(/\b(?:n|N|panel(?: size)?)\s*[=:]\s*(\d+)/);
  if (!sizeMatch) {
    failures.push('sample: no panel size recorded');
  } else {
    const n = Number(sizeMatch[1]);
    if (n < MIN_PANEL && !/directional[- ]only/i.test(text)) {
      failures.push(`sample: panel of ${n} is below the ${MIN_PANEL} floor and is not labeled directional-only`);
    }
  }

  // Anchors and mapper.
  if (!/anchor/i.test(text)) failures.push('anchors: no anchor set recorded');
  if (!/ssr_map\.js/.test(text)) failures.push('mapper: report does not name ssr_map.js');
  if (!/(sha-?256|hash)/i.test(text)) warnings.push('mapper: no anchor or mapper hash recorded — two runs are not comparable');

  // Provenance.
  if (!/embedding model/i.test(text)) failures.push('provenance: no embedding model recorded');
  if (!/temperature/i.test(text)) failures.push('provenance: no generation temperature recorded');
  if (!/top[_-]?p/i.test(text)) warnings.push('provenance: top_p not recorded (the paper used 0.9)');

  // Uncertainty.
  if (!/(95%|interval|CI\b|bootstrap)/i.test(text)) {
    failures.push('uncertainty: no interval accompanies the mean — a point estimate at small n is not reportable');
  }

  // Gate token.
  if (/\[(VERDICT|SYNTHESIS):/i.test(text)) {
    failures.push('gate: a Decision Gate verdict appears in a synthetic report — this artifact may never carry one');
  }

  // Subgroup claims.
  const subgroupHeading = /^#{1,6}\s*.*\b(gender|region|ethnicity)\b.*$/im;
  if (subgroupHeading.test(text) && !/not reported|prohibited|not replicated/i.test(text)) {
    failures.push('subgroups: a gender/region/ethnicity section appears — the paper did not replicate those patterns');
  }

  // Demand-evidence claim.
  if (/\b(proves?|validates?|confirms?)\b[^.\n]{0,40}\b(demand|purchase intent|willingness to pay)\b/i.test(text)) {
    failures.push('evidence: report claims to prove demand — a synthetic panel is a hypothesis, never demand evidence');
  }

  if (flags.json) {
    console.log(JSON.stringify({ file, failures, warnings, pass: failures.length === 0 }, null, 2));
  } else {
    for (const w of warnings) console.error(`warn  ${w}`);
    for (const f of failures) console.error(`FAIL  ${f}`);
    console.error(failures.length === 0
      ? '[synthetic-check] PASS — report carries its caveats. The ranking is still a hypothesis, not demand.'
      : `[synthetic-check] ${failures.length} failure(s) in ${file}`);
  }
  process.exit(failures.length === 0 ? 0 : 1);
}

main();
