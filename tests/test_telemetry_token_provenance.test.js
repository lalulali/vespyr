/**
 * tests/test_telemetry_token_provenance.test.js
 *
 * Token telemetry must not claim measurements it never took. Two failure modes
 * were observed in a real session:
 *   1. Artifact word count was written into `tokens` — 26,871 "tokens" for
 *      user-stories.md was a regex word/punctuation count, not model usage.
 *   2. A bare artifact name made path.join(OUTPUT_DIR, artifact) miss the file;
 *      estimateTokensFromFile returned 0, so telemetry reported `tokens: 0`
 *      instead of "unknown".
 *
 * These tests lock the honesty contract: unknown tokens stay null and are
 * labelled; artifact length is kept only as a diagnostic field.
 */

'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const ORCH = path.join(REPO, '.agents/scripts/orchestrator_state.js');
const ORCH_SOURCE = fs.readFileSync(ORCH, 'utf8');

function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orch-provenance-'));
  const out = path.join(dir, 'artifacts/output');
  fs.mkdirSync(path.join(out, '03-strategy'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'artifacts/memory'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'artifacts/memory/project-context.md'),
    '# Project\n\n<!-- memory -->\n'
  );
  fs.writeFileSync(
    path.join(out, 'pipeline-state.json'),
    JSON.stringify({
      current_phase: 'validation',
      phases: {}, artifacts: {}, history: [], change_requests: [],
      blockers: [], stories: {}, completed_phases: []
    }, null, 2)
  );
  fs.writeFileSync(
    path.join(out, '03-strategy/spec.md'),
    '# Spec\n\n' + 'word '.repeat(200) + '\n'
  );
  return dir;
}

function run(dir, args) {
  const r = spawnSync('node', [ORCH, 'complete', ...args], {
    encoding: 'utf8', cwd: dir, maxBuffer: 32 * 1024 * 1024
  });
  const text = `${r.stdout || ''}${r.stderr || ''}`;
  let result = null;
  for (const line of text.split('\n')) {
    try {
      const obj = JSON.parse(line);
      if (obj && obj.success === true) result = obj;
    } catch (_) { /* scorecard prose */ }
  }
  return { code: r.status, text, result };
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function lastNdjson(file) {
  if (!fs.existsSync(file)) return null;
  const lines = fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim());
  if (!lines.length) return null;
  return JSON.parse(lines[lines.length - 1]);
}

function invokeEvent(dir) {
  const file = path.join(dir, 'artifacts/telemetry', `events-${today()}.ndjson`);
  if (!fs.existsSync(file)) return null;
  const rows = fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim())
    .map((l) => JSON.parse(l))
    .filter((e) => e.type === 'agent_invoke');
  return rows.length ? rows[rows.length - 1] : null;
}

function lastSpan(dir) {
  return lastNdjson(path.join(dir, 'artifacts/telemetry', `spans-${today()}.ndjson`));
}

test('artifact word count is NOT reported as tokens; it is a named diagnostic', () => {
  const dir = sandbox();
  const r = run(dir, ['--agent', 'developer', '--artifact', '03-strategy/spec.md']);
  assert.equal(r.code, 0, r.text);
  assert.equal(r.result.tokens, null, 'unknown tokens must be null, never a word count');
  assert.equal(r.result.tokens_unknown, true);
  assert.equal(r.result.tokens_source, 'unavailable:no_native_usage');
  assert.equal(r.result.artifact_missing, false);
  assert.ok(r.result.artifact_token_estimate > 0, 'word count survives only as a diagnostic');

  const ev = invokeEvent(dir);
  assert.ok(ev, 'agent_invoke event written');
  assert.equal(ev.data.tokens, null);
  assert.equal(ev.data.tokens_unknown, true);
  assert.equal(ev.data.tokens_source, 'unavailable:no_native_usage');
  assert.equal(ev.data.artifact_missing, false);
  assert.ok(ev.data.artifact_token_estimate > 0);

  const span = lastSpan(dir);
  assert.ok(span, 'span written');
  assert.equal(span.usage.tokens_unknown, true);
  assert.equal(span.usage.tokens_source, 'unavailable:no_native_usage');
  assert.ok(span.usage.artifact_token_estimate > 0);

  const state = JSON.parse(fs.readFileSync(path.join(dir, 'artifacts/output/pipeline-state.json'), 'utf8'));
  const hist = state.history[state.history.length - 1];
  assert.equal(hist.tokens, null);
  assert.equal(hist.tokens_unknown, true);
  assert.equal(hist.tokens_source, 'unavailable:no_native_usage');
  assert.equal(hist.artifact_missing, false);
  assert.ok(hist.artifact_token_estimate > 0);
});

