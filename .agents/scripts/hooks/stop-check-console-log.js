#!/usr/bin/env node
'use strict';
const h = require('./lib');
const { findExcuseComments } = require('../lib/excuse_comment_check');

h.failClosed(() => {
  if (h.skip('stop:check-console-log')) return;
  const input = h.readInput();
  const text = String(input.last_assistant_message || input.lastAssistantMessage || input.response || JSON.stringify(input));
  const warnings = [];
  if (/\bconsole\.log\s*\(/.test(text)) {
    warnings.push('[VESPYR-CONSOLE-LOG] Change added console.log — remove it or justify it.');
  }
  const excuses = findExcuseComments(text);
  if (excuses.length > 0) {
    warnings.push(`[VESPYR-EXCUSE-COMMENT] Found ${excuses.length} unlinked workaround/excuse comment(s) (${excuses[0].comment}). Fix the root cause or cite an ADR/issue.`);
  }
  if (warnings.length === 0) return;
  const msg = warnings.join(' ');
  if (h.blockOnWarnings()) h.block(msg);
  h.warn(msg);
});
