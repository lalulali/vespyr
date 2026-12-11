/**
 * CLI presentation layer (02h §10 A2b): summary rendering, signal handling,
 * screen helpers. Extracted verbatim from bin/cli.js; constants injected via
 * createUi(); runtime state via lib/state.js.
 */
const fs = require("fs");
const path = require("path");
const os = require("os");
const { R } = require("./state.js");
const { log } = require("./logger.js");
const { ADAPTERS: HARNESS_ADAPTERS } = require("./harnesses/index.js");

function createUi({ VERSION, ASCII_ART, IS_TTY = Boolean(process.stdout && process.stdout.isTTY), wizardState = {} }) {
let inTui = false;
let exitHookRegistered = false;

function ensureExitRestore() {
	if (exitHookRegistered) return;
	exitHookRegistered = true;
	process.once("exit", () => {
		if (inTui && IS_TTY) {
			process.stdout.write("\x1b[?25h\x1b[?1049l");
			inTui = false;
		}
	});
}

function enterTui() {
	if (!IS_TTY || inTui) return;
	inTui = true;
	ensureExitRestore();
	process.stdout.write("\x1b[?1049h\x1b[2J\x1b[H");
}

function leaveTui() {
	if (!IS_TTY || !inTui) return;
	inTui = false;
	process.stdout.write("\x1b[?25h\x1b[?1049l");
}

function isInTui() {
	return inTui;
}

/**
 * Truncate a single terminal line to `maxWidth` visible columns while keeping
 * ANSI SGR escape codes intact and emitting a trailing reset if styled.
 */
function truncateAnsi(str, maxWidth) {
	const text = String(str ?? "");
	if (maxWidth <= 0) return "";
	let vis = 0;
	let out = "";
	let hasAnsi = false;
	let i = 0;
	while (i < text.length) {
		if (text[i] === "\x1b" && text[i + 1] === "[") {
			const end = text.indexOf("m", i + 2);
			if (end !== -1 && end - i <= 24) {
				hasAnsi = true;
				out += text.slice(i, end + 1);
				i = end + 1;
				continue;
			}
		}
		if (vis >= maxWidth) {
			// Replace last visible character with ellipsis so line never wraps
			let trimmed = out;
			let popped = false;
			for (let j = trimmed.length - 1; j >= 0; j--) {
				if (trimmed[j] === "m") {
					const esc = trimmed.lastIndexOf("\x1b[", j);
					if (esc !== -1) {
						j = esc;
						continue;
					}
				}
				trimmed = trimmed.slice(0, j) + trimmed.slice(j + 1);
				popped = true;
				break;
			}
			out = (popped ? trimmed : out) + "…";
			if (hasAnsi) out += "\x1b[0m";
			return out;
		}
		out += text[i];
		vis++;
		i++;
	}
	return out;
}

/**
 * Render an entire TUI screen atomically in place (`\x1b[H` + per-line `\x1b[K`
 * + trailing `\x1b[J`) without `\x1b[2J` scrollback flicker.
 */
function renderFrame(lines, { showCursor = false } = {}) {
	if (!IS_TTY) return;
	const cols = Math.max(20, (process.stdout.columns || 80) - 1);
	const flatLines = [];
	for (const item of lines) {
		for (const sub of String(item ?? "").split(/\r?\n/)) {
			flatLines.push(truncateAnsi(sub, cols));
		}
	}
	const cursorSeq = showCursor ? "\x1b[?25h" : "\x1b[?25l";
	let buf = `\x1b[H${cursorSeq}`;
	for (const line of flatLines) {
		buf += `${line}\x1b[K\n`;
	}
	buf += "\x1b[J";
	process.stdout.write(buf);
}

function printSummary(targetDir, selections) {
	const agentsDir = path.join(targetDir, ".agents", "agents");
	let count = 0;
	try {
		count = fs.existsSync(agentsDir)
			? fs.readdirSync(agentsDir).filter((f) => f.endsWith(".md")).length
			: 0;
	} catch {
		count = 0;
	}

	const createdLines = [];
	const exists = (rel) => {
		try {
			return fs.existsSync(path.join(targetDir, rel));
		} catch {
			return false;
		}
	};
	// Only claim what is actually on disk — a skipped scaffold (existing
	// artifacts/, dry-run, partial install) must not print phantom ✓ lines.
	if (exists(".agents")) createdLines.push(`    ✓ .agents/                        (core agent engine)`);
	if (exists("AGENTS.md")) createdLines.push(`    ✓ AGENTS.md                       (harness-agnostic guide)`);
	if (exists("agent.md")) createdLines.push(`    ✓ agent.md                        (agent quick reference)`);
	if (exists("artifacts")) createdLines.push(`    ✓ artifacts/                      (memory + output directories)`);

	const lines = [
		`\n============================================================`,
		`   VESPYR v${VERSION} — Installation Complete`,
		`============================================================`,
		``,
		`  Target:       ${targetDir}`,

		`  Harnesses:    ${selections.harnesses.join(", ") || "core only"}`,
		``,
		`  Created:`,
		...createdLines,
	];

	for (const adapter of HARNESS_ADAPTERS) {
		if (
			selections.harnesses.includes(adapter.id) &&
			typeof adapter.summaryLines === "function"
		) {
			for (const line of adapter.summaryLines({ count })) lines.push(line);
		}
	}

	lines.push(
		``,
		`  Next steps:`,
		`    1. Run /help-me to bootstrap your project context`,
		`    2. Type @founder or /validate-idea "your idea" to stress-test a concept`,
		`    3. See artifacts/memory/project-context.md for your project state`,

		``,
		`  Docs: https://github.com/lalulali/vespyr`,
		`  Report issues: https://github.com/lalulali/vespyr/issues`,
		`============================================================`,
	);

	console.log(lines.join("\n"));
}

function setupSignalHandler(targetDir, opts = {}) {
	// Scoped rollback: only a FRESH install in THIS session owns .agents/.
	// - Update/reconfigure paths reuse a pre-existing .agents/ — deleting it
	//   on Ctrl-C would destroy user data (P0-5). Guard with R.installed,
	//   which performFreshInstall sets only after it creates the dir.
	// - once (not on) + removable: repeated installs in one process (tests)
	//   must not stack handlers; teardownSignalHandler() removes it.
	// - lstat (not existsSync): created links may already be dangling
	//   (.agents/ swept first) — existsSync would miss them.
	const existedBefore = (() => {
		try {
			fs.lstatSync(path.join(targetDir, ".agents"));
			return true;
		} catch {
			return false;
		}
	})();
	const handler = () => {
		leaveTui();
		const isFreshSession = !R.dryRun && R.installed && !existedBefore;
		if (isFreshSession) {
			try {
				fs.rmSync(path.join(targetDir, ".agents"), {
					recursive: true,
					force: true,
				});
			} catch (e) {
				/* ignore */
			}
		}
		for (const link of R.createdLinks) {
			try {
				fs.lstatSync(link);
				fs.unlinkSync(link);
			} catch (e) {
				/* ignore — missing, dir-copy fallback, or already swept */
			}
		}
		try {
			for (const link of R.createdLinks) {
				try {
					const st = fs.lstatSync(link);
					if (st.isDirectory() && !st.isSymbolicLink()) {
						fs.rmSync(link, { recursive: true, force: true });
					}
				} catch {
					/* ignore */
				}
			}
		} catch {
			/* ignore */
		}
		if (isFreshSession) {
			console.log("\nInstallation cancelled. Partial fresh-install changes were removed.");
		} else {
			console.log("\nInstallation cancelled. Existing files preserved; partial new files may remain — re-run to repair.");
		}
		process.exit(130);
	};
	process.once("SIGINT", handler);
	setupSignalHandler._handler = handler;
	setupSignalHandler._target = targetDir;
}

function teardownSignalHandler() {
	if (setupSignalHandler._handler) {
		try {
			process.removeListener("SIGINT", setupSignalHandler._handler);
		} catch {
			/* ignore */
		}
		setupSignalHandler._handler = null;
	}
}

function clearScreen() {
	if (IS_TTY) process.stdout.write("\x1b[2J\x1b[H");
}

function getWizardSummaryLines() {
	const lines = [];
	if (wizardState.harnesses !== undefined) {
		lines.push(
			`  Harnesses: ${wizardState.harnesses.length ? wizardState.harnesses.join(", ") : "core only"}`,
		);
	}
	if (wizardState.scope !== undefined) {
		lines.push(`  Scope:     ${wizardState.scope}`);
	}
	if (wizardState.target !== undefined) {
		lines.push(`  Target:    ${wizardState.target}`);
	}
	if (wizardState.method !== undefined) {
		lines.push(`  Method:    ${wizardState.method}`);
	}
	if (wizardState.name !== undefined) {
		lines.push(`  Name:      ${wizardState.name}`);
	}
	if (wizardState.languageArtifacts !== undefined) {
		lines.push(`  Artifacts language: ${wizardState.languageArtifacts}`);
	}
	if (wizardState.externalSkills !== undefined) {
		lines.push(
			`  External skills: ${wizardState.externalSkills.length ? wizardState.externalSkills.join(", ") : "none"}`,
		);
	}
	if (lines.length === 0) return [];
	return [
		`  \x1b[2m── Current Selections ──\x1b[0m`,
		...lines,
		`  \x1b[2m────────────────────────\x1b[0m`,
	];
}

function printWizardSummary() {
	const lines = getWizardSummaryLines();
	if (lines.length > 0) {
		process.stdout.write("\n" + lines.join("\n") + "\n");
	}
}

	return {
		printSummary,
		setupSignalHandler,
		teardownSignalHandler,
		clearScreen,
		printWizardSummary,
		getWizardSummaryLines,
		enterTui,
		leaveTui,
		isInTui,
		renderFrame,
		truncateAnsi,
	};
}

module.exports = { createUi };
