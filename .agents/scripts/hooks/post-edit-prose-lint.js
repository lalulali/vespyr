#!/usr/bin/env node
'use strict';
/**
 * post:edit:prose-lint (S03) — PostToolUse report-only prose lint hook.
 *
 * Runs /humanize prose_linter.js on edited prose files (.md, .mdx, .txt) and
 * emits findings as additional context. Never blocks — even under
 * VESPYR_HOOK_PROFILE=strict (matching Orwell Rule 6: the linter reports; it
 * does not force a rewrite).
 *
 * If prose_linter.js exits 2 (cannot run), reports the error loudly as
 * additional context instead of reporting a pass. Internal hook crashes still
 * exit 2 via h.failClosed.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const h = require('./lib');

const PROSE_EXT = new Set(['.md', '.mdx', '.txt']);
const SKIP_SEGMENTS = new Set(['node_modules', '.git']);
const DEFAULT_LINTER = path.resolve(__dirname, '..', '..', 'skills', 'humanize', 'scripts', 'prose_linter.js');

function shouldLint(root, targetPath) {
  if (!PROSE_EXT.has(path.extname(targetPath).toLowerCase())) return false;
  if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) return false;
  const rel = path.relative(path.resolve(root), path.resolve(targetPath));
  if (rel.startsWith('..') || path.isAbsolute(rel)) return false;
  const parts = rel.split(path.sep);
  if (parts.some((p) => SKIP_SEGMENTS.has(p))) return false;
  return true;
}

h.failClosed(() => {
  if (h.skip('post:edit:prose-lint')) return;
  const input = h.readInput();
  const tool = h.normalizeTool(input);
  if (tool !== 'Edit' && tool !== 'Write') return;
  const root = h.rootOf(input);
  const rawPath = h.filePathOf(input);
  if (!rawPath) return;
  const target = path.resolve(root, rawPath);
  if (!shouldLint(root, target)) return;

  const linter = fs.existsSync(path.join(root, '.agents/skills/humanize/scripts/prose_linter.js'))
    ? path.join(root, '.agents/skills/humanize/scripts/prose_linter.js')
    : DEFAULT_LINTER;

  if (!fs.existsSync(linter)) {
    h.context(`[VESPYR-PROSE-LINT] ERROR: prose_linter.js not found at "${linter}". Check did not run.`);
    return;
  }

  const res = spawnSync(process.execPath, [linter, '--file', target, '--json'], {
    cwd: root,
    encoding: 'utf8',
    timeout: 10000,
  });

  if (res.error) {
    h.context(`[VESPYR-PROSE-LINT] ERROR: could not execute prose_linter.js (${res.error.message}). Check did not run.`);
    return;
  }

  if (res.status === 0) return;

  if (res.status === 1) {
    let parsed = null;
    try {
      parsed = JSON.parse(res.stdout || '');
    } catch {
      parsed = null;
    }
    if (parsed && (Array.isArray(parsed.errors) || Array.isArray(parsed.warnings))) {
      const errors = parsed.errors || [];
      const warnings = parsed.warnings || [];
      const lines = [
        `[VESPYR-PROSE-LINT] Report-only findings for ${rawPath} (errors=${errors.length}, warnings=${warnings.length}; Orwell Rule 6: keep with a one-line note if a rewrite reads worse):`,
        ...errors.map((e) => `  - ERROR: ${e}`),
        ...warnings.map((w) => `  - WARN: ${w}`),
      ];
      h.context(lines.join('\n'));
      return;
    }
    h.context(`[VESPYR-PROSE-LINT] Report-only findings for ${rawPath}:\n${(res.stdout || res.stderr || '').trim().slice(0, 600)}`);
    return;
  }

  const errDetail = (res.stderr || res.stdout || '').trim().slice(0, 300);
  h.context(`[VESPYR-PROSE-LINT] ERROR (exit ${res.status}): prose_linter.js failed on ${rawPath}${errDetail ? ` (${errDetail})` : ''}. Check did not run.`);
});
