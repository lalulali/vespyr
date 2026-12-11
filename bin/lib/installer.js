/**
 * Installer orchestration (02h §10 A2b): fresh install, update, global install,
 * reconfigure, artifact scaffolding, harness dispatch, uninstall sweeps.
 * Extracted verbatim from bin/cli.js. Platform helpers injected via
 * createInstaller(deps); harness behavior delegated to bin/lib/harnesses/*.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { R } = require("./state.js");
const PKG = require("../../package.json");
const linkUtils = require("./link-utils.js");
const { detectStack } = require("./detector.js");
// F2.3: hook configs are emitted per harness from the canonical registry.
const { emitHarnessHooks, removeHarnessHooks } = require("./hooks.js");
const { syncOpencodeSkills } = require("./harnesses/opencode.js");
const {
	ADAPTERS: HARNESS_ADAPTERS,
	HARNESS_OPTIONS,
	getAdapter: getHarnessAdapter,
	getGlobalPath,
} = require("./harnesses/index.js");

function createInstaller(deps) {
	const {
		log,
		logDry,
		logWarn,
		logError,
		askChecklist,
		askSingleChoice,
		askQuestion,
		detectRepository,
		detectMethod,
		performSyncDocs,
		getExistingUserNickname,
		updateUserNickname,
		writeManifest,
		performGenerateManifest,
		performVerify,
		removeStaleManifestFiles,
		detectInstalledHarnesses,
		installGitHook,
		setupSignalHandler,
		teardownSignalHandler,
		printSummary,
		clearScreen,
		printWizardSummary,
		enterTui = () => {},
		leaveTui = () => {},
		wizardState,
		ASCII_ART,
		VERSION,
		AGENTS_SRC,
	} = deps;
	const { handleConflict, createLinkOrCopy } = linkUtils;

	// Shared artifact-language picker (used by fresh install + reconfigure).
	// Conversation always mirrors the user — there is no chat setting (DNA 9).
	// Order MUST match LANG_LABELS index-for-index.
	const LANG_CODES = ["en", "id", "zh-Hans", "zh-Hant", "ja", "ko", "es", "pt", "de", "fr"];
	const LANG_LABELS = [
		"English (en)",
		"Bahasa Indonesia (id)",
		"简体中文 / Chinese Simplified (zh-Hans)",
		"繁體中文 / Chinese Traditional (zh-Hant)",
		"日本語 / Japanese (ja)",
		"한국어 / Korean (ko)",
		"Español / Spanish (es)",
		"Português / Portuguese (pt)",
		"Deutsch / German (de)",
		"Français / French (fr)",
	];

	// Read the artifact language currently on disk (defaults to 'en').
	function currentArtifactLanguage(targetDir) {
		try {
			const { readConfig } = require("../../.agents/scripts/lib/language_resolver.js");
			return readConfig(path.join(targetDir, ".agents", "config.yaml")).language.artifacts || "en";
		} catch {
			return "en";
		}
	}

	// Persist the artifact language and immediately sync the copy agents read
	// (project-context.md machine-state block). Returns the normalized code.
	function applyArtifactLanguage(targetDir, rawValue) {
		const { normalizeLanguage, writeConfigLanguage } = require("../../.agents/scripts/lib/language_resolver.js");
		const norm = normalizeLanguage(rawValue);
		writeConfigLanguage(path.join(targetDir, ".agents", "config.yaml"), { artifacts: norm.code });
		try {
			const { refreshArtifactLanguageLine } = require("../../.agents/scripts/session_start.js");
			refreshArtifactLanguageLine(path.join(targetDir, "artifacts", "memory", "project-context.md"));
		} catch {}
		return norm;
	}


function backupExistingArtifactsDir(targetDir) {
	const artifactsPath = path.join(targetDir, "artifacts");
	const backupPath = path.join(targetDir, `artifacts.backup.${Date.now()}`);
	if (R.dryRun) {
		logDry(`Would back up existing artifacts/ to ${path.basename(backupPath)}`);
		return backupPath;
	}
	fs.renameSync(artifactsPath, backupPath);
	return backupPath;
}

function scaffoldArtifacts(targetDir, projectName, userNickname = "User", stack = null, mode = "fresh") {
	const artifactsDir = path.join(targetDir, "artifacts");

	if (mode === "fresh" && fs.existsSync(artifactsDir)) {
		log("  Existing artifacts/ found, skipping.");
		return;
	}

	if (mode === "fresh-install" && fs.existsSync(artifactsDir)) {
		const backupPath = backupExistingArtifactsDir(targetDir);
		if (!R.dryRun) {
			log(`  Backed up existing artifacts/ to ${path.basename(backupPath)}`);
		}
	}

	if (R.dryRun) {
		if (mode === "replace") {
			logDry(`Would replace artifacts/ templates with fresh copies in ${targetDir}`);
		} else if (mode === "merge") {
			logDry(`Would merge missing artifacts/ directories and templates in ${targetDir}`);
		} else {
			logDry(`Would create artifacts/ directory tree in ${targetDir}`);
		}
		return;
	}

	const outputDirs = ["output"];
	const memoryDirs = [
		"memory/archive",
		"memory/session-summaries",
	];
	const inputDirs = [
		"input/data",
		"input/designs",
		"input/documents",
		"input/example",
		"input/flows",
		"input/prototype",
	];
	const allDirs = [
		"directions",
		"telemetry",
		...inputDirs,
		...outputDirs,
		...memoryDirs,
	];

	for (const dir of allDirs) {
		fs.mkdirSync(path.join(artifactsDir, dir), { recursive: true });
	}

	const memoryPath = path.join(artifactsDir, "memory");
	const isoDate = new Date().toISOString().split("T")[0];

	const templateFiles = {
		"project-context.md": `# Project Context

## [CORE]
Project: ${projectName} (startup)
Stack: ${stack || "None"}
Phase: validation
Sprint: none
Blockers: 0

## [IDENTITY]
User Nickname: ${userNickname}

## [OWNER PREFERENCES]
Standing preferences the owner has set for how agents work with them. Agents read these at session start and honor them without being reminded. Add or edit lines freely.
- **Communication:** Reply in plain, everyday language. Translate any unavoidable technical term (verdict tokens, AC codes, agent IDs, FinOps, SBOM, phase numbers) in-line the first time it appears. The owner should never have to ask for plain language — if they do, the default has failed (DNA 8).

<!-- BEGIN MACHINE STATE -->
## [RUNTIME STATE]
- Stack: ${stack || "None"}
- Git Branch: none
- Active Phase: validation
- Active Sprint: none
- Blocker Status: 0 active blockers
- Engine Version: ${PKG.version}
- Artifact Language: en (English — generated documents, specs, code comments, and commit messages; refreshed from .agents/config.yaml at session start)
<!-- END MACHINE STATE -->

## Session Activity
_(auto-populated on every session by @memory-controller / orchestrator_state.js)_

## Identity
- **Project Name**: ${projectName}
- **Repository**: ${detectRepository(targetDir)}
- **User Nickname**: ${userNickname}
- **Created**: ${isoDate}

## Technical
- **Stack**: ${stack ? stack : "None (Starting from scratch)"}
- **Architecture**: Not yet defined
- **Constraints**: None recorded

## Operation Mode
- **Default**: semi-autonomous

## Memory
- **Lessons Learned**: None yet
- **Active Decisions**: None yet
`,
		"active-decisions.md": "# Active Decisions\n\nNo decisions recorded yet.\n",
		"patterns-and-conventions.md": "# Patterns & Conventions\n\nNo patterns recorded yet.\n",
		"lessons-learned.md": "# Lessons Learned\n\nNo lessons recorded yet.\n",
		"blockers-and-risks.md": "# Blockers & Risks\n\nNo blockers or risks recorded yet.\n",
		"instincts.md": "# Instincts\n\nHouse-style principles auto-applied by `@memory-controller` at session start (F2.11–F2.15). Instincts are promoted from stable patterns by a human, loaded with highest priority under a ~200 token cap, and demoted by explicit decision — never on age alone.\n\n## Active Instincts\n\n(None yet — promote a stable pattern with `self_learn.js promote-instinct --approve`.)\n\n## Demoted Instincts\n\n(None yet.)\n",
	};

	for (const [filename, content] of Object.entries(templateFiles)) {
		const filePath = path.join(memoryPath, filename);
		if (mode === "merge" && fs.existsSync(filePath)) {
			continue;
		}
		fs.writeFileSync(filePath, content);
	}

	if (mode === "merge") {
		log("  Merged artifacts/ directory tree (existing files preserved).");
	} else if (mode === "replace") {
		log("  Replaced artifacts/ templates with fresh copies.");
	} else if (mode === "fresh-install") {
		log("  Scaffolded fresh artifacts/ directory tree.");
	}
}

function bootstrapRootDocs(targetDir, projectName, selectedHarnesses) {
	const canonicalFile = fs.existsSync(path.join(targetDir, ".agents", "templates", "system", "AGENTS.md.canonical"))
		? path.join(targetDir, ".agents", "templates", "system", "AGENTS.md.canonical")
		: fs.existsSync(path.join(targetDir, ".agents", "templates", "system", "agent.md.canonical"))
		? path.join(targetDir, ".agents", "templates", "system", "agent.md.canonical")
		: fs.existsSync(path.join(AGENTS_SRC, "templates", "system", "AGENTS.md.canonical"))
		? path.join(AGENTS_SRC, "templates", "system", "AGENTS.md.canonical")
		: path.join(AGENTS_SRC, "templates", "system", "agent.md.canonical");

	const canonicalContent = fs.existsSync(canonicalFile)
		? fs.readFileSync(canonicalFile, "utf8").replace(/\{Project Name\}/g, projectName)
		: "";

	const agentsMd = canonicalContent;
	const agentMd = canonicalContent;
	const claudeMd = canonicalContent.replace(/\.agents\//g, ".claude/");

	const agentsPath = path.join(targetDir, "AGENTS.md");
	const agentPath = path.join(targetDir, "agent.md");

	if (R.dryRun) {
		if (!fs.existsSync(agentsPath)) logDry(`Would create AGENTS.md`);
		if (!fs.existsSync(agentPath)) logDry(`Would create agent.md`);
		if (selectedHarnesses.includes("claude")) logDry(`Would create CLAUDE.md`);
		return;
	}

	if (!fs.existsSync(agentsPath)) fs.writeFileSync(agentsPath, agentsMd);
	if (!fs.existsSync(agentPath)) fs.writeFileSync(agentPath, agentMd);

	if (selectedHarnesses.includes("claude")) {
		const claudePath = path.join(targetDir, "CLAUDE.md");
		if (!fs.existsSync(claudePath)) fs.writeFileSync(claudePath, claudeMd);
	}
}

/**
 * Remove a CLAUDE.md left behind by an earlier Claude install once that harness
 * is gone. The content check keeps a hand-written CLAUDE.md untouched.
 */
