/**
 * excuse_comment_check.js — Unlinked workaround/excuse comment detector (03b DF-7).
 *
 * Flags comments that rationalize hacks or timer-deferral workarounds without
 * linking an ADR or issue/ticket, while preserving genuine invariant/why comments.
 */
'use strict';

const COMMENT_LINE_RE = /^\s*(?:\/\/|#(?![!\[])|\/\*|\*)\s*(.+)$/;
const EXCUSE_RE = /\b(hack|fixme|workaround|temp\s*fix|quick\s*fix|band[- ]?aid)\b/i;
const TIMER_DEFER_RE = /\b(setTimeout|requestAnimationFrame|requestIdleCallback)\b/i;
const TIMER_EXCUSE_RE = /\b(workaround|hack|timing|delay|race|defer|flak(?:y|iness)|wait\s+for)\b/i;
const TRACKED_LINK_RE = /(?:\bADR-\d+\b|\bISSUE-\d+\b|#\d+\b|https?:\/\/\S+|\bTODO\([a-z0-9_-]+\))/i;
const INVARIANT_WHY_RE = /\b(invariant|RFC\s*\d*|spec|OWASP|WCAG|protocol|contract)\b/i;

function extractCommentTexts(text) {
  const results = [];
  const lines = String(text || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const inlineSlash = line.match(/\/\/\s*(.+)$/);
    const hashComment = line.match(/^\s*#(?!\!|\[|\s*#)\s*(.+)$/);
    const blockComment = line.match(/\/\*\s*(.+?)\s*\*\//);
    const comment = (inlineSlash && inlineSlash[1]) || (blockComment && blockComment[1]) || (hashComment && hashComment[1]) || null;
    if (comment) {
      results.push({ line: i + 1, comment: comment.trim(), raw: line });
      continue;
    }
    const m = line.match(COMMENT_LINE_RE);
    if (m && /^\s*\/\*/.test(line)) {
      results.push({ line: i + 1, comment: m[1].trim(), raw: line });
    }
  }
  return results;
}

function findExcuseComments(text) {
  const findings = [];
  for (const entry of extractCommentTexts(text)) {
    const c = entry.comment;
    if (!c) continue;
    if (TRACKED_LINK_RE.test(c)) continue;
    const hasExcuse = EXCUSE_RE.test(c);
    const hasTimerExcuse = TIMER_DEFER_RE.test(c) && TIMER_EXCUSE_RE.test(c);
    if (!hasExcuse && !hasTimerExcuse) continue;
    if (INVARIANT_WHY_RE.test(c) && !hasExcuse) continue;
    findings.push({
      line: entry.line,
      comment: c.slice(0, 120),
      reason: hasTimerExcuse
        ? 'Unlinked timer-deferral workaround comment — fix the underlying race or cite an ADR/issue.'
        : 'Unlinked workaround/excuse comment — fix the root cause or cite an ADR/issue (e.g. ADR-012, #123).',
    });
  }
  return findings;
}

module.exports = { findExcuseComments, extractCommentTexts };
