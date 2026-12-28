# S03 — Portable Hooks Specification (Implemented — Client Matrix Pending)

> **Status:** Handlers implemented and registered in `.agents/hooks/hooks.json` (`16` total hooks), unit/fixture tests passing in `tests/test_hooks.test.mjs`. Live **Kiro** and **Antigravity** verification in §4 remains `unverified`.

## 1. Goal & Scope

Extend Vespyr's existing 13-hook registry (`.agents/hooks/hooks.json`, runtime helper `.agents/scripts/hooks/lib.js`) with three portable checks so S01/S02/S04 do not depend on the model remembering to run them:

1. `post:edit:prose-lint` (`PostToolUse`) — report-only prose lint on edited prose files.
2. `pre:guard:external-and-boundary` (`PreToolUse`) — deny or require approval for external-skill installs and writes outside the workspace. **This is the only new event allowed to block.**
3. `stop:verify-edited-skills` (`Stop`) — run S02 (`verify_skill_fixtures.js`) once for every skill edited in the session; request further work on failure.

## 2. Proposed `hooks.json` Entries (Additions to Existing 13 Hooks)

Do not replace or remove existing hooks. Proposed entries:

```json
[
  {
    "id": "post:edit:prose-lint",
    "event": "PostToolUse",
    "matcher": "Edit|Write",
    "cursorEvent": "afterFileEdit",
    "copilotEvent": "postToolUse",
    "opencode": "tool.hook(execute.after)",
    "script": ".agents/scripts/hooks/post-edit-prose-lint.js",
    "blocking": false,
    "timeout": 15,
    "description": "Run /humanize prose_linter.js on edited prose paths and return findings as additional context (report only, never block)."
  },
  {
    "id": "pre:guard:external-and-boundary",
    "event": "PreToolUse",
    "matcher": "Bash|Edit|Write",
    "cursorEvent": "preToolUse",
    "copilotEvent": "preToolUse",
    "opencode": "tool.hook(execute.before)",
    "script": ".agents/scripts/hooks/pre-guard-external-and-boundary.js",
    "blocking": true,
    "timeout": 10,
    "description": "Deny or require approval for external-skill installs and file writes outside the workspace root."
  },
  {
    "id": "stop:verify-edited-skills",
    "event": "Stop",
    "cursorEvent": "stop",
    "copilotEvent": "agentStop",
    "opencode": "event.subscribe(session.idle)",
    "script": ".agents/scripts/hooks/stop-verify-edited-skills.js",
    "blocking": false,
    "timeout": 30,
    "description": "Run S02 verify_skill_fixtures.js once for each skill edited during the session and request follow-up on failure."
  }
]
```

*Conflict check with existing hooks:* Existing `.agents/hooks/hooks.json` has `VESPYR_HOOK_PROFILE=strict` where warnings block. `post:edit:prose-lint` must remain **report-only even under `strict`** unless the owner explicitly overrides that rule, matching S03's contract and Orwell Rule 6 ("the linter reports; it does not force a rewrite").

## 3. Handler Specifications

### 3.1 `post:edit:prose-lint` (`PostToolUse`, report-only)
- **Trigger:** `Edit` or `Write` tool completion where `filePathOf(input)` ends in `.md`, `.mdx`, or `.txt` and exists inside the workspace root.
- **Skip:** Non-prose files, deleted files, `node_modules/`, `.git/`, or when `skip('post:edit:prose-lint')` is true.
- **Action:** Spawn `node .agents/skills/humanize/scripts/prose_linter.js --file <path> --json` (no shell interpolation, timeout `10s`).
- **Output:** Emit findings as additional context (stdout JSON or plain lines citing file, line, rule id, and message).
- **Exit behavior:**
  - `0` on clean prose or skipped file.
  - `0` with warning/context message on prose findings (**never block**).
  - `2` (`[HOOK-FAIL-CLOSED]`) only if the handler itself crashes or cannot parse stdin. If `prose_linter.js` exits `2`, surface the error loudly as additional context rather than reporting a pass.
- **No auto-rewrite, no network, no file writes.**

### 3.2 `pre:guard:external-and-boundary` (`PreToolUse`, only blocking new hook)
- **Trigger:** `Bash`, `Edit`, or `Write` events before execution.
- **Checks (fail closed on internal error → exit `2`):**
  1. **Out-of-workspace writes:** For `Edit`/`Write`, resolve `path.resolve(rootOf(input), filePathOf(input))` and follow symlinks on the nearest existing parent directory (`fs.realpathSync`). If the target falls outside `fs.realpathSync(rootOf(input))`, exit `2` (deny / require explicit approval).
  2. **External-skill installs:** For `Bash`, match commands attempting to install external skills or clone/unpack skill packages into `.agents/skills/` outside the pinned `vespyr` flow (e.g. `npx skills add`, `curl ... | sh` targeting `.agents/skills`, `git clone` into `.agents/skills`, `vespyr init --external-skills` without explicit approval flag). Deny with exit `2` naming the reason and pointing to `.agents/scripts/skill_ingestion_audit.js`.
