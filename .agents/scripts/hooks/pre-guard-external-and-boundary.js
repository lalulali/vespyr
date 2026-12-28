#!/usr/bin/env node
'use strict';
/**
 * pre:guard:external-and-boundary (S03) — PreToolUse blocking guard.
 *
 * Blocks:
 *   1. Edit/Write targeting paths outside the workspace root (resolves symlinks
 *      on the nearest existing parent directory).
 *   2. Bash commands installing external skills outside the reviewed flow.
 *
 * Exit 2 blocks; internal errors fail closed (exit 2).
 */
const fs = require('fs');
const path = require('path');
const h = require('./lib');

const EXTERNAL_INSTALL_PATTERNS = [
  { re: /\bnpx\s+(?:-y\s+)?skills\s+(?:add|install)\b/i, why: 'unreviewed npx skills install' },
  { re: /\b(?:curl|wget)\b[^\n|]{0,300}\|\s*(?:sudo\s+)?(?:ba|z|da|k)?sh\b[^\n]*\.agents\/skills/i, why: 'piped download targeting .agents/skills' },
  { re: /\bgit\s+clone\b[^\n]*\.agents\/skills/i, why: 'direct git clone into .agents/skills' },
  { re: /\bvespyr\s+(?:init|update)\b[^\n]*--external-skills\b/i, why: 'external-skill install flag requires explicit approval' },
];

function realpathNearestExisting(targetPath) {
  let current = path.resolve(targetPath);
  const missing = [];
  for (;;) {
    try {
      const resolved = fs.realpathSync(current);
      return missing.length === 0 ? resolved : path.join(resolved, ...missing.reverse());
    } catch (e) {
      if (e && e.code === 'ENOENT') {
        const parent = path.dirname(current);
        if (parent === current) return path.resolve(targetPath);
        missing.push(path.basename(current));
        current = parent;
        continue;
      }
      throw e;
    }
  }
}

function isInsideRoot(rootDir, targetPath) {
  const realRoot = fs.realpathSync(path.resolve(rootDir));
  const realTarget = realpathNearestExisting(path.resolve(rootDir, targetPath));
  const rel = path.relative(realRoot, realTarget);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

h.failClosed(() => {
  if (h.skip('pre:guard:external-and-boundary')) return;
  const input = h.readInput();
  const tool = h.normalizeTool(input);
  const root = h.rootOf(input);

  if (tool === 'Edit' || tool === 'Write') {
    const rawPath = h.filePathOf(input);
    if (!rawPath) return;
    if (!isInsideRoot(root, rawPath)) {
      h.block(
        `[VESPYR-BOUNDARY] Blocked ${tool} outside workspace root: "${rawPath}" (root: "${path.resolve(root)}"). Obtain explicit owner approval first.`,
      );
    }
    return;
  }

  if (tool === 'Bash') {
    const cmd = h.commandOf(input);
    if (!cmd) return;
    const hit = EXTERNAL_INSTALL_PATTERNS.find((p) => p.re.test(cmd));
    if (hit) {
      h.block(
        `[VESPYR-EXTERNAL-SKILL] Blocked external-skill install command (${hit.why}). Run .agents/scripts/skill_ingestion_audit.js and obtain explicit owner approval first.`,
      );
    }
  }
});
