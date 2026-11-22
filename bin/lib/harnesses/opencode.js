/**
 * opencode harness adapter — .opencode -> .agents symlink, plus the
 * commands-folder sweep that runs when opencode is NOT selected.
 * Part of the 02h §10 harness-layer extraction (A2a).
 */
const fs = require("fs");
const path = require("path");
const os = require("os");

/** Generated command marker. Lives inside YAML frontmatter so the file still
 *  parses as an OpenCode command; lets us refresh our own files without ever
 *  overwriting a command the owner wrote by hand. */
const COMMAND_MARKER = "# vespyr-generated OpenCode skill command";

function readSkillDescription(skillPath) {
  try {
    const text = fs.readFileSync(skillPath, "utf8");
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!frontmatter) return null;
    const line = frontmatter[1].split(/\r?\n/).find((l) => /^description\s*:/i.test(l));
    if (!line) return null;
    let value = line.replace(/^description\s*:\s*/i, "").trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (value.length > 200) value = `${value.slice(0, 200).replace(/\s+\S*$/, "")}…`;
    return value || null;
  } catch {
    return null;
  }
}

/** Emit one OpenCode slash command per installed Vespyr skill. The command
 *  asks the agent to load the skill with its `skill` tool, so it works without
 *  relying on `@skill-id` mention expansion inside command templates. */
function generateSkillCommands(agentsTarget, opts = {}) {
  const skillsDir = path.join(agentsTarget, "skills");
  const commandsDir = path.join(agentsTarget, "commands");
  let ids = [];
  try {
    ids = fs.readdirSync(skillsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() || entry.isSymbolicLink())
      .map((entry) => entry.name)
      .filter((id) => id[0] !== "." && fs.existsSync(path.join(skillsDir, id, "SKILL.md")))
      .sort();
  } catch {
    return { created: [], skipped: [] };
  }
  if (ids.length === 0) return { created: [], skipped: [] };

  const created = [];
  const skipped = [];
  for (const id of ids) {
    const file = path.join(commandsDir, `${id}.md`);
    let existing = null;
    try { existing = fs.readFileSync(file, "utf8"); } catch { /* absent */ }
    if (existing && !existing.includes(COMMAND_MARKER)) {
      skipped.push(id); // never clobber an owner-authored command
      continue;
    }
    const description = readSkillDescription(path.join(skillsDir, id, "SKILL.md")) || `Vespyr skill: ${id}`;
    const body = [
      "---",
      `description: ${JSON.stringify(description)}`,
      COMMAND_MARKER,
      "---",
      "",
      `Load the \`${id}\` skill using the skill tool and follow its workflow. $ARGUMENTS`,
      "",
    ].join("\n");
    if (!opts.dryRun) {
      fs.mkdirSync(commandsDir, { recursive: true });
      fs.writeFileSync(file, body, "utf8");
    }
    created.push(id);
  }
  return { created, skipped };
}

/** V2 silently skips an agent whose frontmatter carries `model: -`: that is
 *  Vespyr's "inherit" placeholder, not a `provider/model` id. Absence of
 *  `model` already means inherit, so drop the placeholder in the installed
 *  copy. All other V1 frontmatter fields are accepted by V2. */
function normalizeAgentFrontmatter(agentsTarget, opts = {}) {
  const agentsDir = path.join(agentsTarget, "agents");
  let names = [];
  try {
    names = fs.readdirSync(agentsDir).filter((name) => name.endsWith(".md"));
  } catch {
    return { changed: [] };
  }
  const changed = [];
  for (const name of names) {
    const file = path.join(agentsDir, name);
    let text;
    try { text = fs.readFileSync(file, "utf8"); } catch { continue; }
    const match = text.match(/^(---\r?\n)([\s\S]*?)((?:\r?\n)?---\r?\n)/);
    if (!match) continue;
    const frontmatter = match[2];
    const normalized = frontmatter.split(/\r?\n/).filter((line) => !/^model:\s*-+\s*$/.test(line)).join("\n");
    if (normalized === frontmatter) continue;
    if (!opts.dryRun) {
      fs.writeFileSync(file, `${match[1]}${normalized}${match[3]}${text.slice(match[0].length)}`, "utf8");
    }
    changed.push(name);
  }
  return { changed };
}

module.exports = {
  generateSkillCommands,
  normalizeAgentFrontmatter,
	id: "opencode",
	label: "opencode",
	description: "scaffolds .opencode -> .agents symlink",

	detectPaths({ targetDir }) {
		return [`${targetDir}/.opencode`];
	},

	globalPath({ home }) {
		return `${home}/.opencode`;
	},

	methodProbePaths({ targetDir }) {
		return [`${targetDir}/.opencode`];
	},

	install(ctx) {
		const { targetDir, agentsTarget, method, handleConflict, createLinkOrCopy } = ctx;
		const linkPath = path.join(targetDir, ".opencode");
		handleConflict(linkPath, ".opencode", targetDir, method);
		if (!fs.existsSync(linkPath)) {
			createLinkOrCopy(
				path.relative(targetDir, agentsTarget),
				linkPath,
				"dir",
				method,
			);
		}
	},

	summaryLines() {
		return [`    ✓ .opencode -> .agents            (opencode harness)`];
	},

	postInstall(selections, ctx) {
		const { agentsTarget, dryRun, logDry } = ctx;
		if (selections.includes("opencode")) {
			const agents = normalizeAgentFrontmatter(agentsTarget, { dryRun });
			const result = generateSkillCommands(agentsTarget, { dryRun });
			if (dryRun) {
				logDry(`Would normalize ${agents.changed.length} agent(s) for OpenCode V2 and generate ${result.created.length} skill command(s) in ${path.join(agentsTarget, "commands")}`);
			}
			return;
		}
		const targetCommands = path.join(agentsTarget, "commands");
		if (!fs.existsSync(targetCommands)) return;
		// Surgical sweep: remove ONLY core-shipped commands, never
		// user-authored files. The old code rmSync'd the whole folder,
		// destroying user commands alongside core ones.
		let coreCommands = [];
		try {
			const srcCommands = path.join(__dirname, "..", "..", "..", ".agents", "commands");
			if (fs.existsSync(srcCommands)) {
				coreCommands = fs.readdirSync(srcCommands);
			}
		} catch {
			coreCommands = [];
		}
		if (coreCommands.length === 0) return;
		if (!dryRun) {
			for (const entry of coreCommands) {
				const p = path.join(targetCommands, entry);
				try {
					if (fs.existsSync(p) || (() => { try { fs.lstatSync(p); return true; } catch { return false; } })()) {
						fs.rmSync(p, { recursive: true, force: true });
					}
				} catch {
					/* ignore */
				}
			}
			try {
				if (fs.existsSync(targetCommands) && fs.readdirSync(targetCommands).length === 0) {
					fs.rmdirSync(targetCommands);
				}
			} catch {
				/* ignore */
			}
		} else {
			logDry(
				`Would remove core commands from ${agentsTarget} because opencode is not selected (user commands preserved)`,
			);
		}
	},
};

module.exports.uninstall = function (ctx) {
	const path = require("path");
	const { getGlobalPath } = require("./index.js");
	const { targetDir, isGlobal, surgicallyCleanupAgentsDir } = ctx;
	const opencodePath = isGlobal ? getGlobalPath("opencode") : path.join(targetDir, ".opencode");
	try {
		const stat = fs.lstatSync(opencodePath);
		if (stat.isSymbolicLink()) {
			fs.unlinkSync(opencodePath);
			return;
		}
	} catch (e) {
		return;
	}
	surgicallyCleanupAgentsDir(opencodePath);
};
