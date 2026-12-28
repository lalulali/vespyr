#!/usr/bin/env node
/**
 * design_checks.js — Deterministic source checks for S05 design-polish.
 *
 * Input: explicit file or directory path (--path <target>).
 * Checks source files only (HTML/CSS/JS/TS/JSX/TSX). Rendered checks (scrollWidth,
 * visual screenshots, frame rate) require Playwright via verification-harness.
 *
 * No network, no installs, no writes.
 * Exit codes:
 *   0  no findings
 *   1  findings detected
 *   2  check could not run (bad args, missing path, zero scannable files)
 */
'use strict';

const fs = require('fs');
const path = require('path');

const SCAN_EXT = new Set(['.html', '.htm', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx']);
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function parseArgs(argv) {
  const opts = { target: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--path' && argv[i + 1]) opts.target = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (!opts.target) throw new Error('Explicit path required: --path <file-or-dir> [--json]');
  return opts;
}

function collectFiles(target) {
  const resolved = path.resolve(target);
  if (!fs.existsSync(resolved)) throw new Error(`Target path not found: ${resolved}`);
  const stat = fs.statSync(resolved);
  if (stat.isFile()) return [resolved];
  if (!stat.isDirectory()) throw new Error(`Unsupported target: ${resolved}`);
  const files = [];
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === 'node_modules' || ent.name === '.git') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile() && SCAN_EXT.has(path.extname(ent.name).toLowerCase())) files.push(full);
    }
  };
  walk(resolved);
  return files.sort();
}

function checkFile(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const lines = text.split(/\r?\n/);
  const ext = path.extname(filePath).toLowerCase();
  const isHtml = ext === '.html' || ext === '.htm';
  const findings = [];
  const add = (line, ruleId, message) => findings.push({ file: filePath, line, ruleId, message });

  let dialogDepth = 0;
  const skeletonPatterns = new Set();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const n = i + 1;

    if (/\b100vh\b|\bh-screen\b/.test(line)) {
      add(n, 'VH_UNIT', 'Uses 100vh or h-screen; prefer svh so mobile browser chrome does not shift layout.');
    }
    if (/(?:outline-none|outline\s*:\s*none|outline\s*:\s*0)/i.test(line) && !/focus-visible/i.test(text)) {
      add(n, 'FOCUS_RING_SUPPRESSED', 'Suppresses outline without a visible focus-visible ring in the file.');
    }
    if (/\btransition-all\b/.test(line)) {
      add(n, 'LAYOUT_MOTION', 'Uses transition-all; animate compositor-only transform/opacity instead.');
    }
    if (/\b(?:font-thin|font-extralight)\b|font-weight\s*:\s*(?:100|200)\b/i.test(line)) {
      add(n, 'THIN_SMALL_TEXT', 'Uses ultra-thin font weight (100/200); keep small text legible (>= 400).');
    }
    if (/\bborder-l-(?:[248]|\[)|\bborder-left\s*:\s*[2-9]px\s+solid\s+(?!transparent\b|none\b)/i.test(line)) {
      add(n, 'COLORED_LEFT_BORDER', 'Uses thick coloured left border; prefer plain border, spacing, or a label.');
    }
    if (/box-shadow\s*:[^;]*(?:rgba\(\s*0\s*,\s*0\s*,\s*0|#000\b|\bgray\b|\bgrey\b)/i.test(line)) {
      add(n, 'GREY_SHADOW', 'Uses neutral grey/black box-shadow; tint shadows with the surface hue on coloured backgrounds.');
    }
    if (/(?:min-)?width\s*:\s*([4-9]\d\d|\d{4,})px\b/i.test(line)) {
      add(n, 'FIXED_WIDE_WIDTH', 'Fixed width > 375px can cause horizontal overflow on phone viewports.');
    }
    if (isHtml && /<img\b/i.test(line) && !/\b(?:width|height)=|aspect-/i.test(line)) {
      add(n, 'UNRESERVED_IMAGE', 'Image element lacks width/height or aspect ratio reservation (layout shift risk).');
    }
    if (isHtml && /<(?:button|a|span|li)\b[^>]*>[^<]*/i.test(line) && EMOJI_RE.test(line)) {
      add(n, 'EMOJI_ICON', 'Emoji glyph used inside UI control/list; use plain labels, dots, or a consistent icon set.');
    }

    const skelMatches = line.match(/\bskeleton-[a-z0-9-]+/gi);
    if (skelMatches) for (const m of skelMatches) skeletonPatterns.add(m.toLowerCase());

    const opens = (line.match(/<dialog\b|role=["']dialog["']/gi) || []).length;
    const closes = (line.match(/<\/dialog\s*>/gi) || []).length;
    if (opens > 0) {
      if (dialogDepth > 0 || opens > 1) {
        add(n, 'NESTED_MODAL', 'Nested modal/dialog detected; replace with one step, a page, or inline edit.');
      }
      dialogDepth += opens;
    }
    if (closes > 0) dialogDepth = Math.max(0, dialogDepth - closes);
  }

  if (isHtml && /<html\b|<!doctype/i.test(text)) {
    if (!/<title\b[^>]*>[^<]+<\/title>/i.test(text)) {
      add(1, 'MISSING_TITLE', 'Document is missing a non-empty <title> element.');
    }
    if (!/property=["']og:image["']/i.test(text)) {
      add(1, 'MISSING_META_IMAGE', 'Document is missing an og:image preview meta tag.');
    }
  }

  if (skeletonPatterns.size > 1) {
    add(1, 'MULTIPLE_SKELETON_PATTERNS', `Found ${skeletonPatterns.size} skeleton patterns (${[...skeletonPatterns].join(', ')}); standardize on one pattern.`);
  }

  return findings;
}

function runChecks(opts) {
  const files = collectFiles(opts.target);
  if (files.length === 0) throw new Error(`No scannable UI files found under ${path.resolve(opts.target)}`);
  const findings = files.flatMap(checkFile);
  return {
    scope: 'source',
    note: 'Static source checks only; rendered overflow/screenshots/fps require browser verification (S10).',
    filesScanned: files.length,
    findingCount: findings.length,
    findings,
  };
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`design_checks: ${e.message}`);
    return 2;
  }
  let report;
  try {
    report = runChecks(opts);
  } catch (e) {
    console.error(`design_checks: ${e.message}`);
    return 2;
  }
  if (opts.json) {
    fs.writeSync(1, JSON.stringify(report, null, 2) + '\n');
  } else {
    for (const f of report.findings) {
      console.log(`${f.file}:${f.line} [${f.ruleId}] ${f.message}`);
    }
    console.log(`design_checks (${report.scope}): ${report.filesScanned} file(s), ${report.findingCount} finding(s). ${report.note}`);
  }
  return report.findingCount === 0 ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { parseArgs, collectFiles, checkFile, runChecks, main };
