# Nickname Tags — Everything Becomes a Verb

**Phase**: 3B  
**Status**: Design  
**Author**: Claude with Greg Iteen  
**Date**: 2026-09-30

---

## Problem

Anything runnable the agent can already see — npm scripts, repo launchers (`./dabber`, `./crm`), Makefile targets, integration actions, scheduled automations (launchd/cron/daemon tasks), plugin commands — should be callable as `total-recall <nickname>` with the standard contract (`--help`, `--json`, exit codes, risk gate), listed in the instruction surfaces like any other command. No wrapper code is written by hand; the tag is the command.

## Design

### Where a nickname lives

Each source of runnable items can carry a nickname tag. The tag identifies which verb should invoke the source and declares its metadata.

| Source | Tag Location | Declared By | Example |
|--------|-------------|-------------|---------|
| package.json scripts | `totalRecall.commands` or script name prepended with `tr:` | npm script author | `"tr:build": "vite build"` |
| Repo launchers | A `# tr: <nick>` header comment in the first 5 lines | Launcher author | `#!/usr/bin/env node\n# tr: deploy-app` |
| Integration `.md` | Frontmatter `nickname` field | Integration declaration | `nickname: "send-email"` in frontmatter |
| Automation registry | Schedule's `nick` field | Daemon or cron schedule | `nick: backup-db` in schedule config |
| Plugin commands | Already have a name in `plugin.json` `commands[]` | Plugin manifest | Already callable by manifest name |

### Risk and description

Nicknames share the same risk gate as composed commands. Sources declare risk+description via a small, consistent mechanism:

- **package.json**: `"totalRecall": { "commands": { "name": { "risk": "read", "description": "..." } } }`
- **Launcher header**: `// @risk production-deploy` and `// @description "Build and deploy to production"`
- **Integration frontmatter**: `risk: read` and `description: "..."` (already exist as optional fields)
- **Automation**: `risk` and `description` fields in the schedule entry

Default risk: `write`. Default description: the source's own description or the command itself.

### Discovery

At compile time (same pass as `brief`'s Domain section), the plugin:

1. Reads `package.json` for totalRecall commands
2. Scans repo launchers in `scripts/`, `bin/`, and root level for `# tr: ` headers
3. Reads integration `.md` files for nickname frontmatter
4. Reads automation registry entries for scheduled tasks with nicks
5. Enumerates installed plugin commands

Each discovered nickname is registered into the scope's command directory as a lightweight wrapper — ideally a symlink or a JSON descriptor, not a generated `.mjs` file, to avoid drift between the source and the command. The wrapper implements `--help` from the source, `--json` envelope, exit codes, and risk gate.

### Resolution

Nicknames are resolved in the same chain as command files, but at a lower priority than explicit custom commands:

1. Built-in
2. Project custom commands
3. Group commands
4. Global custom commands
5. **Nicknames** (project, then group, then global)
6. VFS integrations
7. Plugin manifests

### Shadowing

A nickname with the same name as a built-in or custom command is **refused** with a clear error. If a nickname shadows another nickname, a warning is printed at compile time and logged to the instruction surfaces.

### Standard Contract

Every nicknamed verb automatically gets:

- `--help` / `-h`: prints the source description
- `--json`: returns `{ ok, exit_code, result | error }`
- Exit codes: 0 ok, 1 failure, 2 usage, 3 risk-gate abstained
- Risk gate: if risk > write, requires `--yes` and prints plan
- Secrets via stdin only

### Surfaces

The instruction surfaces list nicknamed verbs in their own section:

```
### Nicknamed Verbs
- `total-recall build-site` — Build the frontend site (risk: write) [npm script]
- `total-recall deploy-app` — Deploy to production (risk: production-deploy) [launcher]
```

The `brief` command shows untagged runnables as candidates the agent might want to nickname:

```
### Untagged Runnables (candidates for nickname)
- `node scripts/validate.mjs` (npm script: validate)
- `./crm` in repo root (launcher)
```

## Implementation Plan

1. Add `totalRecall.commands` field recognition to `package.json` parsing in the command surface compiler
2. Create `src/nickname.mjs` with:
   - `scanPackageJson(cwd)` — finds tr-prefixed scripts and totalRecall.commands config
   - `scanLaunchers(cwd)` — finds `# tr:` headers in executable files
   - `scanIntegrations(agentDir)` — finds nickname frontmatter
   - `registerNickname(name, source, opts)` — writes lightweight wrapper
3. Add nickname resolution to `resolve.mjs` (lower priority than custom commands)
4. Add nickname listing to the instruction surfaces
5. Add `brief` candidate detection for untagged runnables
6. Tests on Mac mini: npm script, launcher, integration action, automation

## Open Questions

- Should a nicknamed package.json script run with `npm run` or bypass it? (Recommend: use `npm run` for compatibility.)
- Should a launcher be copied or symlinked? (Recommend: symlink to avoid drift.)
- How to handle `--background` for npm scripts (which already manage their own process lifecycle)? (Recommend: wrap in `npx total-recall <nick> --background` which spawns the script via npm run with detached child.)