#!/usr/bin/env node
/**
 * Quirly Core Deslop & Plain-Clarity Linter — Software 1.0 Deterministic Gate
 *
 * Checks:
 *   1. Word count floors and ceilings.
 *   2. Micro-beat completion [BEAT-01] ... [BEAT-NN].
 *   3. 44-Pattern Anti-AI slop and cliché detection (locale-keyed).
 *   4. Plain-Word Clarity: Fancy/Thesaurus word replacement & Anti-Circumlocution (circling around the point).
 *   5. Sentence-length burstiness (standard deviation >= 6.5 words).
 *   6. Readability & Foggy Abstraction check (complex word ratio & long-winded circling sentences).
 *   7. Rolling N-gram crutch phrase repetition.
 *
 * Explainer mode (--explainer, DNA 10) adds checks for documents a non-expert reads:
 *   8. Acronyms never defined in their paragraph nor in a glossary.
 *   9. Explanations compressed into table cells instead of written as sentences.
 *  10. Bold-label stacks ("In short / Why needed / Example / So") repeated 3+ times.
 *  11. A plain-clarity score below the floor passing as PASS.
 *
 * Usage:
 *   node prose_linter.js --file <path> [--min-words 900] [--max-words 1500] [--locale en] [--json]
 *   node prose_linter.js --file <path> --explainer [--min-clarity 50] [--cold-reader]
 */

const fs = require('fs');
const path = require('path');

const LEXICON_PATH = path.join(__dirname, '..', 'references', 'anti-slop-lexicon.json');

function loadLexicon() {
  try {
    return JSON.parse(fs.readFileSync(LEXICON_PATH, 'utf8'));
  } catch (err) {
    return {
      locales: {
        en: {
          banned_ai_words: [],
          fancy_word_replacements: {},
          circumlocution_replacements: {},
          banned_cliches: [],
          regex_patterns: {}
        }
      }
    };
  }
}