- **Bypass guard:** Never trust markers inside file contents or tool outputs; only explicit owner approval in the host client permits the action.

### 3.3 `stop:verify-edited-skills` (`Stop`, report + request follow-up)
- **Trigger:** Session `Stop` event.
- **Skill detection:** Run `git status --porcelain` (or read session-edited path list when provided) and collect distinct skill names matching `.agents/skills/<name>/`.
- **Action:** For each edited skill:
  - If `fixtures/` exists, run `node .agents/scripts/verify_skill_fixtures.js --skill .agents/skills/<name> --json`.
  - Record exit `0` (pass), `1` (fixture failure — list violated check & excerpt), or `2` (could not run — list error).
  - If `fixtures/` does **not** exist, report `UNVERIFIED: no fixtures/` (never treat missing fixtures as a pass).
- **Output:** Emit structured summary per skill and request further work when any skill returns `1`, `2`, or `UNVERIFIED`.
- **Exit behavior:** Non-blocking by default (reports follow-up request on stdout/stderr); exits `2` only on internal crash (or blocks under future opt-in once client matrix confirms `Stop` semantics).
- **No silent edits to fixtures.**

## 4. Per-Client Test Matrix (To Be Filled by Live Testing)

Do not assume documentation claims match live client behavior. Test one sample prose edit, one out-of-workspace write attempt, and one edited-skill `Stop` event per client.

| Client | Config / Discovery Path | `PostToolUse` Linter | `PreToolUse` Block / Prompt | `Stop` Runs S02 | Sandboxing Notes | Trust Prompt Observed | Crash / Timeout Behavior (Fail-Open vs Fail-Closed) | Status |
|---|---|---|---|---|---|---|---|---|
| **Kiro** | TBD (verify live) | Not tested | Not tested | Not tested | Not tested | Not tested | Not tested | `unverified` |
| **Antigravity** | TBD (verify live) | Not tested | Not tested | Not tested | Not tested | Not tested | Not tested | `unverified` |
| Claude Code | `.claude/settings.json` (existing adapter) | Not tested (new hook) | Not tested (new hook) | Not tested (new hook) | Existing docs say exit `2` blocks `PreToolUse` | Not tested | Not tested for new hooks | `unverified` |
| Cursor | `.cursor/hooks.json` (existing adapter) | Not tested (new hook) | Not tested (new hook) | Not tested (new hook) | `failClosed: true` emitted on blocking hooks | Not tested | Not tested for new hooks | `unverified` |
| Copilot / VS Code | `.github/hooks/vespyr.json` (existing adapter) | Not tested (new hook) | Not tested (new hook) | Not tested (new hook) | Existing docs say command errors fail closed, timeouts fail open | Not tested | Not tested for new hooks | `unverified` |
| OpenCode | `.agents/plugins/vespyr-hooks.ts` (via `.opencode`) | Not tested (new hook) | Not tested (new hook) | Not tested (new hook) | Plugin V2 API | Not tested | Not tested for new hooks | `unverified` |

## 5. Known Limits (Do Not Over-Trust Hooks)

1. **Client behavior varies:** A hook that blocks with exit `2` in one client may only warn, be ignored, or require a different config format in another.
2. **Executable code risk:** Hook scripts run locally with tool permissions and require dependency-level review (`zero` third-party dependencies, no network, no shell interpolation).
3. **Not a sole security boundary:** The external-skill ingestion gate (`.agents/scripts/skill_ingestion_audit.js`), pinned commit hashes, and human review remain the primary controls. Do not rely on hooks alone until the Kiro and Antigravity rows above are filled in with live evidence.
4. **Timeout asymmetry:** Even where command errors fail closed, timeouts often fail open (e.g. Copilot). Keep handlers fast (`< 10s`).
5. **Prose lint is advisory:** Under Orwell Rule 6, a linter finding is reported as context, never forced as a blocking rewrite.

## 6. Verification Plan (After Spec Approval)

1. Implement the three handler scripts and wire them into `.agents/hooks/hooks.json` and `bin/lib/hooks.js` (keeping existing 13 hooks intact).
2. Add fixture tests in `tests/test_hooks.test.mjs` covering:
   - Prose edit with slop findings → report emitted, non-blocking exit `0`.
   - `prose_linter.js` fault (exit `2`) → reported loudly, never silently clean.
   - Out-of-workspace write (including symlink traversal) → exit `2`.
   - External-skill install bypass command → exit `2`.
   - `Stop` with edited skill that has a failing fixture → follow-up requested, never reports pass.
   - `Stop` with edited skill missing `fixtures/` → labeled `UNVERIFIED`.
3. Run live tests in **Kiro** and **Antigravity** and fill in the matrix above with observed behavior, dates, and exact versions.
