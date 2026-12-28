#!/usr/bin/env node
'use strict';
/**
 * stop:verify-edited-skills (S03) — Stop hook running S02 verify_skill_fixtures.js.
 *
 * Detects skills touched under .agents/skills/<name>/ (from input.edited_files
 * when provided, otherwise `git status --porcelain`), runs S02 once per skill,
 * and labels any skill lacking fixtures/ as UNVERIFIED (never a pass).
 *
 * Non-blocking by default; requests follow-up when any skill fails or is UNVERIFIED.
 * Internal crashes fail closed (exit 2) via h.failClosed.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const h = require('./lib');

const VERIFY_SCRIPT = path.resolve(__dirname, '..', 'verify_skill_fixtures.js');

function extractSkillNames(filePaths) {
  const names = new Set();
  for (const raw of filePaths) {
    const norm = String(raw || '').replace(/\\/g, '/');
    const m = norm.match(/(?:^|\/)\.agents\/skills\/([^/]+)\//);
    if (m && m[1]) names.add(m[1]);
  }
  return [...names].sort();
}

function detectEditedPaths(input, root) {
  if (Array.isArray(input.edited_files)) return input.edited_files;
  if (Array.isArray(input.editedFiles)) return input.editedFiles;
  const res = spawnSync('git', ['status', '--porcelain'], {
    cwd: root,
    encoding: 'utf8',
    timeout: 5000,
  });
  if (res.error || res.status !== 0) return null;
  return res.stdout
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.slice(3).trim().split(' -> ').pop().replace(/^"|"$/g, ''));
}

h.failClosed(() => {
  if (h.skip('stop:verify-edited-skills')) return;
  const input = h.readInput();
  const root = h.rootOf(input);
  const edited = detectEditedPaths(input, root);
  if (edited === null) {
    h.warn('[VESPYR-SKILL-VERIFY] UNVERIFIED: could not inspect edited paths (git status failed).');
    return;
  }
  const skills = extractSkillNames(edited);
  if (skills.length === 0) return;

  const runner = fs.existsSync(path.join(root, '.agents/scripts/verify_skill_fixtures.js'))
    ? path.join(root, '.agents/scripts/verify_skill_fixtures.js')
    : VERIFY_SCRIPT;

  const lines = [];
  let needsFollowUp = false;

  for (const name of skills) {
    const skillDir = path.join(root, '.agents', 'skills', name);
    if (!fs.existsSync(skillDir) || !fs.statSync(skillDir).isDirectory()) continue;
    const fixturesDir = path.join(skillDir, 'fixtures');
    if (!fs.existsSync(fixturesDir) || !fs.statSync(fixturesDir).isDirectory()) {
      lines.push(`[VESPYR-SKILL-VERIFY] UNVERIFIED ${name}: no fixtures/ directory.`);
      needsFollowUp = true;
      continue;
    }
    const res = spawnSync(process.execPath, [runner, '--skill', skillDir, '--json'], {
      cwd: root,
      encoding: 'utf8',
      timeout: 15000,
    });
    if (res.error) {
      lines.push(`[VESPYR-SKILL-VERIFY] ERROR ${name}: failed to run verify_skill_fixtures.js (${res.error.message}).`);
      needsFollowUp = true;
      continue;
    }
    if (res.status === 0) {
      lines.push(`[VESPYR-SKILL-VERIFY] PASS ${name}: all fixture checks passed.`);
    } else if (res.status === 1) {
      lines.push(`[VESPYR-SKILL-VERIFY] FAIL ${name}: fixture check(s) failed — follow-up required.`);
      needsFollowUp = true;
    } else {
      const detail = (res.stderr || res.stdout || '').trim().slice(0, 160);
      lines.push(`[VESPYR-SKILL-VERIFY] ERROR ${name}: runner exited ${res.status}${detail ? ` (${detail})` : ''}.`);
      needsFollowUp = true;
    }
  }

  if (lines.length === 0) return;
  if (needsFollowUp) {
    lines.push('[VESPYR-SKILL-VERIFY] Action required: fix failing checks or add fixtures before marking skill work done.');
  }
  h.context(lines.join('\n'));
});