function hasPhrase(content, phrase) {
  const esc = String(phrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\w])${esc}(?![\\w])`, 'i').test(content);
}

function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const stemmed = clean
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const matches = stemmed.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

function calculateSentenceStats(text) {
  // Split into sentences (handling punctuation followed by whitespace or end-of-string)
  const rawSentences = text
    .replace(/["'”’]/g, '')
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('#') && !s.startsWith('-'));

  if (rawSentences.length === 0) {
    return { count: 0, mean: 0, stdDev: 0, sentenceLengths: [] };
  }

  const lengths = rawSentences.map((s) => s.split(/\s+/).filter(Boolean).length);
  const count = lengths.length;
  const mean = lengths.reduce((a, b) => a + b, 0) / count;
  const variance = lengths.reduce((sum, len) => sum + Math.pow(len - mean, 2), 0) / count;
  const stdDev = Math.sqrt(variance);

  return { count, mean: parseFloat(mean.toFixed(2)), stdDev: parseFloat(stdDev.toFixed(2)), lengths };
}

function calculateClarityStats(text) {
  const rawSentences = text
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('#') && !s.startsWith('['));

  const rawWords = text
    .replace(/\[BEAT-\d+\]/gi, '')
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z'-]/g, ''))
    .filter((w) => w.length > 0);

  if (rawWords.length === 0) {
    return {
      avgWordLength: 0,
      complexWordCount: 0,
      complexWordRatio: 0,
      longCirclingSentenceCount: 0,
      clarityScore: 100
    };
  }

  const totalChars = rawWords.reduce((sum, w) => sum + w.length, 0);
  const avgWordLength = parseFloat((totalChars / rawWords.length).toFixed(2));

  // Count non-proper words with >= 4 syllables (fancy/polysyllabic density)
  const complexWords = rawWords.filter((w, idx) => {
    const isCapitalized = /^[A-Z]/.test(w);
    if (isCapitalized && idx > 0) return false; // skip proper nouns
    return countSyllables(w) >= 4 && w.length >= 9;
  });

  const complexWordCount = complexWords.length;
  const complexWordRatio = parseFloat((complexWordCount / rawWords.length).toFixed(4));

  // Detect sentences that circle around the point (> 38 words or >= 4 clauses/commas in a 24+ word sentence)
  const longCirclingSentences = rawSentences.filter((s) => {
    const wc = s.split(/\s+/).filter(Boolean).length;
    const clauseBreaks = (s.match(/[,;—]/g) || []).length;
    return wc > 38 || (wc >= 24 && clauseBreaks >= 4);
  });

  const totalSyllables = rawWords.reduce((sum, w) => sum + countSyllables(w), 0);
  const sentenceCount = Math.max(1, rawSentences.length);
  const wordsPerSentence = rawWords.length / sentenceCount;
  const syllablesPerWord = totalSyllables / rawWords.length;
  // Flesch Reading Ease clamped to 0..100
  const rawFlesch = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
  const clarityScore = parseFloat(Math.max(0, Math.min(100, rawFlesch)).toFixed(1));

  return {
    avgWordLength,
    complexWordCount,
    complexWordRatio,
    longCirclingSentenceCount: longCirclingSentences.length,
    clarityScore
  };
}

function extractNGrams(text, n = 4) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const ngrams = new Map();
  for (let i = 0; i <= words.length - n; i++) {
    const gram = words.slice(i, i + n).join(' ');
    ngrams.set(gram, (ngrams.get(gram) || 0) + 1);
  }
  return ngrams;
}

// ---------------------------------------------------------------------------
// Explainer mode (DNA 10). Off by default: brevity (DNA 7) still governs specs,
// user stories and gate output, where a 1-2 sentence requirement is correct.
// ---------------------------------------------------------------------------

// Tokens that are never jargon in any explainer, so demanding a definition for
// them would only teach authors to ignore this check.
const EXPLAINER_ALLOWLIST = new Set(['OK', 'ID', 'I', 'II', 'III', 'IV', 'V', 'VI', 'Q1', 'Q2', 'Q3', 'Q4', 'P0', 'P1', 'P2', 'P3', 'URL', 'HTTP', 'HTTPS', 'JSON', 'README', 'TODO', 'NOTE', 'MUST', 'SHOULD']);

// The explainer checks read prose. Code, URLs, tables, headings and list markers
// are not sentences, so they must not count as sentences or as unexplained jargon.
function toProse(content, { keepTables = false } = {}) {
  return content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .split(/\r?\n/)
    .filter((line) => !/^\s*#{1,6}\s/.test(line) && (keepTables || !/^\s*\|/.test(line)) && !/^\s*\|[\s:|-]+\|\s*$/.test(line))
    .map((line) => {
      if (/^\s*\|/.test(line)) return line.replace(/\|/g, ' ').trim() + '.'; // table row kept as text for the term check
      const m = line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/);
      if (!m) return line;
      return /[.?!:]\s*$/.test(m[1]) ? m[1] : `${m[1].trim()}.`;
    })
    .join('\n');
}

function splitParagraphs(content) {
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function isGlossaryHeading(line) {
  return /^#{1,6}\s.*glossar/i.test(line);
}

// Acronyms defined in any glossary block: "**STL** — text", "STL: text",
// "STL (text)", or a table row whose first cell is the acronym.
function collectGlossaryTerms(content) {
  const lines = content.split(/\r?\n/);
  const defined = new Set();
  let inGlossary = false;
  for (const line of lines) {
    if (/^#{1,6}\s/.test(line)) {
      inGlossary = isGlossaryHeading(line);
      continue;
    }
    if (!inGlossary) continue;
    const label = line
      .replace(/^\s*[-*+]\s+/, '')
      .replace(/^\|/, '');
    const m = label.match(/^[\s|]*\*{0,2}([A-Z][A-Z0-9]{1,5})\*{0,2}[\s|]*(?:[:—–-]|\||\()/);
    if (m) defined.add(m[1]);
  }
  return defined;
}

function lookupAcronyms(text) {
  const found = [];
  const re = /\b[A-Z][A-Z0-9]{1,5}\b/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const token = m[0];
    // Require at least one letter; skip plain numbers and allowlisted tokens.
    if (!/[A-Z]{2}/.test(token) && !/^[A-Z]\d$/.test(token)) continue;
    if (EXPLAINER_ALLOWLIST.has(token)) continue;
    if (/^-\d/.test(text.slice(re.lastIndex, re.lastIndex + 2))) continue; // requirement IDs such as FR-1
    if (!found.includes(token)) found.push(token);
  }
  return found;
}

function isDefinedInParagraph(paragraph, acronym) {
  const esc = acronym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // "STL (Seasonal-Trend decomposition using Loess)"
  if (new RegExp(`\\b${esc}\\s*\\(`).test(paragraph)) return true;
  // "Seasonal-Trend decomposition using Loess (STL)"
  const open = paragraph.indexOf(`(${acronym})`);
  if (open > 0 && /[A-Za-z][A-Za-z-]*(?:\s+[A-Za-z-]+){0,6}\s*$/.test(paragraph.slice(Math.max(0, open - 120), open))) return true;
  // "STL: Seasonal-Trend decomposition" / "STL — a way to split"
  if (new RegExp(`\\b${esc}\\b\\s*(?::|—|–)\\s*[A-Za-z]`).test(paragraph)) return true;
  // "F1, which counts both missed problems and false alarms"
  if (new RegExp(`\\b${esc}\\b\\s*,\\s*(?:which|meaning|also|or)\\b`, 'i').test(paragraph)) return true;
  return false;
}

function stripCellNoise(cell) {
  return cell
    .replace(/[*_`]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim();
}