function removeStaleClaudeMd(targetDir, selections) {
	if (selections.includes("claude")) return;
	const claudePath = path.join(targetDir, "CLAUDE.md");
	try {
		if (!fs.existsSync(claudePath)) return;
		const content = fs.readFileSync(claudePath, "utf8");
		if (
			!content.includes(".claude/") &&
			!content.includes(".agents/") &&
			!content.includes("Vespyr")
		) {
			return;
		}
		if (R.dryRun) {
			logDry(`Would remove stale CLAUDE.md (claude harness deselected)`);
			return;
		}
		fs.unlinkSync(claudePath);
	} catch {}
}

function writeVersionFile(targetDir) {
	const versionPath = path.join(targetDir, ".agents", ".vespyr-version");
	if (R.dryRun) {
		logDry(`Would write version file: ${versionPath}`);
		return;
	}
	const data = { version: VERSION, installed: new Date().toISOString() };
	fs.writeFileSync(versionPath, JSON.stringify(data, null, 2));
}

function getInstalledVersion(targetDir) {
	const versionPath = path.join(targetDir, ".agents", ".vespyr-version");
	if (!fs.existsSync(versionPath)) return null;
	try {
		const data = JSON.parse(fs.readFileSync(versionPath, "utf8"));
		return data.version || null;
	} catch (e) {
		return null;
	}
}

