#!/usr/bin/env node
/**
 * gate_preflight.js — read-only batch of the mechanical design gates.
 *
 * The gate scripts stay authoritative: this wrapper runs the SAME commands with
 * the SAME flags and reports every failure in one pass. It changes only HOW the
 * results are delivered — one invocation instead of fail → guess → rerun.
 *
 * Measured need (2026-11-19 design session): prototype_collab_gate failed,
 * the agent guessed a hash fix, failed again, probed usage (exit 2), read the
 * gate source twice, then found the field. Batch reporting plus Fix hints in
 * the gate removes the discovery cycle without weakening any check.
 *
 * Read-only by construction: every subcommand below is a `verify` / `check`.
 * `spec_parity.js baseline stamp` (which writes) is NEVER called. No cache,
 * no state, no side effects beyond the gates' own stdout.
 *
 * Usage:
 *   node .agents/scripts/gate_preflight.js [--root DIR] [--track static-html|nextjs-component]
 *     [--prototype FILE] [--record FILE] [--scope handoff|r1-evidence]
 *     [--design FILE] [--requirements FILE] [--user-stories FILE]
 *     [--inventory FILE] [--report FILE] [--mode create|reverse] [--json]
 *   node .agents/scripts/gate_preflight.js --help
 *
 * Exit 0 = every run gate passed. 1 = at least one failed. 2 = usage error.
 * Skipped gates (no prototype in scope) do not affect the exit code.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DEFAULTS = {
  record: 'artifacts/output/03-strategy/prototype-collaboration.md',
  design: 'artifacts/output/03-strategy/design.md',
  requirements: 'artifacts/output/03-strategy/requirements.md',
  userStories: 'artifacts/output/03-strategy/user-stories.md',
  inventory: 'artifacts/output/03-strategy/prototype-inventory.md',
  report: 'artifacts/output/03-strategy/parity-report.md',
  scope: 'handoff',
  mode: 'create',
};

const GATE_FILES = {
  shadcn: 'shadcn_gate.js',
  prototype: 'prototype_collab_gate.js',
  antiGeneric: 'anti_generic_check.js',
  template: 'template_conformance.js',
  parity: 'spec_parity.js',
};

const PROBLEM_KEY = {
  shadcn: 'problems',
  prototype: 'problems',
  antiGeneric: 'failures',
  template: 'failures',
  parity: 'violations',
};

const BOOLEAN_FLAGS = new Set(['json', 'help']);
const VALUE_FLAGS = new Set([
  'root', 'track', 'prototype', 'record', 'scope',
  'design', 'requirements', 'user-stories', 'inventory', 'report', 'mode',
]);

function parseArgs(argv) {
  const args = { _errors: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '-h' || (i === 0 && a === 'help')) {
      args.help = true;
      continue;
    }
    if (!a.startsWith('--')) {
      args._errors.push(`unexpected argument: ${a}`);
      continue;
    }
    const key = a.slice(2);
    if (BOOLEAN_FLAGS.has(key)) {
      args[key] = true;
      continue;
    }
    if (!VALUE_FLAGS.has(key)) {
      args._errors.push(`unknown flag: ${a}`);
      continue;
    }
    const next = argv[i + 1];
    if (next === undefined || next === '-h' || next.startsWith('--')) {
      args._errors.push(`missing value for ${a}`);
      continue;
    }
    if (key === 'user-stories') args.userStories = next;
    else args[key] = next;
    i += 1;
  }
  return args;
}

function helpText() {
  return [
    'gate_preflight.js — run all mechanical design gates once, report all failures together.',
    '',
    'Usage:',
    '  node .agents/scripts/gate_preflight.js [--root DIR] [--track static-html|nextjs-component]',
    '    [--prototype FILE] [--record FILE] [--scope handoff|r1-evidence]',
    '    [--design FILE] [--requirements FILE] [--user-stories FILE]',
    '    [--inventory FILE] [--report FILE] [--mode create|reverse] [--json]',
    '  node .agents/scripts/gate_preflight.js --help',
    '',
    'Gates run: shadcn_gate verify, prototype_collab_gate verify (only when --prototype is given),',
    'anti_generic_check check, template_conformance check, spec_parity check.',
    'Read-only: no stamp, no writes, no cache. Each gate remains authoritative.',
    '',
    'Exit 0 = all run gates passed. 1 = a gate failed. 2 = usage error.',
  ].join('\n');
}

function extractProblems(gate, parsed) {
  if (!parsed || typeof parsed !== 'object') return [];
  const key = PROBLEM_KEY[gate];
  const value = key ? parsed[key] : null;
  if (Array.isArray(value)) return value.map((v) => String(v));
  if (parsed.ok === false && parsed.reason) return [String(parsed.reason)];
  return [];
}

function runGate(gate, file, extra, root) {
  const argv = [path.join(__dirname, file), ...extra, '--json'];
  const r = spawnSync(process.execPath, argv, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  const out = r.stdout || '';
  const text = `${out}${r.stderr || ''}`;
  let parsed = null;
  try {
    const start = out.indexOf('{');
    if (start >= 0) parsed = JSON.parse(out.slice(start, out.lastIndexOf('}') + 1));
  } catch (_) { /* fall through to raw output */ }
  const problems = extractProblems(gate, parsed);
  if (!problems.length && r.status !== 0) {
    problems.push(`${gate}: exit ${r.status} — ${text.trim().slice(0, 400)}`);
  }
  return {
    gate,
    ok: r.status === 0 && problems.length === 0,
    exit: r.status,
    problems,
    command: `node .agents/scripts/${file} ${extra.join(' ')} --json`,
  };
}

