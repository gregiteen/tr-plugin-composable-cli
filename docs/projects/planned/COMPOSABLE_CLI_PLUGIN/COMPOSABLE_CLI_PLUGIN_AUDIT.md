---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — Audit
description: Current state of Total Recall's composable CLI (custom command creation and dispatch), as input to extracting it into a white-label plugin.
timestamp: 2026-09-28T00:00:00Z
tags: [project-management, audit, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — Audit

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 📋 Planned — **PRIORITY 1** of the plugin roster (user direction 2026-09-28)
> **Author**: Claude (Opus 5.5) with Greg Iteen
> **Date**: 2026-09-28

---

Evidence read from `total-recall` 3.31.2 source on 2026-09-28. Parent context: `CAPABILITY_DEPLOYMENT_PLUGINS` Phase 4B plugin roster.

## 1. What exists

### Command management — `src/cli/command.mjs` (355 lines)
- `command create <name> "<code>" [--global]` writes `<agentDir>/commands/<name>.mjs`. The code string is inlined **twice**: into `run(argv)` (with `args = argv.slice(3)`) and into `default(args)`.
- `command create <name> --from-plugin <dir>` (`generatePluginCommand`): validates `plugin.json` with `validatePluginManifest`, requires a regular `.mjs` handler inside the plugin root (realpath + no symlink), and generates a wrapper with `--help`, `--json` (`{ok, exit_code, result}`), exit codes and opt-in `--background` (detached child, report file `commands/reports/<name>-<uuid>.log`, mode 0600).
- `command create <name> --config-for-skill <id>` (`generateSkillConfigCommand`): repo-layer `config|detect|init` verbs that delegate to the running install's `skill-config.mjs`.
- `read`, `update`, `remove`, `list [--global]`. Names must match `^[a-z][a-z0-9-]{0,63}$`.

### Dispatch — `bin/total-recall.mjs:155-272`
Resolution order for `total-recall <verb>`:
1. Built-in `COMMANDS` map (line 168).
2. Project custom command `<project agentDir>/commands/<verb>.mjs` (lines 175-193).
3. Global custom command `<global agentDir>/commands/<verb>.mjs` (lines 195-213).
4. VFS integration `skills/total-recall/integrations/<verb>.md` (line 215).
5. Installed plugin whose manifest `cli.command` equals the verb (lines 247-251).

A handler exporting `run` receives `process.argv`; otherwise `default(process.argv.slice(3))`.

### Commands built on it (2026-09-28, global, `~/.agent/commands/`)
| Command | What it composes |
|---|---|
| `project-id` | random-UUID project identity in the repo's `brain.json` (atomic write) |
| `group` | SSSS `project_group` documents; groups of projects and groups of groups, cycle-checked |
| `vercel-rotate` | `secret get` → provider API mint/verify → `secret rotate --stdin` → optional `secret remote deploy` → revoke old; tags tokens with the project id |

Each calls other verbs by spawning `process.execPath process.argv[1] <verb>` and parsing stdout.

## 2. Gaps

1. **Hand-written commands get no contract.** Only `--from-plugin` commands get `--help`/`--json`/exit codes/`--background`. Inline commands get whatever the author wrote.
2. **No composition helper.** Commands shell out to the CLI and scrape stdout (the three live commands each re-implement this). No typed `tr(verb, args) → {ok, data}`.
3. **No provenance or registry.** A command file carries no owner project, author, version, scope, risk class or created/updated time. `command list` prints file names only; there is no `--json`.
4. **Global commands are not versioned or backed up.** `~/.agent/commands/*.mjs` lives outside any repository; today's three commands exist only there (and as scratch source bodies).
5. **Silent shadowing.** A custom command named like a built-in is unreachable (built-ins resolve first) and `create` does not warn. A project command silently shadows a global one of the same name.
6. **`update` overwrites without history**; `remove` has no undo.
7. **No risk declaration.** Nothing marks a command as money-moving, DNS/cert-changing, production-deploying or secret-revoking, so nothing forces a dry run or confirmation. `vercel-rotate` guards itself by hand.
8. **No group scope.** Commands are project or global; there is no way to make a command available to a `project_group`.
9. **No tests for inline commands** and no place to put them.
10. **Commands missing from instructions.** Surfaces listed skills but no commands, and the compile skip-hash covered memory notes only, so a new command or edited skill never reached the surfaces until some note changed. *(Fixed in core 2026-09-28.)*
11. **`process.exit` in `command.mjs`** on several error paths (vs `process.exitCode` elsewhere) — cuts off async cleanup when composed.

## 3. Constraints carried in

- Core must never name a product repo or operator host (open-source invariant; grep gate TR-OSS-002).
- Secrets only through `secret … --stdin`; no values in argv, stdout or reports.
- Tests and gates run on the Mac mini only.
- White-label: the plugin ships with no personal names, domains, hosts or brand; branding comes from the installing app.