async function installHarnesses(targetDir, selections, method) {
	const agentsTarget = path.join(targetDir, ".agents");
	const ctx = {
		targetDir,
		agentsTarget,
		method,
		selections,
		dryRun: R.dryRun,
		handleConflict,
		createLinkOrCopy,
		log,
		logDry,
		logWarn,
	};

	for (const id of selections) {
		const adapter = getHarnessAdapter(id);
		if (adapter && adapter.dormant) {
			throw new Error(
				`Harness "${id}" is dormant in this release (cleanup-only, see 03c). Remove it from --harness or use uninstall to sweep a legacy install.`,
			);
		}
	}

	for (const adapter of HARNESS_ADAPTERS) {
		if (selections.includes(adapter.id)) {
			await adapter.install(ctx);
		}
	}

	// F2.3: emit the 13-hook wiring for each selected harness after its adapter
	// has created the config directory. No-op when no hooks-capable harness.
	emitHarnessHooks(targetDir, selections, { dryRun: R.dryRun, logDry });

	for (const adapter of HARNESS_ADAPTERS) {
		if (typeof adapter.postInstall === "function") {
			await adapter.postInstall(selections, ctx);
		}
	}
}

function uninstallHarnesses(targetDir, harnesses, isGlobal) {
	const ctx = {
		targetDir,
		isGlobal,
		agentsSrc: AGENTS_SRC,
		surgicallyCleanupAgentsDir,
		removeDirIfEmpty,
		// Adapters must be able to say what they deliberately left behind —
		// otherwise "Uninstall complete" can be printed over user data.
		log,
		logWarn,
	};
	for (const h of harnesses) {
		const adapter = getHarnessAdapter(h);
		if (adapter && typeof adapter.uninstall === "function") {
			adapter.uninstall(ctx);
		}
	}
	// Remove only the hook files Vespyr emitted; user-authored hooks survive.
	removeHarnessHooks(targetDir, harnesses);
}

function surgicallyCleanupAgentsDir(agentsTarget) {
	try {
		const stat = fs.lstatSync(agentsTarget);
		if (stat.isSymbolicLink()) {
			fs.unlinkSync(agentsTarget);
			return;
		}
	} catch (e) {
		return;
	}

	if (!fs.existsSync(agentsTarget)) return;

	// Delete core agents
	const agentsSrcDir = path.join(AGENTS_SRC, "agents");
	const targetAgentsDir = path.join(agentsTarget, "agents");
	if (fs.existsSync(agentsSrcDir) && fs.existsSync(targetAgentsDir)) {
		try {
			const coreAgents = fs.readdirSync(agentsSrcDir);
			for (const agent of coreAgents) {
				const targetAgentPath = path.join(targetAgentsDir, agent);
				try {
					fs.lstatSync(targetAgentPath);
				} catch {
					continue;
				}
				try {
					fs.rmSync(targetAgentPath, { recursive: true, force: true });
				} catch {}
			}
			// Also clean up any retired core agents (origin: core) so stale agents don't block folder cleanup
			try {
				const remaining = fs.readdirSync(targetAgentsDir);
				for (const file of remaining) {
					if (!file.endsWith(".md")) continue;
					const filePath = path.join(targetAgentsDir, file);
					try {
						const content = fs.readFileSync(filePath, "utf8");
						const match = content.match(/^(?:\uFEFF)?---\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)/);
						if (match && match[1].includes("origin: core")) {
							fs.rmSync(filePath, { recursive: true, force: true });
						}
					} catch {}
				}
			} catch {}
			removeDirIfEmpty(targetAgentsDir);
		} catch (e) {
			// ignore
		}
	}

	// Delete community skills Vespyr itself fetched (listed in the lockfile) and the lockfile.
	// Only the files it recorded go; anything the user added inside those folders stays.
	try {
		const ext = require("../../.agents/scripts/lib/external_skills.js");
		const lock = ext.readLock(agentsTarget);
		for (const [name, entry] of Object.entries(lock.skills)) {
			const skillDir = path.join(agentsTarget, "skills", name);
			for (const rel of Object.keys(entry.files || {})) {
				const f = path.join(skillDir, rel);
				if (!f.startsWith(skillDir + path.sep)) continue;
				try { fs.rmSync(f, { force: true }); } catch {}
			}
			// Prune folders left empty, deepest first.
			const prune = (d) => {
				let kids;
				try { kids = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
				for (const k of kids) if (k.isDirectory()) prune(path.join(d, k.name));
				removeDirIfEmpty(d);
			};
			prune(skillDir);
		}
		if (fs.existsSync(ext.lockPath(agentsTarget))) fs.rmSync(ext.lockPath(agentsTarget), { force: true });
	} catch {
		/* no lockfile, or unreadable: nothing of ours to remove */
	}

	// Delete core skills
	const skillsSrcDir = path.join(AGENTS_SRC, "skills");
	const targetSkillsDir = path.join(agentsTarget, "skills");
	if (fs.existsSync(skillsSrcDir) && fs.existsSync(targetSkillsDir)) {
		try {
			const coreSkills = fs.readdirSync(skillsSrcDir);
			for (const skill of coreSkills) {
				const targetSkillPath = path.join(targetSkillsDir, skill);
				try {
					fs.lstatSync(targetSkillPath);
				} catch {
					continue;
				}
				try {
					fs.rmSync(targetSkillPath, { recursive: true, force: true });
				} catch {}
			}
			removeDirIfEmpty(targetSkillsDir);
		} catch (e) {
			// ignore
		}
	}

	// Delete other core folders surgically: only entries shipped in AGENTS_SRC
	// are removed — user-added files inside these dirs survive. The old code
	// rmSync'd the whole folder, destroying user scripts/templates. Folders
	// with no source dir (commands/) hold only user content by definition,
	// so they are pruned solely when empty.
	const coreFolders = [
		"commands",
		"custom",
		"hooks",     // F2.1: lifecycle hook registry + README
		"plugins",   // F2.3: static OpenCode plugin
		"references",
		"registry",
		"scripts",
		"templates",
	];
	for (const folder of coreFolders) {
		const folderPath = path.join(agentsTarget, folder);
		try {
			fs.lstatSync(folderPath);
		} catch {
			continue;
		}
		let srcEntries = null;
		try {
			const srcFolderPath = path.join(AGENTS_SRC, folder);
			srcEntries = fs.readdirSync(srcFolderPath);
		} catch {
			srcEntries = null;
		}
		if (srcEntries === null) {
			removeDirIfEmpty(folderPath);
			continue;
		}
		for (const entry of srcEntries) {
			const p = path.join(folderPath, entry);
			try {
				fs.lstatSync(p);
			} catch {
				continue;
			}
			try {
				fs.rmSync(p, { recursive: true, force: true });
			} catch {}
		}
		removeDirIfEmpty(folderPath);
	}

	// Delete core files
	const coreFiles = [
		"GUARDRAILS.md",
		"TROUBLESHOOTING.md",
		"skills.md",
		"workflow.md",
		".vespyr-version",
		".vespyr-manifest.json",
		"manifest.json",
		"config.yaml",
		"package.json",
		"package-lock.json",
		".gitignore",
		".DS_Store",
	];
	for (const file of coreFiles) {
		const filePath = path.join(agentsTarget, file);
		try {
			fs.lstatSync(filePath);
		} catch {
			continue;
		}
		try {
			const st = fs.lstatSync(filePath);
			if (st.isDirectory() && !st.isSymbolicLink()) continue;
			fs.unlinkSync(filePath);
		} catch (e) {}
	}

	// Vendored runtime deps: installed by wholesale copy (the update path
	// already overwrites this tree wholesale), so removal is wholesale too.
	try {
		const nm = path.join(agentsTarget, "node_modules");
		try {
			fs.lstatSync(nm);
			fs.rmSync(nm, { recursive: true, force: true });
		} catch {}
	} catch {}

	// Transient runtime state (locks, session pointer, ledger): safe to drop
	// on uninstall — durable memory lives in artifacts/, not here.
	try {
		const stDir = path.join(agentsTarget, "state");
		try {
			fs.lstatSync(stDir);
			fs.rmSync(stDir, { recursive: true, force: true });
		} catch {}
	} catch {}

	// Sweep backup litter (*.bak-*, *.backup.*, .bak) so uninstall leaves no
	// poison for a future verify. User content outside these patterns stays.
	try {
		const sweep = (dir) => {
			let entries;
			try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
			for (const ent of entries) {
				const full = path.join(dir, ent.name);
				if (ent.name === ".bak" && ent.isDirectory()) {
					try { fs.rmSync(full, { recursive: true, force: true }); } catch {}
				} else if (ent.isDirectory() && !ent.isSymbolicLink()) {
					sweep(full);
				} else if (ent.isFile() && (ent.name.includes(".bak-") || ent.name.includes(".backup."))) {
					try { fs.unlinkSync(full); } catch {}
				}
			}
		};
		if (fs.existsSync(agentsTarget)) sweep(agentsTarget);
	} catch {}

	// Delete the directory if it is empty
	removeDirIfEmpty(agentsTarget);
}

