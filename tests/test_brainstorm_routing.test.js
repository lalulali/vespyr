const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const BRAINSTORMING = fs.readFileSync(
  path.join(__dirname, "..", ".agents", "skills", "brainstorming", "SKILL.md"),
  "utf8"
);
const ROUNDTABLE = fs.readFileSync(
  path.join(__dirname, "..", ".agents", "skills", "round-table", "SKILL.md"),
  "utf8"
);

// --- Exploration-tier /brainstorming contract (no formal Decision Gate) ---

test("brainstorming is an exploration skill with Honesty Check and Suggested Next Step", () => {
  assert.match(BRAINSTORMING, /exploration/i);
  assert.match(BRAINSTORMING, /Honesty Check/);
  assert.match(BRAINSTORMING, /Suggested Next Step/);
  assert.doesNotMatch(BRAINSTORMING, /\[GO\]|\[RESHAPE\]|\[NO-GO\]/);
  assert.doesNotMatch(BRAINSTORMING, /\[SPC:/);
  assert.doesNotMatch(BRAINSTORMING, /Worth building/);
});

test("brainstorming lists follow-up skills in handoff without mandatory routing scripts", () => {
  assert.match(BRAINSTORMING, /\/validate-idea/);
  assert.match(BRAINSTORMING, /\/shape-up/);
  assert.match(BRAINSTORMING, /\/grill-me/);
  assert.match(BRAINSTORMING, /\/round-table/);
  assert.match(BRAINSTORMING, /brainstorming-session\.md.*sharpened topic|sharpened topic.*brainstorming-session\.md/s);
});

test("brainstorming preserves specialist critique triggers on AI/ML, security, and performance", () => {
  assert.match(BRAINSTORMING, /Specialist critique on trigger/);
  assert.match(BRAINSTORMING, /@ml-ai-engineer.*Kai.*AI\/ML|AI\/ML.*@ml-ai-engineer.*Kai/s);
  assert.match(BRAINSTORMING, /@security-engineer.*Victor/);
  assert.match(BRAINSTORMING, /@performance-engineer.*Felix/);
  assert.match(BRAINSTORMING, /ML model, LLM prompt, RAG, ML eval/);
  assert.match(BRAINSTORMING, /Bare words/);
});

test("roundtable keeps its brainstorm-artifact intake clause", () => {
  assert.match(ROUNDTABLE, /Brainstorm intake/);
  assert.match(ROUNDTABLE, /brainstorming-session\.md/);
  assert.match(ROUNDTABLE, /do not re-sharpen from scratch/i);
});
