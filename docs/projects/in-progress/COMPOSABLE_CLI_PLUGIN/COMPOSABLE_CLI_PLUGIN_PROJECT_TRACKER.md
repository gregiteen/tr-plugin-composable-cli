---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — Project Tracker
description: Task checklist for the Total Recall composable-CLI plugin (priority 1).
timestamp: 2026-09-28T00:00:00Z
tags: [project-management, tracker, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — Project Tracker

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 📋 Planned — **PRIORITY 1**
> **Publisher**: The Workshop Collective LLC (white-label)
> **Author**: Claude (Opus 5.5) with Greg Iteen
> **Date**: 2026-09-28

---

## ✅ Phase D: Discovery
- [x] [Audit](COMPOSABLE_CLI_PLUGIN_AUDIT.md) — `command.mjs`, dispatch order, live commands, 10 gaps (S)
- [x] [PRD](COMPOSABLE_CLI_PLUGIN_PRD.md) (S)
- [x] [Architecture](COMPOSABLE_CLI_PLUGIN_ARCHITECTURE.md) (S)
- [x] [Development plan](COMPOSABLE_CLI_PLUGIN_DEVELOPMENT_PLAN.md) (S)

## ⏳ Phase 0: Safety net
- [x] Put `project-id`, `group` (generic commands) and generic custom command fixtures under version control (S)
- [x] Characterization tests: `command create/read/update/remove/list`, `--from-plugin`, `--config-for-skill`, dispatch order built-in → project → global → integration → plugin (M)
- [ ] Confirm the legal publisher entity (The Workshop Collective LLC) exists before it goes in LICENSE; TWC is registered with carriers as a sole proprietorship, no EIN (S)

## ⏳ Phase 1: Repo and extraction
- [x] Create `tr-plugin-composable-cli`: `plugin.json`, LICENSE, README, white-label grep gate (S)
- [x] Move generators + `command` verb into the plugin (`src/command.mjs`, `cli.mjs`) (M)
- [ ] Core thin loader with legacy fallback when the plugin is absent (M)
- [x] Characterization tests pass unchanged (`test/characterization.test.mjs`, 11/11 passing) (S)

## ⏳ Phase 2: Contract and composition
- [x] `contract.mjs`: `--help`, `--json` envelope, exit codes 0/1/2/3, `--background` reports (M)
- [ ] v1 wrapper for existing command files (S)
- [ ] `tr()` composition helper, in-process for v2, subprocess + `--json` otherwise, secrets via stdin only (M)
- [ ] Port `project-id`, `group`, `vercel-rotate` to v2 with `tr()` (M)
- [ ] Replace `process.exit` with `process.exitCode` on all paths (S)

## ⏳ Phase 3: Registry, scopes, shadowing
- [ ] `cli_command` schema + documents; `show --json` with provenance (`list --json` done) (M)
- [ ] Group scope resolved through `project_group` membership (M)
- [ ] Refuse names that shadow built-ins; warn on project/group/global shadowing (S)
- [x] Instruction surfaces list every command, rewritten on every compile from the files (no duplicate rule nodes); `create/update/remove` recompile; `--description`/`--risk`; `list --json`; command + skill changes invalidate the compile hash — in core `src/core/command-surface.mjs`, `surface.mjs`, `cli/command.mjs`, spec `command-surface.spec.mjs` (M)
- [ ] Move the above into the plugin; add group-scope dir; `promote` keeps tags (S)
- [ ] `history`, `rollback`; optional git backing for global/group dirs (M)

## ⏳ Phase 3B: Nicknames — tag it and it is a verb (user direction 2026-09-28)
- [ ] Design the tag: where a nickname lives for each source (package.json `totalRecall.commands`, a `# tr: <nick>` header in launchers/scripts, integration `.md` frontmatter, automation registry) and how risk/description are declared (M)
- [ ] Discovery: collect tagged sources per repo at compile time (same pass as `brief`'s Domain section) and dispatch `total-recall <nick>` to them; built-in names refused, shadowing reported (M)
- [ ] Standard contract on nicknamed verbs: `--help` from the source, `--json` envelope, exit codes, risk gate, secrets via stdin only (M)
- [ ] Surfaces list nicknamed verbs with their source; `brief` shows untagged runnables as candidates (S)
- [ ] Tests on the Mac mini: npm script, launcher, integration action, automation (M)

## ⏳ Phase 4: Risk gates
- [ ] Risk classes + dry-run default + exit 3 + nested inheritance (M)
- [ ] `vercel-rotate` uses the gate instead of its own guard (S)

## ⏳ Phase 5: Tests and promotion
- [ ] `command test <name>` on the Mac mini via mesh (M)
- [ ] `command promote --to-plugin`, `command upgrade` v1 → v2 (M)

## ⏳ Phase 6: Rollout
- [ ] Install into total-recall, Dabber CRM, festech-modular, UltraChat; every existing `.agent/commands` file still runs (M)
- [ ] Update Total Recall skill + agent quickstart (S)

## Bugs found while building (2026-09-28)
- [x] `command create` accepted built-in names (a custom `start` was unreachable and `total-recall start` launched the brain server): now refused, names read from the dispatcher's `COMMANDS` map; cross-scope shadowing warned
- [ ] `skill deploy --dry-run` is ignored — it deployed for real (S)
- [ ] `init --project` copies a global skill's support folders (`evals/`, `references/`, `scripts/`, `subagents/`) into a repo's existing repo-scoped skill of the same id (seen with `push` in every tr-plugin repo); it should skip repo-scoped skills entirely (S)
- [ ] `skill register <path>` without `--global` registers into the cwd project's catalog even for a global skill in `~/.agent/skills` (S)

## Verification Log
- 2026-09-28: global `/start` shipped — skill `~/.agent/skills/start` (registered in the global catalog; symlinked into `~/.claude/skills` and `~/.codex/skills`) + global command `total-recall brief` (read-only; Domain section: providers, integrations, launchd/cron automations, launchers, npm scripts). Verified in moogie_crm and festech.live.
- 2026-09-28: composable instructions shipped in core (see Phase 3); tagged `project-id`, `group`, `vercel-rotate` (global) and Dabber's `session*` commands with descriptions/risk.
- 2026-09-28: project created; audit from `total-recall` 3.31.2 source (`src/cli/command.mjs`, `bin/total-recall.mjs:155-272`).