function removeDirIfEmpty(dirPath) {
	try {
		if (fs.existsSync(dirPath)) {
			const stat = fs.lstatSync(dirPath);
			if (stat.isDirectory()) {
				const files = fs.readdirSync(dirPath).filter((f) => f !== ".DS_Store");
				if (files.length === 0) {
					fs.rmSync(dirPath, { recursive: true, force: true });
				}
			}
		}
	} catch (e) {
		// ignore
	}
}

	// ---- External skills (03a): picked at init/update, fetched at a pinned commit ----
	// The interactive external-skills section is paused until the curated catalog lands.
	// Explicit --external-skills flags still install; only the picker is commented out.
	const EXTERNAL_SKILLS_SECTION_ENABLED = false;
	function externalSkillsLib() {
		return require("../../.agents/scripts/lib/external_skills.js");
	}

	/** Names the user wants. Flags win; --yes and non-interactive shells pick nothing. */
	async function selectExternalSkills(targetDir, flags, { showBack = false, initialSelections = [] } = {}) {
		const none = { names: [], asked: false, back: false };
		if (Array.isArray(flags.externalSkills)) return { names: flags.externalSkills, asked: false, back: false };
		if (!EXTERNAL_SKILLS_SECTION_ENABLED) return none;
		if (flags.yes || !process.stdin.isTTY || !process.stdout.isTTY) return none;
		const ext = externalSkillsLib();
		let catalog;
		let lock;
		try {
			catalog = ext.loadCatalog(AGENTS_SRC);
			lock = ext.readLock(path.join(targetDir, ".agents"));
		} catch (e) {
			logWarn(`External skills unavailable: ${e.message}`);
			return none;
		}
		const list = ext.choices(catalog, lock).filter((c) => c.status !== "installed");
		if (list.length === 0) return none;
		const options = list.map((c) => {
			const tag = c.status === "update" ? " [update available]" : "";
			const style = c.style_altering ? " [changes output style, off by default]" : "";
			return {
				id: c.name,
				group: c.group === "recommended" ? "Recommended" : "Extras (opt-in)",
				label: `${c.name}${tag}${style}`,
				description: `${c.description} (${c.license})`,
			};
		});
		const picked = await askChecklist(
			"Select optional community skills (leave empty & press Enter to skip):",
			options,
			showBack,
			initialSelections,
			{
				showCoreMandatory: false,
				wizardKey: "externalSkills",
			},
		);
		if (picked && picked.back) return { names: [], asked: false, back: true };
		return { names: Array.isArray(picked) ? picked : [], asked: true, back: false };
	}

	/** Fetch, verify and write the chosen skills. Never throws; a failure skips that skill. */
	async function applyExternalSkills(targetDir, names) {
		if (!names || names.length === 0) return false;
		if (R.dryRun) {
			logDry(`Would fetch external skill(s): ${names.join(", ")} (pinned commit, hash-checked, pattern-scanned; not reviewed by you)`);
			return false;
		}
		const ext = externalSkillsLib();
		try {
			const catalog = ext.loadCatalog(AGENTS_SRC);
			const res = await ext.installSelected(path.join(targetDir, ".agents"), names, { catalog, log, logWarn });
			if (res.skipped.length > 0) {
				logWarn(`  ${res.skipped.length} external skill(s) skipped; the rest of the install is unaffected.`);
			}
			return res.installed.length + res.upgraded.length > 0;
		} catch (e) {
			logWarn(`External skills skipped: ${e.message}`);
			return false;
		}
	}

	/**
	 * After harness files exist: re-pin the manifest (adapters write command stubs for the new
	 * skills after the first pin), refresh the OpenCode list, and verify the whole tree.
	 */
	function finishExternalSkills(targetDir, touched, flags) {
		if (R.dryRun) return;
		const ext = externalSkillsLib();
		const agents = path.join(targetDir, ".agents");
		let installedCount = 0;
		try {
			installedCount = Object.keys(ext.readLock(agents).skills).length;
		} catch {
			/* corrupt lockfile: leave it for verify to report */
		}
		// A plain update changes nothing here, but the harness step just rewrote the command
		// stubs for installed external skills, so the manifest still has to be re-pinned.
		if (!touched && installedCount === 0) return;
		performGenerateManifest(targetDir, flags);
		try {
			const r = syncOpencodeSkills(path.join(targetDir, "opencode.json"), {
				skillsDir: path.join(agents, "skills"),
				catalog: ext.loadCatalog(AGENTS_SRC),
				lock: ext.readLock(agents),
				mode: "external",
			});
			if (r.changed) log(`  opencode.json: skill list updated (+${r.added.length} -${r.removed.length})`);
		} catch (e) {
			logWarn(`Could not update opencode.json skill list: ${e.message}`);
		}
		performVerify(targetDir, { json: false });
	}

