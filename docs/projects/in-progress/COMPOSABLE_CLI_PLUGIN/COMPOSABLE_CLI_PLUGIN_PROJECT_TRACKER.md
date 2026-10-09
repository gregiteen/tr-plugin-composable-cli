---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — Project Tracker
description: Task checklist for the Total Recall composable-CLI plugin (priority 1).
timestamp: 2026-09-30T00:00:00Z
tags: [project-management, tracker, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — Project Tracker

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 🚧 In progress — corrections and acceptance pending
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
- [ ] Confirm the legal publisher entity (The Workshop Collective LLC) exists before it goes in LICENSE; TWC is registered with carriers as a sole proprietorship, no EIN (S) — Web search found no public incorporation filings. LICENSE currently uses "MIT" / "Total Recall contributors". Needs Greg's confirmation on whether TWC has been formally registered as an LLC since the audit.

## ⏳ Phase 1: Repo and extraction
- [x] Create `tr-plugin-composable-cli`: `plugin.json`, LICENSE, README, white-label grep gate (S)
- [x] Move generators + `command` verb into the plugin (`src/command.mjs`, `cli.mjs`) (M)
- [ ] Core thin loader with legacy fallback when the plugin is absent (M)
- [x] Characterization tests pass unchanged (`test/characterization.test.mjs`, 11/11 passing) (S)

## ⏳ Phase 2: Contract and composition
- [x] `contract.mjs`: `--help`, `--json` envelope, exit codes 0/1/2/3, `--background` reports (M)
- [x] v1 wrapper for existing command files (S)
- [x] `tr()` composition helper, in-process for v2, subprocess + `--json` otherwise, secrets via stdin only (M)
- [x] Port `project-id`, `group` to v2 with `tr()` (M)
- [x] Replace `process.exit` with `process.exitCode` on all paths (S)

## ⏳ Phase 3: Registry, scopes, shadowing
- [x] `cli_command` schema + documents; `show --json` with provenance (`list --json` done) (M)
- [x] Group scope resolved through `project_group` membership (M)
- [x] Refuse names that shadow built-ins; warn on project/group/global shadowing (S)
- [x] Instruction surfaces list every command, rewritten on every compile from the files (no duplicate rule nodes); `create/update/remove` recompile; `--description`/`--risk`; `list --json`; command + skill changes invalidate the compile hash — in core `src/core/command-surface.mjs`, `surface.mjs`, `cli/command.mjs`, spec `command-surface.spec.mjs` (M)
- [ ] Verify plugin-owned registry/surfaces, group-scope directory and promotion metadata; copy-only promotion has not proved tag preservation (PIC-042/PIC-043) (S)
- [ ] `history`, `rollback` acceptance; implementation exists but restored SHA-256 integrity requires PIC-042 (M)

## ⏳ Phase 3B: Nicknames — tag it and it is a verb (user direction 2026-09-28)
- [x] Design the tag: where a nickname lives for each source (package.json `totalRecall.commands`, a `# tr: <nick>` header in launchers/scripts, integration `.md` frontmatter, automation registry) and how risk/description are declared (M)
- [ ] Discovery: collect tagged sources per repo at compile time (same pass as `brief`'s Domain section) and dispatch `total-recall <nick>` to them; built-in names refused, shadowing reported (M)
- [ ] Standard contract on nicknamed verbs: `--help` from the source, `--json` envelope, exit codes, risk gate, secrets via stdin only (M)
- [ ] Surfaces list nicknamed verbs with their source; `brief` shows untagged runnables as candidates (S)
- [ ] Tests on the Mac mini: npm script, launcher, integration action, automation (M)

## ⏳ Phase 4: Risk gates
- [x] Risk classes + dry-run default + exit 3 + nested inheritance (M)
- [ ] `vercel-rotate` uses the gate instead of its own guard (S)

## ⏳ Phase 5: Tests and promotion
- [ ] `command test <name>` on the Mac mini via mesh (M)
- [ ] `command promote --to-plugin` installation acceptance; copy implementation exists but manifest registration requires PIC-043. v1 → v2 upgrade implementation remains present (M)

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

## 2026-09-30 evidence and correction scope

This reconciliation supersedes earlier readiness claims wherever they conflict. The five canonical documents remain tracked in this repository. Source inspection covered the manifest, CLI, relevant modules and tests at HEAD `d8e67d5` plus the current worktree; pre-existing concurrent implementation edits were preserved. No implementation changed and no external-repository tests ran during this documentation review. An implementation checkbox means code exists, not that live behavior has been certified.

The Total Recall host owns discovery, installation and dispatch; this repository owns the capability implementation, extension declarations and functional UI. Central static previews are currently unwired; their fabricated displays must not be attributed to a working plugin runtime. No product mock, stub, placeholder, fixed success or simulated metric is an acceptable delivered capability. Synthetic fixtures remain appropriate inside tests. Missing configuration and unavailable services must report non-success explicitly.

Coordination: [Total Recall correction tracker](/Users/greg/Github/total-recall/docs/projects/in-progress/PLUGIN_IMPLEMENTATION_CORRECTIONS/PLUGIN_IMPLEMENTATION_CORRECTIONS_PROJECT_TRACKER.md). Host showcase UI ownership is coordinated through the [showcase tracker](/Users/greg/Github/total-recall/docs/projects/in-progress/PLUGIN_SHOWCASE_UI/PLUGIN_SHOWCASE_UI_PROJECT_TRACKER.md); the correction tracker above is the canonical cross-repository handoff.

### Active correction work

- [ ] **PIC-042 (P1)** Recompute hash from restored bytes; retain stable identity/history metadata; route canonical registry mutations through declared SSSS operations, leaving command files as validated projections. Verify: Rollback to distinct bytes yields matching SHA-256 and stable identity; rejected/unauthorized operations cannot change files; interrupted update is atomic.
- [ ] **PIC-043 (P1)** Implement real Mac mini test execution and full manifest-aware promotion; create plugin-owned command catalog/editor/run/history UI using actual registry and risk controls. Verify: Failing command tests return failure with actual logs; promoted verb resolves from clean installation; UI executes real safe command and displays real output; protected risk defaults to a real dry run.

### Final verification and release closure

- [ ] Export this exact worktree to the Mac mini and run `npm test` plus configured conformance/quality gates as bounded background jobs; retain command, revision, counts and failure evidence.
- [ ] Install in a clean brain and verify declared commands/UI and extension registration against real host dispatch and persistence.
- [ ] Walk through actual UI actions, failure/recovery, state persistence after restart and real output provenance; eliminate central fake preview dependencies.
- [ ] Record any live provider probe separately from synthetic unit tests; verify durable records and remove synthetic runtime artifacts.
- [ ] Reconcile manifest/package/docs, document rollback and packaging excludes, and check each correction only after its acceptance evidence exists.

Verification log, 2026-09-30: source/doc inventory only; no fresh external HEAD suite or live certification.