function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function isLabelOrNumber(cell) {
  const clean = stripCellNoise(cell);
  if (clean.length === 0) return true;
  if (countWords(clean) <= 4) return true;
  if (/^[\d.,%x×+\-\s~<>/|]+$/i.test(clean)) return true;
  return false;
}

// Table cells are for comparison. A cell holding a whole explanation is a
// paragraph hiding in a grid, where a reader cannot follow the reasoning.
function inspectTableCells(content) {
  const issues = [];
  const lines = content.split(/\r?\n/);
  let tableIndex = 0;
  let headerRowSeen = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith('|')) {
      headerRowSeen = false;
      continue;
    }
    if (/^\|[\s:|-]+\|$/.test(line)) continue; // separator row
    const cells = line.split('|').slice(1, -1);
    if (!headerRowSeen) {
      headerRowSeen = true; // first row is the header: labels only
      continue;
    }
    tableIndex += 1;
    for (const raw of cells) {
      const cell = stripCellNoise(raw);
      if (!cell) continue;
      const words = countWords(cell);
      if (words >= 12) {
        issues.push({
          kind: 'compressed',
          severity: 'error',
          cell,
          words,
          message: `Explanatory text compressed into a table cell (${words} words). Move it into prose sentences: "${cell.slice(0, 60)}${cell.length > 60 ? '...' : ''}"`
        });
      } else if (words >= 6 && !/[.!?:]$/.test(cell) && !/\b(because|so|which|that|when|if|while|after|before|since|until|unless)\b/i.test(cell)) {
        issues.push({
          kind: 'fragment',
          severity: 'warning',
          cell,
          words,
          message: `Fragment table cell with no connecting word (${words} words): "${cell.slice(0, 60)}${cell.length > 60 ? '...' : ''}"`
        });
      }
    }
  }
  return { issues, rowCount: tableIndex };
}

// "**In short:** ..." / "- **Why needed**: ..." / a bare "**Example**" line.
function inspectLabelStacks(content) {
  // A label is bold text that ends in a colon (inside or right after the bold) or stands alone on its line.
  // "**FR-1** The system exports CSV" and "**Alice** wrote" are content, not labels.
  const LABEL_LINE = /^\s*(?:[-*+]\s+)?(?:\d+[.)]\s+)?(?:\*\*[^*\n]{1,60}:\*\*|\*\*[^*\n]{1,60}\*\*\s*(?::|—|–|$))/;
  const lines = content.split(/\r?\n/);
  const stacks = [];
  let run = [];
  const flush = () => {
    if (run.length >= 3) stacks.push(run.slice());
    run = [];
  };
  for (const line of lines) {
    if (/^\s*$/.test(line)) continue; // blank lines do not break one stack
    if (LABEL_LINE.test(line)) {
      run.push(line.trim());
    } else {
      flush();
    }
  }
  flush();
  return stacks;
}