async function performFreshInstall(targetDir, flags) {
	log(`\n  Installing Vespyr v${VERSION} to ${targetDir}...\n`);

	setupSignalHandler(targetDir);

	let selections = flags.harnesses.length > 0 ? flags.harnesses : [];
	let method = "symlink";
	let userNickname = "User";
	// Artifact language: conversation always mirrors the user (DNA 9 Rule 1),
	// so the wizard only picks the artifacts (documents/code/commits) language.
	let languageArtifacts = flags.languageArtifacts || null;
	let externalSelection = Array.isArray(flags.externalSkills) ? flags.externalSkills : [];
	let externalAsked = false;
	let externalTouched = false;

	if (!flags.yes) {
		let currentStep = 0;
		// "external" is commented out until the curated catalog lands; the picker is paused above.
		const steps = ["harnesses", "scope", "path", "method", "name", "language", /* "external", */ "confirm"];

		enterTui();
		try {
			while (currentStep < steps.length) {
				const step = steps[currentStep];

				if (step === "harnesses") {
					const harnessResult = await askChecklist(
						"Select harness integrations to configure:",
						HARNESS_OPTIONS,
						currentStep > 0,
						selections,
					);
					if (harnessResult.back) {
						// Can't go back from first step, so just stay here
						continue;
					}
					selections = harnessResult;
					wizardState.harnesses = selections;
					currentStep++;
				} else if (step === "scope") {
					const scopeChoice = await askSingleChoice(
						"Select installation scope:",
						[
							"Project-level (Install in current workspace)",
							"Global (Install in user home/global environment paths)",
							"← Back",
						],
					);
					if (scopeChoice === 2) {
						currentStep--;
					} else {
						wizardState.scope = scopeChoice === 0 ? "Project-level" : "Global";
						currentStep++;
					}
				} else if (step === "path") {
					if (wizardState.scope === "Global") {
						currentStep++;
						continue;
					}
					const pathChoice = await askSingleChoice("Select target directory:", [
						"Current directory (.)",
						"Custom path (Enter a custom folder path)",
						"← Back",
					]);
					if (pathChoice === 2) {
						currentStep--;
					} else if (pathChoice === 1) {
						const customPath = await askQuestion("Enter custom path", ".");
						targetDir = path.resolve(customPath);
						wizardState.target = targetDir;
						currentStep++;
					} else {
						wizardState.target = targetDir;
						currentStep++;
					}
				} else if (step === "method") {
					const methodChoice = await askSingleChoice(
						"Select harness link method (.agents/ core is always copied):",
						[
							"Symlink (Recommended - harness links reference .agents/, updates propagate)",
							"Copy (Static copies of harness files; .agents/ core is still copied)",
							"← Back",
						],
					);
					if (methodChoice === 2) {
						currentStep--;
						// Global scope skips the path step on the way forward, so
						// skip it on the way back too — land on scope, not path.
						if (wizardState.scope === "Global") currentStep--;
					} else {
						method = methodChoice === 0 ? "symlink" : "copy";
						wizardState.method = method;
						currentStep++;
					}
				} else if (step === "name") {
					userNickname = await askQuestion(
						"What should the agent call you? (e.g., Lyor, Laura)",
						userNickname || "User",
					);
					userNickname =
						userNickname.replace(/[^a-zA-Z0-9\s\-_.]/g, "") || "User";
					wizardState.name = userNickname;
					currentStep++;
				} else if (step === "language") {
					// Artifact output language (PRDs, ADRs, specs, code docs, commits).
					// Conversation always mirrors the user — there is no chat setting.
					// Cursor defaults to the already-chosen language (flag or a prior
					// pass through this step), else English.
					const preIdx = languageArtifacts ? LANG_CODES.indexOf(languageArtifacts) : 0;
					const langChoice = await askSingleChoice(
						"Select the language for generated documents & code comments (chat always mirrors you):",
						[...LANG_LABELS, "← Back"],
						preIdx >= 0 ? preIdx : 0,
					);
					if (langChoice === LANG_CODES.length) {
						currentStep--;
					} else {
						languageArtifacts = LANG_CODES[langChoice];
						wizardState.languageArtifacts = languageArtifacts;
						currentStep++;
					}
				} else if (step === "external") {
					const picked = await selectExternalSkills(targetDir, flags, {
						showBack: true,
						initialSelections: externalSelection,
					});
					if (picked.back) {
						currentStep--;
					} else {
						externalSelection = picked.names;
						externalAsked = picked.asked;
						wizardState.externalSkills = externalSelection;
						currentStep++;
					}
				} else if (step === "confirm") {
					wizardState.externalSkills = externalSelection;
					const confirmChoice = await askSingleChoice(
						"Proceed with installation?",
						["Yes, install now", "← Back to edit", "Cancel installation"],
					);
					if (confirmChoice === 0) {
						break;
					} else if (confirmChoice === 1) {
						// Back to the previous page, not the wizard start. The external-skills page
						// is skipped silently when there was nothing to ask, so land on language then.
						currentStep = externalAsked ? steps.indexOf("external") : steps.indexOf("language");
					} else {
						leaveTui();
						log("\n  Installation cancelled.\n");
						process.exit(0);
					}
				}
			}
		} finally {
			leaveTui();
		}
	}

	// Handle global vs project-level install
	if (wizardState.scope === "Global") {
		await performGlobalInstall(selections, method, userNickname);
		return;
	}

	if (!fs.existsSync(targetDir)) {
		if (R.dryRun) {
			logDry(`Would create directory: ${targetDir}`);
		} else {
			fs.mkdirSync(targetDir, { recursive: true });
		}
	}

	const agentsTarget = path.join(targetDir, ".agents");

	if (R.dryRun) {
		logDry(`Would copy .agents/ to ${agentsTarget}`);
	} else {
		if (!fs.existsSync(agentsTarget)) {
			fs.mkdirSync(agentsTarget, { recursive: true });
		} else {
			removeStaleManifestFiles(targetDir);
		}
		fs.cpSync(AGENTS_SRC, agentsTarget, { recursive: true, dereference: true });
		R.installed = true;
		externalTouched = await applyExternalSkills(targetDir, externalSelection);
	}
	if (R.dryRun) await applyExternalSkills(targetDir, externalSelection);

	writeVersionFile(targetDir);
	// Pin the just-materialized tree: shipping the repo manifest would
	// fail the first verify (stale hashes + foreign files_root scope).
	// Safe from TOFU: install/update just built this tree from source.
	performGenerateManifest(targetDir, flags);

	const projectName = flags.projectName || path.basename(targetDir);
	if (flags.userNickname) {
		userNickname =
			flags.userNickname.replace(/[^a-zA-Z0-9\s\-_.]/g, "") || "User";
	}
	const resolvedStack = flags.stack || detectStack(targetDir);
	log(`  Stack: ${resolvedStack}${flags.stack ? " (--stack)" : " (auto-detected)"}`);
	scaffoldArtifacts(targetDir, projectName, userNickname, resolvedStack);
	installGitHook(targetDir);
	bootstrapRootDocs(targetDir, projectName, selections);
	performSyncDocs(targetDir, selections);
	await installHarnesses(targetDir, selections, method);
	finishExternalSkills(targetDir, externalTouched, flags);

	if (languageArtifacts) {
		try {
			const { normalizeLanguage, writeConfigLanguage } = require("../../.agents/scripts/lib/language_resolver.js");
			const norm = normalizeLanguage(languageArtifacts);
			const configPath = path.join(targetDir, ".agents", "config.yaml");
			// conversation always mirrors the user (DNA 9 Rule 1); only pin the artifacts language.
			writeConfigLanguage(configPath, { artifacts: norm.code });
			log(`  Language: artifact output set to ${norm.code} (${norm.name});`);
		} catch (e) {}
	}

	if (!R.dryRun) {
		printSummary(targetDir, { harnesses: selections });
	}
	try {
		if (typeof teardownSignalHandler === "function") teardownSignalHandler();
	} catch {}
}

