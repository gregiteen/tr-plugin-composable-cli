---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — Architecture
description: Structure of the composable-CLI plugin — loader boundary, command contract, composition helper, registry, scopes and risk gates.
timestamp: 2026-09-28T00:00:00Z
tags: [project-management, architecture, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — Architecture

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 📋 Planned — **PRIORITY 1**
> **Author**: Claude (Opus 5.5) with Greg Iteen
> **Date**: 2026-09-28

---

## 1. Boundary with core

```
total-recall (core: SSSS files + vector index + files, daemon, built-in verbs)
  bin/total-recall.mjs
    built-in COMMANDS ──► handled by core
    otherwise        ──► plugin loader ──► tr-plugin-composable-cli.resolve(verb)
                                             ├─ project  <repo>/.agent/commands/
                                             ├─ group    <group store>/commands/   (each group containing the project, nearest first)
                                             ├─ global   <global agentDir>/commands/
                                             └─ plugin manifests (cli.command / commands[])
```

Core keeps: the built-in map, a 20-line loader that asks the plugin to resolve a verb, and the legacy direct-import path when the plugin is not installed (so existing `.agent/commands/*.mjs` keep working).

## 2. Repository layout (`tr-plugin-composable-cli`)

```
plugin.json                 id composable-cli, commands: command
src/resolve.mjs             scope search, shadow detection
src/contract.mjs            argv parsing, --help/--json/--background, envelope, exit codes
src/compose.mjs             tr(verb, args, {stdin}) helper
src/registry.mjs            cli_command SSSS documents, history, rollback
src/risk.mjs                risk classes, dry-run/--yes gate
src/generate.mjs            inline + --from-plugin + --config-for-skill generators (moved from core)
src/cli/command.mjs         the `command` verb
schemas/cli_command.schema.json
test/*.test.mjs             node:test
LICENSE                     The Workshop Collective LLC
```

## 3. Command file format (v2)

```js
// <name>.mjs
export const meta = { name, description, risk: 'read', version: 3, background: false };
export default async function main(args, { tr, json, dryRun, log }) {
  const id = await tr('project-id', ['--json']);   // → { ok, exitCode, data }
  return { data: { project: id.data.project_id } }; // envelope built by the contract
}
```

v1 files (current `run`/`default` exports, no `meta`) are wrapped at load time with `risk: 'write'` and no `--json` envelope guarantees; `command upgrade <name>` rewrites them to v2.

## 4. Registry document

`<scope dir>/commands/<name>.md` beside `<name>.mjs`:

```yaml
---
type: cli_command
id: <uuid>
name: vercel-rotate
scope: global            # project | group | global
owner_project: <project uuid>   # project scope
group: <group uuid>             # group scope
risk: secret-revoke
version: 3
author: <agent id>
created: <iso>
updated: <iso>
code_sha256: <hash>
---
```

History: `<scope dir>/commands/.history/<name>/<version>.mjs`. Global and group scope dirs may be git repositories; the plugin commits on create/update/remove when they are.

## 4b. Instruction rules

Implemented in core on 2026-09-28 as a compile-time projection, not memory nodes:

- `src/core/command-surface.mjs` parses command files **statically** (never imports them): `// @description`, `// @risk`, a plugin wrapper's `const description`, a `// … CLI command: <name> — <text>` header, or the leading comments of `run()`.
- `buildRulesBlock` (`src/core/surface.mjs`) appends `## Composable Commands` after the CLI quick reference: project dir first, then global, with shadowing shown.
- `compileSurface` also hashes command files and every `SKILL.md` (`derived/surface-inputs-hash.txt`), so a command or skill change recompiles even when no memory note changed (previously such changes were skipped by the vault-only hash).
- `command create|update|remove` and `--from-plugin` / `--config-for-skill` start a background `compile --project|--global`; `create/update` take `--description` and `--risk`; `update` keeps existing tags; `list --json` returns the same entries.

With v2 files the `meta` export becomes the tag source; group scope adds the group's command dir between project and global.

## 5. Composition helper

`tr()` resolves the verb through the same resolver. v2 commands run in-process (shared module cache, no respawn) with an isolated argv and captured stdout; built-ins and v1 commands run as `process.execPath <cli> <verb> … --json` subprocesses. Secrets are passed only through `stdin`. Nested calls inherit `dryRun`; a nested risky call without `--yes` fails the parent with exit 3.

## 6. Risk gate

| Risk | Default | With `--yes` |
|---|---|---|
| read, write | runs | runs |
| money, dns-cert, production-deploy, secret-revoke | prints plan, exit 3 | runs |

The plan is whatever the command returns with `dryRun: true`; commands of these classes must implement it (checked by `command test`).

## 7. Mesh and tests

`command test <name>` ships the command, its test and its dependencies to the Mac mini (`mesh exec macmini`) and runs `node --test`; results are recorded on the registry document (`last_test`, `last_test_ok`).
