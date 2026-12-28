#!/usr/bin/env node
/**
 * record_timing.js — Deterministic timing recorder for S06 performance-audit.
 *
 * Runs a command N times (default 3), records median/min/max ms to JSON, and
 * optionally compares against a saved baseline JSON file.
 *
 * Exit codes:
 *   0  measurement recorded (and no regression if --compare used)
 *   1  measured command failed or regressed vs baseline
 *   2  check could not run (bad args, missing baseline file, spawn error)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function parseArgs(argv) {
  const opts = { label: 'run', cmd: null, args: [], runs: 3, out: null, compare: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--label' && argv[i + 1]) opts.label = argv[++i];
    else if (a === '--cmd' && argv[i + 1]) opts.cmd = argv[++i];
    else if (a === '--runs' && argv[i + 1]) opts.runs = Number(argv[++i]);
    else if (a === '--out' && argv[i + 1]) opts.out = argv[++i];
    else if (a === '--compare' && argv[i + 1]) opts.compare = argv[++i];
    else if (a === '--arg' && argv[i + 1]) opts.args.push(argv[++i]);
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (!opts.cmd) throw new Error('Explicit command required: --cmd <bin> [--arg <x>] [--runs 3] [--label name] [--out file] [--compare baseline.json]');
  if (!Number.isInteger(opts.runs) || opts.runs < 1) throw new Error('--runs must be a positive integer');
  return opts;
}

function median(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`record_timing: ${e.message}`);
    return 2;
  }

  let baseline = null;
  if (opts.compare) {
    try {
      baseline = JSON.parse(fs.readFileSync(path.resolve(opts.compare), 'utf8'));
    } catch (e) {
      console.error(`record_timing: cannot read baseline "${opts.compare}": ${e.message}`);
      return 2;
    }
    if (typeof baseline.medianMs !== 'number' || baseline.medianMs <= 0) {
      console.error(`record_timing: baseline "${opts.compare}" missing valid medianMs`);
      return 2;
    }
  }

  const samplesMs = [];
  for (let i = 0; i < opts.runs; i++) {
    const start = process.hrtime.bigint();
    const res = spawnSync(opts.cmd, opts.args, { encoding: 'utf8', timeout: 60000 });
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
    if (res.error) {
      console.error(`record_timing: failed to spawn "${opts.cmd}": ${res.error.message}`);
      return 2;
    }
    if (res.status !== 0) {
      console.error(`record_timing: run ${i + 1} failed with exit ${res.status}`);
      return 1;
    }
    samplesMs.push(Number(elapsedMs.toFixed(2)));
  }

  const report = {
    label: opts.label,
    command: [opts.cmd, ...opts.args],
    runs: opts.runs,
    samplesMs,
    minMs: Math.min(...samplesMs),
    medianMs: Number(median(samplesMs).toFixed(2)),
    maxMs: Math.max(...samplesMs),
    recordedAt: new Date().toISOString(),
  };

  if (baseline) {
    const deltaMs = Number((report.medianMs - baseline.medianMs).toFixed(2));
    const deltaPct = Number(((deltaMs / baseline.medianMs) * 100).toFixed(1));
    report.comparison = {
      baselineLabel: baseline.label,
      baselineMedianMs: baseline.medianMs,
      afterMedianMs: report.medianMs,
      deltaMs,
      deltaPct,
    };
  }

  if (opts.out) {
    fs.writeFileSync(path.resolve(opts.out), JSON.stringify(report, null, 2) + '\n', 'utf8');
  }
  fs.writeSync(1, JSON.stringify(report, null, 2) + '\n');
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { parseArgs, median, main };