/**
 * B1 (02h §10): before an update overwrites .agents/, any existing file whose
 * content differs from the incoming copy is preserved as `<file>.bak-YYYYMMDD`.
 * Unmodified files produce no backup noise. Same-day re-updates append a
 * counter (`bak-YYYYMMDD-1`, `-2`, …) instead of silently skipping the second
 * backup — the old existsSync guard overwrote customized content with no
 * recovery path.
 */
function backupCustomizedFiles(agentsTarget, sourceDir) {
	const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
	const bakDir = path.join(agentsTarget, ".bak");
	let backedUp = 0;
	const walk = (srcDir, relDir) => {
		const entries = fs.readdirSync(srcDir, { withFileTypes: true });
		for (const entry of entries) {
			const srcPath = path.join(srcDir, entry.name);
			const relPath = path.join(relDir, entry.name);
			const dstPath = path.join(agentsTarget, relPath);
			if (entry.isDirectory()) {
				walk(srcPath, relPath);
			} else if (entry.isFile()) {
				if (!fs.existsSync(dstPath)) continue;
				try {
					const incoming = fs.readFileSync(srcPath);
					const current = fs.readFileSync(dstPath);
					if (!incoming.equals(current)) {
						const bakDstDir = path.join(bakDir, relDir);
						fs.mkdirSync(bakDstDir, { recursive: true });
						let bakPath = path.join(bakDstDir, `${entry.name}.bak-${today}`);
						let n = 1;
						while (fs.existsSync(bakPath)) {
							try {
								const prev = fs.readFileSync(bakPath);
								if (prev.equals(current)) break; // identical backup already exists
							} catch {}
							bakPath = path.join(bakDstDir, `${entry.name}.bak-${today}-${n++}`);
							if (n > 100) break;
						}
						let needsWrite = true;
						try {
							if (fs.existsSync(bakPath) && fs.readFileSync(bakPath).equals(current)) {
								needsWrite = false;
							}
						} catch {}
						if (needsWrite) {
							fs.copyFileSync(dstPath, bakPath);
							backedUp++;
						}
					}
				} catch (e) {}
			}
		}
	};
	if (fs.existsSync(agentsTarget)) walk(sourceDir, "");
	return backedUp;
}

