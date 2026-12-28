'use strict';

/**
 * Single source of truth for Vespyr's 4-state single-axis Decision Gate tokens
 * and read-only normalization of pre-2.1 legacy tokens.
 *
 * Keeping all legacy mappings in this one module lets shipped prompt docs stay
 * completely free of retired tokens while ensuring existing 2.0.x artifacts
 * continue to validate cleanly after `vespyr update`.
 */

const DECISION_VERDICTS = ['PROCEED', 'HOLD', 'REFRAME', 'STOP'];
const RELEASE_VERDICTS = ['PROCEED', 'HOLD', 'STOP'];
const REVIEW_VERDICTS = ['CONFIRMED', 'PARTIAL', 'FALSIFIED'];

const LEGACY_DECISION_MAP = {
  GO: 'PROCEED',
  PASS: 'PROCEED',
  CONDITIONAL: 'HOLD',
  'CONDITIONAL GO': 'HOLD',
  RESHAPE: 'REFRAME',
  PIVOT: 'REFRAME',
  'NO-GO': 'STOP',
  KILL: 'STOP',
};

const ALL_DECISION_TOKENS = [
  ...DECISION_VERDICTS,
  'GO',
  'PASS',
  'CONDITIONAL',
  'RESHAPE',
  'PIVOT',
  'NO-GO',
  'KILL',
];

const ALL_RELEASE_TOKENS = [
  ...RELEASE_VERDICTS,
  'GO',
  'CONDITIONAL',
  'NO-GO',
];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const DECISION_TOKEN_PATTERN = ALL_DECISION_TOKENS.map(escapeRe).join('|');
const RELEASE_TOKEN_PATTERN = ALL_RELEASE_TOKENS.map(escapeRe).join('|');

const NO_GO_SEP_RE = /^NO[\s\-\u2013\u2014\u2011]+GO$/i;
const CONDITIONAL_RE = /^CONDITIONAL(?:\s+GO)?$/i;

/**
 * Normalize a canonical or legacy Decision Gate token onto PROCEED | HOLD | REFRAME | STOP.
 * Strips surrounding brackets/backticks and whitespace. Handles multi-space/dash `NO GO`
 * variants and `CONDITIONAL GO`. Returns non-decision tokens (such as Review Gate tokens)
 * uppercased and unchanged.
 */
function normalizeDecisionVerdict(raw) {
  if (typeof raw !== 'string') return raw;
  const cleaned = raw.replace(/[\[\]`]/g, '').trim().toUpperCase().replace(/\s+/g, ' ');
  if (NO_GO_SEP_RE.test(cleaned)) return 'STOP';
  if (CONDITIONAL_RE.test(cleaned)) return 'HOLD';
  if (LEGACY_DECISION_MAP[cleaned]) return LEGACY_DECISION_MAP[cleaned];
  return cleaned;
}

/**
 * Return true when raw token is a retired pre-2.1 decision alias.
 */
function isLegacyDecisionToken(raw) {
  if (typeof raw !== 'string') return false;
  const cleaned = raw.replace(/[\[\]`]/g, '').trim().toUpperCase().replace(/\s+/g, ' ');
  return NO_GO_SEP_RE.test(cleaned) || CONDITIONAL_RE.test(cleaned) || Object.prototype.hasOwnProperty.call(LEGACY_DECISION_MAP, cleaned);
}

/**
 * Canonical verdict forms object for AST/eval consumers.
 */
const VERDICT_FORMS = {
  PROCEED: ['PROCEED', 'GO', 'PASS'],
  HOLD: ['HOLD', 'CONDITIONAL'],
  REFRAME: ['REFRAME', 'RESHAPE', 'PIVOT'],
  STOP: ['STOP', 'NO-GO', 'KILL'],
};

module.exports = {
  DECISION_VERDICTS,
  RELEASE_VERDICTS,
  REVIEW_VERDICTS,
  LEGACY_DECISION_MAP,
  ALL_DECISION_TOKENS,
  ALL_RELEASE_TOKENS,
  DECISION_TOKEN_PATTERN,
  RELEASE_TOKEN_PATTERN,
  VERDICT_FORMS,
  normalizeDecisionVerdict,
  isLegacyDecisionToken,
};

