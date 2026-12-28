#!/usr/bin/env node
/**
 * video_check.js — Deterministic project-manifest & licence checker for S12.
 *
 * Checks:
 *   1. Script approved before render.
 *   2. Storyboard scenes present with durations summing to target durationSec.
 *   3. Every asset lists non-empty source and license (no UNLICENSED / TBD).
 *   4. Deterministic render hash computed from script + storyboard + render config.
 *   5. Optional --video <mp4>: checks ffprobe availability (fails closed exit 2 if missing).
 *
 * Exit codes: 0 pass, 1 findings/defects, 2 check could not run.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

function parseArgs(argv) {
  const opts = { project: null, video: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--project' && argv[i + 1]) opts.project = argv[++i];
    else if (a === '--video' && argv[i + 1]) opts.video = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (!opts.project) throw new Error('Explicit project required: --project <project.json> [--video <file.mp4>] [--json]');
  return opts;
}

function checkManifest(proj) {
  const findings = [];
  const add = (ruleId, message) => findings.push({ ruleId, message });

  if (!proj.script || !String(proj.script).trim()) add('MISSING_SCRIPT', 'Project is missing script text.');
  if (proj.scriptApproved !== true) add('SCRIPT_NOT_APPROVED', 'Script must be approved (scriptApproved: true) before rendering.');
  if (!proj.pipeline || !proj.pipelineReason) add('MISSING_PIPELINE_RATIONALE', 'Project must state pipeline and pipelineReason.');

  const scenes = Array.isArray(proj.storyboard) ? proj.storyboard : [];
  if (scenes.length === 0) add('MISSING_STORYBOARD', 'Project has no storyboard scenes.');
  const sceneSum = Number(scenes.reduce((s, x) => s + Number(x.durationSec || 0), 0).toFixed(2));
  const target = Number(proj.durationSec || 0);
  if (target <= 0) add('INVALID_DURATION', 'Project durationSec must be > 0.');
  else if (scenes.length > 0 && Math.abs(sceneSum - target) > 0.01) {
    add('DURATION_MISMATCH', `Storyboard duration (${sceneSum}s) does not match target durationSec (${target}s).`);
  }

  const assets = Array.isArray(proj.assets) ? proj.assets : [];
  for (const a of assets) {
    const name = a.name || '(unnamed asset)';
    if (!a.source || !String(a.source).trim()) add('MISSING_ASSET_SOURCE', `Asset "${name}" is missing source.`);
    const lic = String(a.license || '').trim();
    if (!lic || /^(tbd|todo|unknown|unlicensed)$/i.test(lic)) {
      add('UNLICENSED_ASSET', `Asset "${name}" lacks a valid license ("${lic || 'empty'}").`);
    }
  }

  if (proj.captionsRequired === true && !proj.captions) {
    add('MISSING_CAPTIONS', 'Captions are required but captions track is empty.');
  }

  const projectHash = crypto
    .createHash('sha256')
    .update(JSON.stringify({ script: proj.script, storyboard: scenes, render: proj.render || {}, durationSec: target }))
    .digest('hex');

  return {
    projectHash,
    durationSec: target,
    sceneDurationSumSec: sceneSum,
    assetCount: assets.length,
    findings,
  };
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`video_check: ${e.message}`);
    return 2;
  }

  let proj;
  try {
    proj = JSON.parse(fs.readFileSync(path.resolve(opts.project), 'utf8'));
  } catch (e) {
    console.error(`video_check: cannot read project "${opts.project}": ${e.message}`);
    return 2;
  }

  const result = checkManifest(proj);
  let videoChecked = false;
  if (opts.video) {
    const videoPath = path.resolve(opts.video);
    if (!fs.existsSync(videoPath)) {
      console.error(`video_check: video file not found: ${videoPath}`);
      return 2;
    }
    const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', videoPath], { encoding: 'utf8' });
    if (probe.error || probe.status !== 0) {
      console.error('video_check: ffprobe unavailable or failed; refusing to report MP4 verification pass.');
      return 2;
    }
    videoChecked = true;
    result.probedDurationSec = Number(Number(probe.stdout.trim()).toFixed(2));
    if (Math.abs(result.probedDurationSec - result.durationSec) > 0.25) {
      result.findings.push({
        ruleId: 'PROBED_DURATION_MISMATCH',
        message: `MP4 duration (${result.probedDurationSec}s) differs from target (${result.durationSec}s).`,
      });
    }
  }

  const report = {
    ...result,
    videoChecked,
    pass: result.findings.length === 0,
  };
  if (opts.json) {
    fs.writeSync(1, JSON.stringify(report, null, 2) + '\n');
  } else {
    for (const f of report.findings) console.log(`[${f.ruleId}] ${f.message}`);
    console.log(`video_check: ${report.pass ? 'PASS' : 'FAIL'} hash=${report.projectHash.slice(0, 12)} duration=${report.durationSec}s assets=${report.assetCount} videoChecked=${videoChecked}`);
  }
  return report.pass ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { parseArgs, checkManifest, main };
