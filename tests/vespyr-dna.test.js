const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

describe('Vespyr Core DNA & Anti-Sycophancy Invariants', () => {
  const rootDir = path.join(__dirname, '..');
  const dnaPath = path.join(rootDir, '.agents', 'references', 'vespyr-dna.md');
  const agentsPath = path.join(rootDir, 'AGENTS.md');
  const agentPath = path.join(rootDir, 'agent.md');
  const claudePath = path.join(rootDir, 'CLAUDE.md');
  const agentsCanonicalPath = path.join(rootDir, '.agents', 'templates', 'system', 'AGENTS.md.canonical');
  const agentCanonicalPath = path.join(rootDir, '.agents', 'templates', 'system', 'agent.md.canonical');

  const filesToCheck = [
    { name: 'vespyr-dna.md', path: dnaPath },
    { name: 'AGENTS.md', path: agentsPath },
    { name: 'agent.md', path: agentPath },
    { name: 'CLAUDE.md', path: claudePath },
    { name: 'AGENTS.md.canonical', path: agentsCanonicalPath },
    { name: 'agent.md.canonical', path: agentCanonicalPath }
  ];

  it('vespyr-dna.md defines the two Verdict Gates, companion invariants, and Functional Sycophancy prohibition', () => {
    const content = fs.readFileSync(dnaPath, 'utf8');
    const glossary = fs.readFileSync(path.join(rootDir, '.agents', 'references', 'glossary.md'), 'utf8');
    assert.ok(content.includes('Prohibition of "Functional Sycophancy"'), 'Must define functional sycophancy ban');
    assert.ok(content.includes('### The Mandatory Verdict Gates'), 'Must define the two-gate section');
    assert.ok(content.includes('#### Decision Gate — commitment calls'), 'Must define Decision Gate scope');
    assert.ok(content.includes('Exploration vs Commitment'), 'Must define the exploration vs commitment split');
    assert.ok(content.includes('#### Review Gate — claims about existing state'), 'Must define Review Gate scope');
    assert.ok(content.includes('ZERO-BLUEPRINT-ON-STOP INVARIANT'), 'Must define zero blueprint on stop');
    assert.ok(content.includes('ZERO-CONSUMPTION-ON-FALSIFIED INVARIANT'), 'Must define zero consumption on falsified');
    assert.ok(content.includes('Mandatory 3-Question Invariant Test'), 'Must define 3-question invariant test');
    const LEGACY_RE = /\[(?:GO|RESHAPE|NO-GO|PASS|PIVOT|KILL|CONDITIONAL)\]/;
    assert.ok(!LEGACY_RE.test(content), 'vespyr-dna.md must contain zero retired decision tokens');
    assert.ok(!LEGACY_RE.test(glossary), 'glossary.md must contain zero retired decision tokens');
    assert.ok(!/Audited\s*:|Survived\s*:|Because\s*:/.test(content), 'vespyr-dna.md must not mandate the dropped 5-field card');
  });

  it('vespyr-dna.md defines DNA 6 Presentation & Structured Output Standards', () => {
    const content = fs.readFileSync(dnaPath, 'utf8');
    assert.ok(content.includes('DNA 6: Presentation & Structured Output Standards'), 'Must define DNA 6');
    assert.ok(content.includes('Markdown Tables First'), 'Must mandate Markdown tables for tabular data');
    assert.ok(content.includes('Mermaid Syntax') || content.includes('Mermaid for Diagrams'), 'Must mandate Mermaid for diagrams/flows');
    assert.ok(content.includes('Permitted ASCII Boundaries'), 'Must define permitted ASCII boundaries');
  });

  it('vespyr-dna.md defines DNA 7 Radical Brevity & Concise Specifications', () => {
    const content = fs.readFileSync(dnaPath, 'utf8');
    assert.ok(content.includes('DNA 7: Radical Brevity & Concise Specifications'), 'Must define DNA 7');
    assert.ok(content.includes('Simple, High-Density Language'), 'Must mandate simple, high-density language');
    assert.ok(content.includes('Zero Unnecessary Preamble'), 'Must mandate zero unnecessary preamble');
    assert.ok(content.includes('Natural Plain-Language Demystification'), 'Must mandate plain-language demystification');
    assert.ok(content.includes('Modular & Token-Efficient Structure'), 'Must mandate modular structure');
    assert.ok(content.includes('Every document, any language'), 'Must extend plain language to every document');
    assert.ok(content.includes("owner's chosen language"), 'Must mandate the owner-chosen language');
  });

  it('vespyr-dna.md defines DNA 8 Owner-Readable Results', () => {
    const content = fs.readFileSync(dnaPath, 'utf8');
    assert.ok(content.includes('DNA 8: Owner-Readable Results'), 'Must define DNA 8');
    assert.ok(content.includes('One plain sentence first'), 'Must mandate the plain-lead sentence');
    assert.ok(content.includes('Decisions are briefs, never pointers'), 'Must mandate decision briefs');
    assert.ok(content.includes('Machine markers get a human translation'), 'Must mandate human translation of markers');
    assert.ok(content.includes('Comprehension test before sending'), 'Must mandate the repo-closed comprehension test');
  });

  filesToCheck.forEach(({ name, path: filePath }) => {
    it(`${name} contains the DNA 8 owner-readable results contract`, () => {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.ok(content.includes('Owner-Readable Results'), `${name} must carry the DNA 8 contract`);
    });

    it(`${name} carries the DNA 8 plain-language chat-default clause (F1 regression guard)`, () => {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.ok(
        content.includes('every ordinary chat reply'),
        `${name} must carry the DNA 8 chat-reply clause — a stale copy means an install path ships old policy`
      );
    });

    it(`${name} carries the DNA 7 document plain-language scope (any language)`, () => {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.ok(content.includes('Scope & language neutrality'), `${name} must carry the DNA 7 document scope`);
    });

    it(`${name} contains Core DNA anti-sycophancy, two-gate verdict rules (no stale single-gate wording)`, () => {
      assert.ok(fs.existsSync(filePath), `${name} must exist`);
      const content = fs.readFileSync(filePath, 'utf8');
      assert.ok(content.includes('No Yes-Men in the Swarm'), `${name} must mention No Yes-Men`);
      assert.ok(content.includes('Prohibit Functional Sycophancy') || content.includes('Functional Sycophancy'), `${name} must mention Functional Sycophancy prohibition`);
      // Two-gate contract: Decision Gate for ideas, Review Gate for claims.
      assert.ok(content.includes('Decision Gate'), `${name} must define the Decision Gate`);
      assert.ok(content.includes('Review Gate'), `${name} must define the Review Gate`);
      // Stale single-gate vocabulary must not resurface anywhere.
      assert.ok(!content.includes('Enforce the Verdict Gate (`[KILL]` | `[PIVOT]` | `[PASS]`)'), `${name} still carries the superseded single-gate wording`);
      assert.ok(content.includes('FORBIDDEN') || content.includes('forbidden'), `${name} must mention forbidden blueprints`);
    });

    it(`${name} contains presentation and output formatting standards (DNA 6)`, () => {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.ok(content.includes('DNA 6') || content.includes('Output Formatting Standards'), `${name} must mention DNA 6 or Output Formatting Standards`);
      assert.ok(content.includes('Markdown table') || content.includes('Markdown Tables'), `${name} must require Markdown tables for tabular data`);
      assert.ok(content.includes('Mermaid'), `${name} must require Mermaid for diagrams`);
      assert.ok(content.includes('ASCII'), `${name} must define ASCII scope`);
    });

    it(`${name} contains radical brevity and concise specifications standards (DNA 7)`, () => {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.ok(content.includes('DNA 7') || content.includes('Radical Brevity'), `${name} must mention DNA 7 or Radical Brevity`);
      assert.ok(content.includes('Concise Specifications') || content.includes('verbose'), `${name} must mention concise specifications or avoiding verbose wording`);
    });
  });
});