function skipped(gate, reason) {
  return { gate, ok: true, skipped: true, reason, problems: [], exit: null, command: null };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(helpText());
    process.exit(0);
  }
  if (args._errors.length > 0) {
    for (const err of args._errors) console.error(err);
    process.exit(2);
  }
  const root = path.resolve(args.root || process.cwd());
  const track = args.track;
  if (track !== undefined && track !== 'static-html' && track !== 'nextjs-component') {
    console.error(`--track must be static-html or nextjs-component, got "${track}"`);
    process.exit(2);
  }
  if (args.scope !== undefined && args.scope !== 'handoff' && args.scope !== 'r1-evidence') {
    console.error(`--scope must be handoff or r1-evidence, got "${args.scope}"`);
    process.exit(2);
  }
  if (args.mode !== undefined && args.mode !== 'create' && args.mode !== 'reverse') {
    console.error(`--mode must be create or reverse, got "${args.mode}"`);
    process.exit(2);
  }
  const prototype = args.prototype;
  if (prototype && track !== 'static-html' && track !== 'nextjs-component') {
    console.error('--prototype requires --track static-html|nextjs-component');
    process.exit(2);
  }

  const results = [];
  if (prototype) {
    results.push(runGate('shadcn', GATE_FILES.shadcn,
      ['verify', '--track', track, '--prototype', prototype, '--root', root], root));
    results.push(runGate('prototype', GATE_FILES.prototype,
      ['verify', '--record', args.record || DEFAULTS.record, '--track', track,
        '--prototype', prototype, '--scope', args.scope || DEFAULTS.scope, '--root', root], root));
  } else {
    results.push(skipped('shadcn', 'no --prototype supplied — prototype track gate not in scope'));
    results.push(skipped('prototype', 'no --prototype supplied — collaboration gate not in scope'));
  }

  results.push(runGate('antiGeneric', GATE_FILES.antiGeneric,
    ['check', '--design', args.design || DEFAULTS.design, '--root', root], root));
  results.push(runGate('template', GATE_FILES.template,
    ['check', '--requirements', args.requirements || DEFAULTS.requirements,
      '--user-stories', args.userStories || DEFAULTS.userStories,
      '--mode', args.mode || DEFAULTS.mode, '--root', root], root));
  results.push(runGate('parity', GATE_FILES.parity,
    ['check', '--inventory', args.inventory || DEFAULTS.inventory,
      '--requirements', args.requirements || DEFAULTS.requirements,
      '--report', args.report || DEFAULTS.report, '--root', root], root));

  const failed = results.filter((r) => !r.ok);
  const hasUsageError = results.some((r) => !r.skipped && r.exit === 2);
  const payload = { root, ok: failed.length === 0, failed: failed.length, results };
  if (args.json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`gate_preflight: ${results.length - failed.length}/${results.length} gate(s) passed`);
    for (const r of results) {
      if (r.skipped) {
        console.log(`  SKIP ${r.gate} — ${r.reason}`);
      } else if (r.ok) {
        console.log(`  PASS ${r.gate}`);
      } else {
        console.log(`  FAIL ${r.gate} (exit ${r.exit})`);
        for (const p of r.problems) console.log(`    - ${p}`);
      }
    }
    if (failed.length) {
      console.log(`\n${failed.length} gate(s) failed. Fix the lines above, then rerun the gate(s) — no gate was bypassed.`);
    }
  }
  process.exit(hasUsageError ? 2 : (failed.length ? 1 : 0));
}

if (require.main === module) main();
module.exports = { helpText, parseArgs, extractProblems, runGate, skipped };
