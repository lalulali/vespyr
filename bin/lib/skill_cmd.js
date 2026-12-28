/**
 * `vespyr skill list | audit [name]` — read-only views of installed skills (03a).
 * Maintainer commands (catalog add/bump, sync, tidy) are not here on purpose;
 * they live in dev/skill-catalog.js and are not published.
 */
const fs = require("fs");
const path = require("path");

const HELP = `vespyr skill — installed skills

Usage:
  vespyr skill list [--json]          Installed skills: core and community, with source and pin
  vespyr skill audit [name] [--json]  Run the safety gate on one skill or all of them

Exit codes: 0 clean, 1 error findings, 2 usage error or fault.
`;

function executeSkillCommand(argv, { cwd = process.cwd(), out = (s) => process.stdout.write(s + "\n"), err = (s) => process.stderr.write(s + "\n") } = {}) {
	const sub = argv[0];
	const json = argv.includes("--json");
	const rest = argv.slice(1).filter((a) => a !== "--json");
	if (!sub || sub === "--help" || sub === "-h" || sub === "help") {
		out(HELP);
		return sub ? 0 : 2;
	}
	if (sub !== "list" && sub !== "audit") {
		err(`Unknown skill command: ${sub}\n${HELP}`);
		return 2;
	}

	const agents = path.join(cwd, ".agents");
	const skillsDir = path.join(agents, "skills");
	if (!fs.existsSync(skillsDir)) {
		err("No .agents/skills/ here. Run this from a Vespyr project.");
		return 2;
	}
	let ext;
	let lock;
	try {
		ext = require("../../.agents/scripts/lib/external_skills.js");
	} catch (e) {
		err(`skill: ${e.message}`);
		return 2;
	}
	try {
		lock = ext.readLock(agents);
	} catch (e) {
		// Core skills need no lockfile, so a corrupt one must not stop the audit: say so and carry on.
		err(`skill: warning: ${e.message}. Community skills cannot be told apart from core ones until it is fixed.`);
		lock = { version: 1, skills: {} };
	}
	ext.recoverAll(agents); // repair a crashed install before listing, so a skill never looks missing
	const names = ext.skillFolders(skillsDir);

	if (sub === "list") {
		const rows = names.map((name) => {
			const l = lock.skills[name];
			return l
				? { name, origin: "community", source: l.source, commit: l.commit, license: l.license, steward: l.steward || null, installed: l.installed }
				: { name, origin: "core" };
		});
		if (json) {
			out(JSON.stringify(rows, null, 2));
			return 0;
		}
		const community = rows.filter((r) => r.origin === "community");
		out(`${rows.length - community.length} core skill(s), ${community.length} community skill(s)`);
		for (const r of community) {
			out(`  ${r.name}  ${r.source}@${r.commit.slice(0, 7)}  ${r.license}${r.steward ? `  @${r.steward}` : ""}  installed ${r.installed}`);
		}
		return 0;
	}

	// audit
	let audit;
	try {
		audit = require("../../.agents/scripts/skill_ingestion_audit.js");
	} catch (e) {
		err(`skill: gate not available (${e.message})`);
		return 2;
	}
	const target = rest[0];
	if (target && !names.includes(target)) {
		err(`No installed skill named "${target}".`);
		return 2;
	}
	const results = [];
	try {
		for (const name of target ? [target] : names) {
			const l = lock.skills[name];
			results.push(
				audit.auditSkill(path.join(skillsDir, name), l ? { external: true, license: l.license, allowScripts: l.scripts === true } : {}),
			);
		}
	} catch (e) {
		err(`skill: ${e.message}`);
		return 2;
	}
	const failed = results.filter((r) => !r.pass);
	if (json) {
		out(JSON.stringify({ results }, null, 2));
	} else {
		for (const r of results.filter((x) => x.findings.length > 0)) {
			out(`${r.pass ? "~" : "✗"} ${r.skill} (${r.mode})`);
			for (const f of r.findings) out(`    [T${f.tier}] ${f.severity.toUpperCase()} ${f.code}: ${f.message}`);
		}
		out(failed.length === 0 ? `${results.length} skill(s) audited, no error findings.` : `${failed.length} of ${results.length} skill(s) have error findings.`);
	}
	return failed.length === 0 ? 0 : 1;
}

module.exports = { executeSkillCommand };