test('missing artifact records artifact_missing and tokens:null, never tokens:0', () => {
  const dir = sandbox();
  const r = run(dir, ['--agent', 'developer', '--artifact', 'spec.md']);
  assert.equal(r.code, 0, r.text);
  assert.equal(r.result.artifact_missing, true);
  assert.equal(r.result.tokens, null);
  assert.equal(r.result.tokens_unknown, true);
  assert.equal(r.result.tokens_source, 'unavailable:artifact_missing');
  assert.equal(r.result.artifact_token_estimate, null);

  const ev = invokeEvent(dir);
  assert.equal(ev.data.artifact_missing, true);
  assert.equal(ev.data.tokens, null);
  assert.equal(ev.data.tokens_unknown, true);
  assert.equal(ev.data.artifact_token_estimate, null);

  const span = lastSpan(dir);
  assert.equal(span.usage.artifact_missing, true);
  assert.equal(span.usage.tokens_unknown, true);
});

test('caller-supplied tokens keep their value and carry explicit provenance', () => {
  const dir = sandbox();
  const r = run(dir, [
    '--agent', 'developer', '--artifact', '03-strategy/spec.md',
    '--tokens', '123', '--duration-ms', '50'
  ]);
  assert.equal(r.code, 0, r.text);
  assert.equal(r.result.tokens, 123);
  assert.equal(r.result.tokens_unknown, false);
  assert.equal(r.result.tokens_source, 'caller-supplied');

  const ev = invokeEvent(dir);
  assert.equal(ev.data.tokens, 123);
  assert.equal(ev.data.tokens_unknown, false);
  assert.equal(ev.data.tokens_source, 'caller-supplied');

  const span = lastSpan(dir);
  assert.equal(span.usage.tokens_unknown, false);
  assert.equal(span.usage.tokens_source, 'caller-supplied');
});

test('source no longer labels caller-supplied numbers as exact', () => {
  assert.doesNotMatch(ORCH_SOURCE, /hasExact/);
  assert.match(ORCH_SOURCE, /callerSupplied/);
  assert.match(ORCH_SOURCE, /tokens_unknown: tokensUnknown/);
});

test('dry-run output includes token provenance and writes nothing', () => {
  const dir = sandbox();
  const statePath = path.join(dir, 'artifacts/output/pipeline-state.json');
  const before = fs.readFileSync(statePath, 'utf8');
  const sp = spawnSync('node', [ORCH, 'complete', '--agent', 'developer', '--artifact', '03-strategy/spec.md', '--dry-run'], {
    encoding: 'utf8', cwd: dir, maxBuffer: 32 * 1024 * 1024
  });
  assert.equal(sp.status, 0, sp.stderr);
  const dry = JSON.parse(sp.stdout);
  assert.equal(dry.dry_run, true);
  assert.equal(dry.tokens, null);
  assert.equal(dry.tokens_unknown, true);
  assert.equal(dry.tokens_source, 'unavailable:no_native_usage');
  assert.equal(dry.artifact_missing, false);
  assert.ok(dry.artifact_token_estimate > 0);
  assert.equal(fs.readFileSync(statePath, 'utf8'), before);
});

test('--tokens 0 is treated as unknown (tokens: null), never emitted as 0', () => {
  const dir = sandbox();
  const r = run(dir, ['--agent', 'developer', '--artifact', '03-strategy/spec.md', '--tokens', '0']);
  assert.equal(r.code, 0, r.text);
  assert.equal(r.result.tokens, null);
  assert.equal(r.result.tokens_unknown, true);
  assert.equal(r.result.tokens_source, 'unavailable:no_native_usage');

  const ev = invokeEvent(dir);
  assert.equal(ev.data.tokens, null);
  assert.equal(ev.data.tokens_unknown, true);

  const span = lastSpan(dir);
  assert.equal(span.usage.tokens_unknown, true);
  assert.equal(span.usage.tokens_source, 'unavailable:no_native_usage');
});
