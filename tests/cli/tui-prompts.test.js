const { describe, it } = require('node:test');
const assert = require('node:assert');
const os = require('os');
const path = require('path');
const { createUi } = require('../../bin/lib/ui.js');
const { createInstaller } = require('../../bin/lib/installer.js');

describe('CLI TUI rendering & external skills checklist', () => {
  it('renderFrame writes one atomic in-place frame without \\x1b[2J scrollback clear and truncates wide lines', () => {
    const wizardState = {
      harnesses: ['opencode', 'claude'],
      scope: 'Project-level',
      externalSkills: ['pricing', 'seo-audit'],
    };
    const ui = createUi({
      VERSION: '2.1.1',
      ASCII_ART: 'LINE1\nLINE2',
      IS_TTY: true,
      wizardState,
    });

    const summary = ui.getWizardSummaryLines().join('\n');
    assert.match(summary, /External skills: pricing, seo-audit/);

    const writes = [];
    const origWrite = process.stdout.write;
    const origCols = Object.getOwnPropertyDescriptor(process.stdout, 'columns');
    Object.defineProperty(process.stdout, 'columns', { value: 30, configurable: true });
    process.stdout.write = (chunk) => {
      writes.push(String(chunk));
      return true;
    };

    try {
      ui.enterTui();
      assert.strictEqual(ui.isInTui(), true);
      assert.strictEqual(writes.length, 1);
      assert.strictEqual(writes[0], '\x1b[?1049h\x1b[2J\x1b[H');

      writes.length = 0;
      ui.renderFrame(['\x1b[32m' + 'A'.repeat(60) + '\x1b[0m', 'short line']);
      assert.strictEqual(writes.length, 1, 'frame must emit in one atomic stdout write');
      const frame = writes[0];
      assert.ok(frame.startsWith('\x1b[H\x1b[?25l'), 'must home cursor and hide cursor');
      assert.ok(frame.includes('\x1b[K\n'), 'must clear to EOL on every line');
      assert.ok(frame.endsWith('\x1b[J'), 'must clear trailing lines below frame');
      assert.ok(!frame.includes('\x1b[2J'), 'frame redraw must NOT emit \\x1b[2J');
      assert.ok(frame.includes('…\x1b[0m\x1b[K\n'), 'wide ANSI line must truncate cleanly with reset');

      writes.length = 0;
      ui.leaveTui();
      assert.strictEqual(ui.isInTui(), false);
      assert.strictEqual(writes.length, 1);
      assert.strictEqual(writes[0], '\x1b[?25h\x1b[?1049l');
    } finally {
      process.stdout.write = origWrite;
      if (origCols) Object.defineProperty(process.stdout, 'columns', origCols);
      else delete process.stdout.columns;
    }
  });

  it('pauses the external-skills section until the curated catalog lands', async () => {
    const checklistCalls = [];
    let backNext = false;

    const installer = createInstaller({
      log: () => {},
      logDry: () => {},
      logWarn: () => {},
      logError: () => {},
      askChecklist: async (question, options, showBack, initial, opts) => {
        checklistCalls.push({ question, options, showBack, initial, opts });
        if (options[0] && options[0].id !== 'opencode' && backNext) {
          backNext = false;
          return { back: true };
        }
        if (options[0] && options[0].id !== 'opencode') {
          return ['pricing'];
        }
        return [];
      },
      askSingleChoice: async (q) => {
        if (q.includes('Proceed')) return 2; // Cancel
        return 0;
      },
      askQuestion: async () => 'Tester',
      detectRepository: () => ({}),
      detectMethod: () => 'symlink',
      performSyncDocs: () => {},
      getExistingUserNickname: () => 'User',
      updateUserNickname: () => {},
      writeManifest: () => {},
      performGenerateManifest: () => {},
      performVerify: () => {},
      removeStaleManifestFiles: () => {},
      detectInstalledHarnesses: () => [],
      installGitHook: () => {},
      setupSignalHandler: () => {},
      teardownSignalHandler: () => {},
      printSummary: () => {},
      clearScreen: () => {},
      printWizardSummary: () => {},
      wizardState: {},
      ASCII_ART: '',
      VERSION: 'test',
      AGENTS_SRC: path.join(__dirname, '..', '..', '.agents'),
    });

    const origStdinTTY = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
    const origStdoutTTY = Object.getOwnPropertyDescriptor(process.stdout, 'isTTY');
    const origExit = process.exit;
    Object.defineProperty(process.stdin, 'isTTY', { value: true, configurable: true });
    Object.defineProperty(process.stdout, 'isTTY', { value: true, configurable: true });
    process.exit = () => { throw new Error('EXIT_CALLED'); };

    try {
      await installer.performFreshInstall(path.join(os.tmpdir(), 'vespyr-tui-ext-test'), {
        harnesses: [],
        yes: false,
      });
    } catch (e) {
      if (e.message !== 'EXIT_CALLED') throw e;
    } finally {
      process.exit = origExit;
      if (origStdinTTY) Object.defineProperty(process.stdin, 'isTTY', origStdinTTY);
      else delete process.stdin.isTTY;
      if (origStdoutTTY) Object.defineProperty(process.stdout, 'isTTY', origStdoutTTY);
      else delete process.stdout.isTTY;
    }

    const extCall = checklistCalls.find((c) => c.opts && c.opts.wizardKey === 'externalSkills');
    assert.strictEqual(extCall, undefined, 'external skills section must stay hidden while paused');
  });
});
