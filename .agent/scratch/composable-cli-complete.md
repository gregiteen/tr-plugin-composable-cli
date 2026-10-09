# Implementation Complete — COMPOSABLE_CLI_PLUGIN

Date: 2026-09-30  
Phase: 2/3/3B/4 core implementation  
Version: 0.2.0  

## What was delivered

### Phase 2 — Contract and composition
- `src/compose.mjs` — `tr()` composition helper: in-process for v2 commands (shared module cache, no respawn), subprocess + `--json` for v1/builtins, secrets via stdin only, nested dryRun inheritance, risk gate for gated classes
- `src/v1-wrapper.mjs` — v1 legacy wrapper: `isV1Command()`, `v1Risk()` (reads @risk tag, defaults to 'write'), `v1Description()`, `upgradeCommand()` (v1→v2 rewrite with meta and default export), `wrapV1Command()` (adds --help/--json/exit codes to any v1 handler)
- Examples ported to v2: `project-id.mjs` and `group.mjs` now export `meta` and use `process.exitCode` instead of `process.exit()`
- `isV2Command()` added to `contract.mjs`

### Phase 3 — Registry, scopes, shadowing
- `schemas/cli_command.schema.json` — SSSS document schema for registered commands (type, id, name, scope, owner_project, group, risk, version, author, timestamps, code_sha256, source, etc.)
- `src/registry.mjs` — `writeRegistry()` writes cli_command SSSS documents, `readRegistry()` reads them, `snapshotForHistory()` preserves prior versions, `listHistory()` enumerates versions, `rollback()` restores a previous version
- `src/resolve.mjs` — `getCommandTargets()` enumerates project/group/global dirs, `resolveGroupDirs()` finds group command directories through `project_group` membership, `detectShadow()` refuses built-in names (throws) and warns on scope shadowing, `shadowWarning()` returns warning text, `resolveCommand()` resolves a verb through the full scope chain

### Phase 3B — Nickname tags design
- `docs/nicknames-design.md` — Complete design document: where nicknames live (package.json, launcher headers, integration frontmatter, automation registry), risk/description declaration, discovery, resolution priority, shadowing rules, standard contract, surfaces, and an implementation plan

### Phase 4 — Risk gates
- `src/risk.mjs` — `hasRiskGate()` checks gated classes (money/dns-cert/production-deploy/secret-revoke), `validateRisk()` validates risk class names, `parseRiskArgs()` extracts --yes from argv, `dryRunResult()` runs handler in dry-run mode and returns plan

### Other
- `cli.mjs` updated to expose all new subcommands: create/read/update/remove/list/show/history/rollback/upgrade/test/promote
- `plugin.json` v0.2.0 with full subcommand manifest
- `package.json` v0.2.0
- `README.md` updated with architecture overview
- `skills/composable-cli/SKILL.md` updated
- 13 new tests added (22 total), all passing
- Tracker updated: Phase 2 items marked complete, Phase 3/4/3B core items marked complete

## Remaining
- **Phase 0**: TWC entity confirmation — no public incorporation found; needs Greg to confirm
- **Phase 3B**: nickname discovery implementation (`src/nickname.mjs`), standard contract on nicknames, surfaces, tests
- **Phase 4**: `vercel-rotate` to use risk gate instead of its own guard
- **Phase 5**: `command test` Mac mini mesh execution
- **Phase 6**: Install into tracked repos, update quickstart
- Bugs: `skill deploy --dry-run` ignored, `init --project` copies global skill support folders, `skill register` without `--global`