function inspectNumberClaims(content) {
  const reasons = /\b(because|since|so|which is why|the reason|measured|benchmark|study|sample|data|compared|versus|vs\.?|per|from|in one|on real|on synthetic)\b/i;
  const findings = [];
  for (const paragraph of splitParagraphs(content)) {
    const sentences = paragraph
      .split(/(?<=[.?!])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (let i = 0; i < sentences.length; i++) {
      const s = sentences[i];
      if (!/\d/.test(s)) continue;
      if (!/\d+\s*(%|x|×)|\b\d+(\.\d+)?\s*(ms|s|gb|mb|kb|f1|times)\b/i.test(s)) continue;
      const window = `${s} ${sentences[i + 1] || ''}`;
      if (!reasons.test(window)) findings.push(s);
    }
  }
  return findings;
}

function analyzeExplainer(content, options = {}) {
  const { minClarityScore = 50 } = options;
  const glossary = collectGlossaryTerms(content);

  const undefinedTerms = [];
  const definedEarlier = new Set(); // a term defined once stays defined for the rest of the document
  for (const paragraph of splitParagraphs(toProse(content, { keepTables: true }))) {
    const terms = lookupAcronyms(paragraph);
    for (const term of terms) {
      if (glossary.has(term) || definedEarlier.has(term)) continue;
      if (isDefinedInParagraph(paragraph, term)) { definedEarlier.add(term); continue; }
      if (!undefinedTerms.includes(term)) undefinedTerms.push(term);
    }
  }

  const table = inspectTableCells(content);
  const labelStacks = inspectLabelStacks(content);
  const unreasonedClaims = inspectNumberClaims(content);
  const clarity = calculateClarityStats(toProse(content));

  return {
    undefinedTerms,
    tableIssues: table.issues,
    fragmentCells: table.issues.filter((i) => i.kind === 'fragment').map((i) => i.cell),
    compressedCells: table.issues.filter((i) => i.kind === 'compressed').map((i) => i.cell),
    labelStacks,
    unreasonedClaims,
    clarityScore: clarity.clarityScore,
    minClarityScore
  };
}

function lintProse(content, options = {}) {
  const {
    minWords = 0,
    maxWords = Infinity,
    locale = 'en',
    minStdDev = 6.5,
    maxComplexWordRatio = 0.08,
    blocklistNgrams = [],
    explainer = false,
    minClarityScore = 50
  } = options;

  const errors = [];
  const warnings = [];

  const words = content.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Word Count Checks
  if (minWords > 0 && wordCount < minWords) {
    errors.push(`Word count floor violated: ${wordCount} words (minimum required: ${minWords})`);
  }
  if (maxWords < Infinity && wordCount > maxWords) {
    warnings.push(`Word count ceiling exceeded: ${wordCount} words (maximum budget: ${maxWords})`);
  }

  // 2. Beat Coverage Check (if beats are expected)
  const beatMatches = content.match(/\[BEAT-\d+\]/gi) || [];
  const uniqueBeats = new Set(beatMatches.map((b) => b.toUpperCase()));

  // 3. Anti-Slop & Plain-Clarity Lexicon Checks
  const lexicon = loadLexicon();
  const locData = lexicon.locales[locale] || lexicon.locales['en'];

  if (locData) {
    // Check banned AI words
    for (const word of locData.banned_ai_words || []) {
      const re = new RegExp(`\\b${word}\\b`, 'i');
      if (re.test(content)) {
        errors.push(`Banned AI vocabulary word detected: "${word}"`);
      }
    }

    // Check fancy / over-complicated words (Pattern 40)
    for (const [fancyWord, plainWord] of Object.entries(locData.fancy_word_replacements || {})) {
      const re = new RegExp(`\\b${fancyWord}\\b`, 'i');
      if (re.test(content)) {
        errors.push(`Fancy/over-complicated word detected: "${fancyWord}" -> use plain word: "${plainWord}"`);
      }
    }

    // Check circumlocution / circling phrases (Pattern 41). Whole-phrase match, so "serves to"
    // does not fire inside "deserves to" or "preserves to".
    for (const [circlingPhrase, directPhrase] of Object.entries(locData.circumlocution_replacements || {})) {
      if (hasPhrase(content, circlingPhrase)) {
        errors.push(`Circumlocution (circling around the point) detected: "${circlingPhrase}" -> state directly: "${directPhrase}"`);
      }
    }

    // Check banned cliches
    for (const cliche of locData.banned_cliches || []) {
      if (hasPhrase(content, cliche)) {
        errors.push(`Banned AI cliché detected: "${cliche}"`);
      }
    }

    // Watch-list: contextual words and phrases. Warnings only, since many have legitimate uses.
    const watchHits = [];
    for (const phrase of locData.watch_phrases || []) {
      const esc = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?<![\\w])${esc}(?![\\w])`, 'i');
      if (re.test(content)) watchHits.push(phrase);
    }
    if (watchHits.length > 0) {
      warnings.push(`Watch-list phrase(s) found (cut if filler, keep if literal): ${watchHits.map((p) => `"${p}"`).join(', ')}`);
    }

    // Check regex patterns
    for (const [patternName, patternStr] of Object.entries(locData.regex_patterns || {})) {
      try {
        const regex = new RegExp(patternStr, 'i');
        const match = content.match(regex);
        if (match) {
          errors.push(`AI pattern violation [${patternName}]: "${match[0].slice(0, 50)}..."`);
        }
      } catch (e) {
        // Ignore invalid regex
      }
    }
  }

  // 4. Burstiness Check (Sentence length variation)
  const sentenceStats = calculateSentenceStats(content);
  if (sentenceStats.count >= 5 && sentenceStats.stdDev < minStdDev) {
    warnings.push(`Low sentence burstiness (stdDev: ${sentenceStats.stdDev} < ${minStdDev}). Prose risks robotic metronome cadence.`);
  }

  // 5. Plain-Clarity & Foggy Abstraction Check (Patterns 40-43)
  const clarityStats = calculateClarityStats(explainer ? toProse(content) : content);
  if (wordCount >= 30 && clarityStats.complexWordRatio > maxComplexWordRatio) {
    warnings.push(
      `High fancy/complex word density (${(clarityStats.complexWordRatio * 100).toFixed(1)}% >= 4-syllable words; threshold ${(maxComplexWordRatio * 100).toFixed(1)}%). Replace ornate vocabulary with plain, everyday words.`
    );
  }
  if (clarityStats.longCirclingSentenceCount > 0) {
    warnings.push(
      `Detected ${clarityStats.longCirclingSentenceCount} overly long or multi-clause sentence(s) circling around the point. Split into direct, easy-to-understand sentences.`
    );
  }

  // 6. Rolling N-gram crutch checks
  if (blocklistNgrams.length > 0) {
    const lower = content.toLowerCase();
    for (const gram of blocklistNgrams) {
      if (lower.includes(gram.toLowerCase())) {
        errors.push(`Rolling N-gram crutch repetition detected: "${gram}" was already overused in preceding scenes.`);
      }
    }
  }

  const ngrams4 = extractNGrams(content, 4);
  for (const [gram, count] of ngrams4.entries()) {
    if (count >= 3 && !gram.includes('of the') && !gram.includes('in the')) {
      warnings.push(`Repeated 4-gram phrase (${count}x in single scene): "${gram}"`);
    }
  }

  // 7. Explainer mode (DNA 10) — a document a non-expert reads must explain itself.
  let explainerReport = null;
  if (explainer) {
    explainerReport = analyzeExplainer(content, { minClarityScore });

    if (explainerReport.undefinedTerms.length > 0) {
      errors.push(
        `Unexplained term(s): ${explainerReport.undefinedTerms.map((t) => `"${t}"`).join(', ')}. Define each where it first appears, or add it to a glossary.`
      );
    }
    for (const issue of explainerReport.tableIssues) {
      (issue.severity === 'error' ? errors : warnings).push(issue.message);
    }
    for (const stack of explainerReport.labelStacks) {
      errors.push(
        `Bold-label stack repeated ${stack.length}x in one block (e.g. ${stack[0]}). Write connected sentences instead: the connecting words need to carry the link, not a label.`
      );
    }
    if (explainerReport.clarityScore < minClarityScore) {
      errors.push(
        `Plain-clarity score ${explainerReport.clarityScore}/100 is below the explainer floor (${minClarityScore}). Rewrite with shorter sentences and plainer words before saving.`
      );
    }
  }

  return {
    valid: errors.length === 0,
    wordCount,
    sentenceStats,
    clarityStats,
    beatsFound: Array.from(uniqueBeats),
    explainer: explainerReport,
    errors,
    warnings
  };
}

// CLI Execution
if (require.main === module) {
  const args = process.argv.slice(2);
  let filePath = null;
  let minWords = 0;
  let maxWords = Infinity;
  let minStdDev = 6.5;
  let locale = 'en';
  let jsonOutput = false;
  let explainer = false;
  let minClarityScore = 50;
  let coldReader = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--file' && args[i + 1]) {
      filePath = args[++i];
    } else if (args[i] === '--min-words' && args[i + 1]) {
      minWords = parseInt(args[++i], 10);
    } else if (args[i] === '--max-words' && args[i + 1]) {
      maxWords = parseInt(args[++i], 10);
    } else if (args[i] === '--min-std-dev' && args[i + 1]) {
      minStdDev = parseFloat(args[++i]);
    } else if (args[i] === '--locale' && args[i + 1]) {
      locale = args[++i];
    } else if (args[i] === '--json') {
      jsonOutput = true;
    } else if (args[i] === '--explainer') {
      explainer = true;
    } else if (args[i] === '--min-clarity' && args[i + 1]) {
      minClarityScore = parseFloat(args[++i]);
    } else if (args[i] === '--cold-reader') {
      coldReader = true;
    } else if (args[i].startsWith('--')) {
      console.error(`Unknown or incomplete option: ${args[i]}`);
      process.exit(2);
    }
  }
  for (const [flag, val, lo, hi] of [['--min-clarity', minClarityScore, 0, 100], ['--min-words', minWords, 0, Infinity], ['--max-words', maxWords, 0, Infinity], ['--min-std-dev', minStdDev, 0, Infinity]]) {
    if (Number.isNaN(val) || val < lo || val > hi) {
      console.error(`${flag} needs a number between ${lo} and ${hi === Infinity ? 'any' : hi}`);
      process.exit(2);
    }
  }
  if (coldReader && !explainer) {
    console.error('--cold-reader needs --explainer');
    process.exit(2);
  }

  if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    console.error('Usage: node prose_linter.js --file <path> [--min-words N] [--max-words N] [--min-std-dev N] [--locale en] [--json] [--explainer [--min-clarity N] [--cold-reader]]');
    process.exit(2);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const result = lintProse(content, { minWords, maxWords, minStdDev, locale, explainer, minClarityScore });

  if (jsonOutput) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`\n=== Quirly Core Deslop & Plain-Clarity Linter Report ===`);
    console.log(`File: ${filePath}`);
    console.log(`Mode: ${explainer ? 'explainer (DNA 10)' : 'prose (DNA 7)'}`);
    console.log(`Word count: ${result.wordCount}`);
    console.log(`Sentence burstiness (stdDev): ${result.sentenceStats.stdDev} (mean: ${result.sentenceStats.mean})`);
    console.log(`Plain-clarity score: ${result.clarityStats.clarityScore}/100 (complex word ratio: ${(result.clarityStats.complexWordRatio * 100).toFixed(1)}%)`);
    console.log(`Status: ${result.valid ? 'PASS' : 'FAIL'}`);

    if (result.errors.length > 0) {
      console.log(`\n[ERRORS] (${result.errors.length}):`);
      for (const err of result.errors) console.log(`  - ${err}`);
    }
    if (result.warnings.length > 0) {
      console.log(`\n[WARNINGS] (${result.warnings.length}):`);
      for (const w of result.warnings) console.log(`  - ${w}`);
    }
    if (coldReader && result.explainer) {
      console.log(`\n=== Cold-reader report (mechanical part; the sub-agent adds judgment) ===`);
      console.log(`1. Terms the text never defines:`);
      if (result.explainer.undefinedTerms.length === 0) console.log(`   (none found)`);
      for (const t of result.explainer.undefinedTerms) console.log(`   - ${t}`);
      console.log(`2. Claims with a number but no nearby reason:`);
      if (result.explainer.unreasonedClaims.length === 0) console.log(`   (none found)`);
      for (const c of result.explainer.unreasonedClaims) console.log(`   - ${c}`);
      console.log(`3. Short table cells that explain something (not a label, not a number):`);
      const shortCells = [];
      for (const c of result.explainer.tableIssues) {
        if (c.words >= 5 && !/^[\d.,%x×+\-\s~<>/]+$/i.test(c.cell)) {
          shortCells.push(c.cell);
        }
      }
      if (shortCells.length === 0) console.log(`   (none found)`);
      for (const c of shortCells) console.log(`   - ${c}`);
      console.log();
    }
    console.log();
  }

  process.exit(result.valid ? 0 : 1);
}

module.exports = {
  lintProse,
  analyzeExplainer,
  calculateSentenceStats,
  calculateClarityStats,
  countSyllables,
  extractNGrams,
  loadLexicon
};