async function performUpdate(targetDir, flags) {
	log(`\n  Updating Vespyr in ${targetDir}...\n`);

	const agentsTarget = path.join(targetDir, ".agents");
	const prevVersion = getInstalledVersion(targetDir);

	if (R.dryRun) {
		logDry(`Would overwrite .agents/ with v${VERSION}`);
		logDry(`Would preserve artifacts/ directory`);
		logDry(`Would recompile all harness files`);
		return;
	}

	if (!fs.existsSync(agentsTarget)) {
		fs.mkdirSync(agentsTarget, { recursive: true });
	}

	// Preserve user's existing config.yaml settings (language + step_tracking) across updates
	const existingConfigPath = path.join(agentsTarget, "config.yaml");
	let savedConfig = null;
	if (fs.existsSync(existingConfigPath)) {
		try {
			const { readConfig } = require("../../.agents/scripts/lib/language_resolver.js");
			const cfg = readConfig(existingConfigPath);
			savedConfig = {
				artifacts: cfg.language.artifacts,
				step_tracking: cfg.step_tracking,
			};
		} catch (e) {
			try {
				const bakDir = path.join(agentsTarget, ".bak");
				fs.mkdirSync(bakDir, { recursive: true });
				fs.copyFileSync(existingConfigPath, path.join(bakDir, `config.yaml.corrupted-${Date.now()}`));
				logWarn("Existing config.yaml was corrupted; backed up to .bak/ and refreshed defaults.");
			} catch {}
		}
	}

	const customized = backupCustomizedFiles(agentsTarget, AGENTS_SRC);
	if (customized > 0) {
		log(`  Preserved ${customized} customized file(s) in .agents/.bak/`);
	}

	// External skills are chosen before the copy so the prompt shows what the new catalog offers.
	const externalSelection = (await selectExternalSkills(targetDir, flags)).names;

	removeStaleManifestFiles(targetDir);
	fs.cpSync(AGENTS_SRC, agentsTarget, { recursive: true, dereference: true });
	const externalTouched = await applyExternalSkills(targetDir, externalSelection);

	// Restore user's custom config settings (language + step_tracking) if present.
	// The cpSync above overwrote config.yaml with the shipped defaults, so any
	// hand-edited value must be written back here.
	if (savedConfig) {
		try {
			const { writeConfigLanguage, writeConfigStepTracking } = require("../../.agents/scripts/lib/language_resolver.js");
			if (savedConfig.artifacts) writeConfigLanguage(existingConfigPath, { artifacts: savedConfig.artifacts });
			if (savedConfig.step_tracking) writeConfigStepTracking(existingConfigPath, savedConfig.step_tracking);
		} catch (e) {}
	}

	writeVersionFile(targetDir);
	// Pin the just-materialized tree: shipping the repo manifest would
	// fail the first verify (stale hashes + foreign files_root scope).
	// Safe from TOFU: install/update just built this tree from source.
	performGenerateManifest(targetDir, flags);

	let installedHarnesses = detectInstalledHarnesses(targetDir, false);
	let method = detectMethod(targetDir, false);

	const projectName = path.basename(targetDir);
	bootstrapRootDocs(targetDir, projectName, installedHarnesses);
	performSyncDocs(targetDir, installedHarnesses);
	removeStaleClaudeMd(targetDir, installedHarnesses);

	await installHarnesses(targetDir, installedHarnesses, method);
	finishExternalSkills(targetDir, externalTouched, flags);

	log(`  Updated from v${prevVersion || "unknown"} to v${VERSION}`);
	log(`  Harnesses recompiled: ${installedHarnesses.join(", ") || "none"}`);
	log(`  artifacts/ preserved.\n`);
}

async function performGlobalInstall(selections, method, userNickname, flags = {}) {
	const globalAgentsDir = getGlobalPath("agents");
	const home = os.homedir();

	log(`\n  Installing Vespyr v${VERSION} globally...\n`);

	if (R.dryRun) {
		logDry(`Would copy .agents/ to ${globalAgentsDir}`);
		for (const h of selections) {
			const gp = getGlobalPath(h);
			if (gp) logDry(`Would create ${h} link at ${gp}`);
		}
		return;
	}

	// Copy .agents/ to ~/.agents/
	if (!fs.existsSync(globalAgentsDir)) {
		fs.mkdirSync(globalAgentsDir, { recursive: true });
	}
	fs.cpSync(AGENTS_SRC, globalAgentsDir, { recursive: true });

	// Write version file
	const versionPath = path.join(globalAgentsDir, ".vespyr-version");
	const data = {
		version: VERSION,
		installed: new Date().toISOString(),
		global: true,
	};
	fs.writeFileSync(versionPath, JSON.stringify(data, null, 2));
	// Pin the just-materialized tree (hashed + legacy manifests). Targeting
	// `home` works because the manifest machinery is layout-agnostic: the
	// agents dir resolves to ~/.agents and the files_root scope is simply
	// absent there. NOTE: never call writeManifest(globalAgentsDir) here — it
	// appends "/.agents" itself and used to crash global installs with ENOENT.
	performGenerateManifest(home, flags);

	if (!selections.includes("opencode")) {
		const globalCommands = path.join(globalAgentsDir, "commands");
		if (fs.existsSync(globalCommands)) {
			try {
				const srcCommands = path.join(AGENTS_SRC, "commands");
				const core = fs.existsSync(srcCommands) ? fs.readdirSync(srcCommands) : [];
				for (const entry of core) {
					try { fs.rmSync(path.join(globalCommands, entry), { recursive: true, force: true }); } catch {}
				}
				if (fs.readdirSync(globalCommands).length === 0) {
					fs.rmSync(globalCommands, { recursive: true, force: true });
				}
			} catch {}
		}
	}

	// Global harness emission delegates to the same adapters as local
	// installs (single geometry owner). The old harnessLinkMap duplicated
	// adapter paths here and drifted: cursor/github/windsurf created empty
	// dirs with no emission, kiro diverged from kiro.js fallback chain.
	const globalCtx = {
		targetDir: home,
		agentsTarget: globalAgentsDir,
		method,
		selections,
		dryRun: R.dryRun,
		handleConflict,
		createLinkOrCopy,
		log,
		logDry,
		logWarn,
	};
	for (const h of selections) {
		const adapter = getHarnessAdapter(h);
		if (!adapter) continue;
		if (adapter.dormant) {
			logWarn(`Skipping dormant harness "${h}" for global install (cleanup-only).`);
			continue;
		}
		if (typeof adapter.install !== "function") continue;
		if (h === "opencode" || h === "claude") {
			const globalTarget = getGlobalPath(h);
			if (!globalTarget) continue;
			handleConflict(globalTarget, h, home, method);
			let needsCreate = false;
			try { fs.lstatSync(globalTarget); } catch { needsCreate = true; }
			if (needsCreate) {
				createLinkOrCopy(globalAgentsDir, globalTarget, "dir", method);
			}
		} else {
			try {
				await adapter.install(globalCtx);
			} catch (e) {
				logWarn(`Global harness "${h}" install failed: ${e.message}`);
			}
		}
	}
	for (const adapter of HARNESS_ADAPTERS) {
		if (typeof adapter.postInstall === "function") {
			try {
				await adapter.postInstall(selections, { ...globalCtx, agentsTarget: globalAgentsDir });
			} catch {}
		}
	}

	log(`  Global install complete.`);
	log(`  .agents/ installed to: ${globalAgentsDir}`);
	log(`  Harnesses configured: ${selections.join(", ") || "none"}\n`);
}

