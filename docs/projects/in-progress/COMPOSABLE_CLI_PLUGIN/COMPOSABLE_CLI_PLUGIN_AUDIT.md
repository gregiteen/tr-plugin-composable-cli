---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — Audit
description: Current state of Total Recall's composable CLI (custom command creation and dispatch), as input to extracting it into a white-label plugin.
timestamp: 2026-09-30T00:00:00Z
tags: [project-management, audit, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — Audit

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 🚧 In progress — corrections and acceptance pending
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

## 2026-09-30 evidence and correction scope

This reconciliation supersedes earlier readiness claims wherever they conflict. The five canonical documents remain tracked in this repository. Source inspection covered the manifest, CLI, relevant modules and tests at HEAD `d8e67d5` plus the current worktree; pre-existing concurrent implementation edits were preserved. No implementation changed and no external-repository tests ran during this documentation review. An implementation checkbox means code exists, not that live behavior has been certified.

The Total Recall host owns discovery, installation and dispatch; this repository owns the capability implementation, extension declarations and functional UI. Central static previews are currently unwired; their fabricated displays must not be attributed to a working plugin runtime. No product mock, stub, placeholder, fixed success or simulated metric is an acceptable delivered capability. Synthetic fixtures remain appropriate inside tests. Missing configuration and unavailable services must report non-success explicitly.

Coordination: [Total Recall correction tracker](/Users/greg/Github/total-recall/docs/projects/in-progress/PLUGIN_IMPLEMENTATION_CORRECTIONS/PLUGIN_IMPLEMENTATION_CORRECTIONS_PROJECT_TRACKER.md). Host showcase UI ownership is coordinated through the [showcase tracker](/Users/greg/Github/total-recall/docs/projects/in-progress/PLUGIN_SHOWCASE_UI/PLUGIN_SHOWCASE_UI_PROJECT_TRACKER.md); the correction tracker above is the canonical cross-repository handoff.

### Reconciled findings register

| ID | Priority | Source evidence | Required correction | Disposition |
|---|---|---|---|---|
| PIC-042 | P1 | src/registry.mjs rollback restores a code snapshot but its fm rewrite preserves the old code_sha256 (line 230); writes bypass the host SSSS operation path. | Recompute hash from restored bytes; retain stable identity/history metadata; route canonical registry mutations through declared SSSS operations, leaving command files as validated projections. | Fix in active correction scope; unverified |
| PIC-043 | P1 | cli.mjs:256 test only prints a filename; promote at line 271 copies files without registering a plugin manifest command. Central ComposableCLIPreview.tsx:122 is a read-only terminal. | Implement real Mac mini test execution and full manifest-aware promotion; create plugin-owned command catalog/editor/run/history UI using actual registry and risk controls. | Fix in active correction scope; unverified |

Audit status: source and documentation reconciliation recorded; full external HEAD runtime baseline, clean-install behavior, UI walkthrough and release gates remain pending. This is not Audit Status Complete or runtime certification. Existing historical release evidence is retained as historical evidence only. No providers were contacted and no deployment occurred. Security review is bounded to the touched data/command/credential boundaries; full security certification is not claimed.
