---
name: skill-tidy
description: Maintainer-only. Keeps the OpenCode skill list in sync with .agents/skills/ and maintains the external-skills catalog (add, bump, check). Use when the owner says "tidy the skill list", "add this skill to the catalog", "bump the catalog" or "check the catalog". Lives in this repo only and is never published.
---

# /skill-tidy

Maintainer tool for the Vespyr repo. It never ships to users: it lives in `.claude/skills/`, outside the `package.json` `files` list, and the commands it runs live in `dev/skill-catalog.js`.

## Rules

- Change the OpenCode list and the catalog only through `npm run skills -- ...`. Never hand-edit `permission.skill` in `opencode.json` or the `opencode.json.template`, and never hand-edit `.agents/registry/external-skills.json`.
- Never commit or stage anything. Show the diff and let the owner commit.
- External skills default to `opencode: ask`. Set `allow` only when the owner says the skill has been read and vetted.
- A failed gate is a stop. Do not retry with other flags to get around it.

## Tidy the OpenCode list

1. Run `npm run skills -- tidy`.
2. It prints drift (skills on disk missing from the list, list entries with no folder), fixes it, and re-checks.
3. Run `node bin/cli.js manifest && node bin/cli.js verify` if the template changed (it sits under `.agents/`, so the manifest must match before commit).
4. Report in plain words what was added or removed, and why it matters: a skill missing from the list is blocked or prompts in OpenCode.

## Add a skill to the catalog

1. Ask the owner for the GitHub URL and which persona owns the skill (`--steward`). If the repo holds several skills, ask which folder (`--path`).
2. Run `npm run skills -- catalog add <url> --steward <persona> [--path <dir>]`. Add `--style-altering` for token-reduction or terse-output skills, since terse output conflicts with DNA 8.
3. Read the printed gate report. A missing or disallowed license, a script, or an injection pattern stops the add.
4. Read the skill's `SKILL.md` and references yourself (fetch the files at the pinned commit) and tell the owner in plain words what the skill makes the agent do. The gate only catches obvious patterns; this read-through is the real control.
5. Run `npm run skills -- tidy`, then `node bin/cli.js manifest && node bin/cli.js verify`, and `npm test`.
6. Show the catalog diff. Wait for the owner to commit.

## Bump a pin

1. Run `npm run skills -- catalog bump <name>`. It prints the file-by-file diff between the old and new commit and re-runs the gate.
2. Read every changed file. Summarize what changed for the owner. If the license changed, say so first.
3. Run the same verify and test steps as above, then show the diff.

## Remove or replace an entry

Run `npm run skills -- catalog remove <name>`, then add the replacement with `catalog add`. Two entries cannot share a name, because the folder name must equal the skill's `name`. Say in your report that projects which already installed the old one keep it until they remove it.

## Check the catalog

Run `npm run skills -- catalog check`. It lists entries whose repo moved, was archived, changed license, or has newer commits. Report each as: what changed, why it matters, and the one action you recommend (bump, replace, or remove).

## Done when

`npm run skills -- check` exits 0, `node bin/cli.js verify` is clean, `npm test` passes, and the owner has the diff.