async function performReconfigure(targetDir, flags) {
	log(`\n  Reconfiguring Vespyr in ${targetDir}...\n`);

	// 1. Detect if it's a global installation
	const agentsTarget = path.join(targetDir, ".agents");
	let isGlobal = false;
	const versionPath = path.join(agentsTarget, ".vespyr-version");
	if (fs.existsSync(versionPath)) {
		try {
			const data = JSON.parse(fs.readFileSync(versionPath, "utf8"));
			isGlobal = !!data.global;
		} catch (e) {}
	}
	if (!isGlobal && targetDir === os.homedir()) {
		isGlobal = true;
	}

	// Detect previously installed harnesses
	let prevHarnesses = detectInstalledHarnesses(targetDir, isGlobal);

	// --yes without --harness keeps the current set: wiping every harness
	// integration on a bare `reconfigure --yes` would be a surprise.
	let selections = flags.harnesses.length > 0 ? flags.harnesses : prevHarnesses;
	let method = detectMethod(targetDir, isGlobal);
	let userNickname = getExistingUserNickname(targetDir);

	// Artifact language: default to what's already configured. --yes keeps it
	// unless --language-artifacts is passed; interactive lets you change it.
	const prevArtifactLanguage = currentArtifactLanguage(targetDir);
	let languageArtifacts = flags.languageArtifacts || prevArtifactLanguage;

	// step_tracking is user-owned and NOT reconfigured here — but the core
	// refresh (cpSync) below overwrites config.yaml with the shipped default,
	// so capture the current value and restore it afterward (same bug class as
	// the update path). Hand-edited `off` must not silently revert to `silent`.
	let prevStepTracking = 'off';
	try {
		const { readConfig } = require("../../.agents/scripts/lib/language_resolver.js");
		prevStepTracking = readConfig(path.join(agentsTarget, "config.yaml")).step_tracking || 'off';
	} catch {}

	if (!flags.yes) {
		selections = await askChecklist(
			"Select harness integrations to configure:",
			HARNESS_OPTIONS,
			false,
			prevHarnesses,
		);

		const methodChoice = await askSingleChoice(
			"Select harness link method (.agents/ core is always copied):",
			[
				"Symlink (Recommended - harness links reference .agents/, updates propagate)",
				"Copy (Static copies of harness files; .agents/ core is still copied)",
			],
		);
		method = methodChoice === 0 ? "symlink" : "copy";

		const contextPath = path.join(
			targetDir,
			"artifacts",
			"memory",
			"project-context.md",
		);
		if (fs.existsSync(contextPath)) {
			userNickname = await askQuestion(
				"What should the agent call you? (e.g., Lyor, Laura)",
				userNickname,
			);
			userNickname = userNickname.replace(/[^a-zA-Z0-9\s\-_.]/g, "") || "User";
			updateUserNickname(targetDir, userNickname);
		}

		// Artifact language — pre-select the current value so "keep as-is" is
		// the default (cursor starts on the current choice; Enter keeps it).
		const curIdx = LANG_CODES.indexOf(prevArtifactLanguage);
		const labels = LANG_LABELS.map((l, i) =>
			i === curIdx ? `${l}  — current` : l,
		);
		const langChoice = await askSingleChoice(
			"Select the language for generated documents & code comments (chat always mirrors you):",
			labels,
			curIdx >= 0 ? curIdx : 0,
		);
		languageArtifacts = LANG_CODES[langChoice] || prevArtifactLanguage;
	}

	// Uninstall deselected harnesses
	const removedHarnesses = prevHarnesses.filter((h) => !selections.includes(h));
	if (removedHarnesses.length > 0) {
		uninstallHarnesses(targetDir, removedHarnesses, isGlobal);
	}

	// Refresh .agents/ core so reconfigure also picks up version bumps.
	// Previously reconfigure refreshed docs+harnesses only, leaving stale
	// core files until a separate `update` run.
	if (!R.dryRun && !isGlobal) {
		try {
			backupCustomizedFiles(agentsTarget, AGENTS_SRC);
		} catch {}
		removeStaleManifestFiles(targetDir);
		try {
			fs.cpSync(AGENTS_SRC, agentsTarget, { recursive: true, dereference: true });
		} catch (e) {
			logWarn(`Core refresh during reconfigure failed: ${e.message}`);
		}
		writeVersionFile(targetDir);
		// Pin the just-materialized tree: shipping the repo manifest would
	// fail the first verify (stale hashes + foreign files_root scope).
	// Safe from TOFU: install/update just built this tree from source.
	performGenerateManifest(targetDir, flags);
	}

	const projectName = path.basename(targetDir);
	bootstrapRootDocs(targetDir, projectName, selections);
	// Stale CLAUDE.md: claude harness deselected but doc left behind.
	removeStaleClaudeMd(targetDir, selections);
	performSyncDocs(targetDir, selections);

	await installHarnesses(targetDir, selections, method);

	// Apply the artifact language AFTER the core refresh above — the cpSync
	// overwrote config.yaml with the shipped default (artifacts: en), so we
	// re-apply the kept/chosen value here and live-sync project-context.
	if (!isGlobal) {
		try {
			const norm = applyArtifactLanguage(targetDir, languageArtifacts);
			log(`  Artifact language: ${norm.code} (${norm.name}).`);
		} catch (e) {}
		// Restore the user's step_tracking (the cpSync reset it to the shipped
		// default). reconfigure does not change step_tracking, only preserves it.
		try {
			const { writeConfigStepTracking } = require("../../.agents/scripts/lib/language_resolver.js");
			writeConfigStepTracking(path.join(agentsTarget, "config.yaml"), prevStepTracking);
		} catch (e) {}
	}

	log(`  Reconfiguration complete.`);
	log(`  Harnesses: ${selections.join(", ") || "core only"}\n`);
}

	return {
		scaffoldArtifacts,
		backupExistingArtifactsDir,
		bootstrapRootDocs,
		writeVersionFile,
		getInstalledVersion,
		installHarnesses,
		uninstallHarnesses,
		surgicallyCleanupAgentsDir,
		removeDirIfEmpty,
		performFreshInstall,
		performUpdate,
		performGlobalInstall,
		performReconfigure,
	};
}

module.exports = { createInstaller };
