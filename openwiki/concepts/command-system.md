---
title: Command System
description: Concept overview of what a composed command is, its file layout, naming rules and where it is stored.
type: concept
tags: [CLI, commands, registry, versioning]
---

# Command System

A composed command is a `<name>.mjs` file plus a `<name>.md` `cli_command` document, stored in a [command store](../architecture/command-store.md) bucket. Sources: [src/command.mjs](../../src/command.mjs), [src/registry.mjs](../../src/registry.mjs), [src/contract.mjs](../../src/contract.mjs).

## Definition

- Names are lowercase kebab-case, `^[a-z][a-z0-9-]{0,63}$`; built-in Total Recall names are reserved ([architecture page](../architecture/command-system.md) lists them).
- A v2 command exports `meta` (name, description, risk, version, optional `background`) and a default `main(args, { tr, json, dryRun, log })` ([skills/composable-cli/SKILL.md](../../skills/composable-cli/SKILL.md)).
- A native command exposes `run(argv)` or a default function; core invokes it as `total-recall <name>`.
- Scope is `project`, `group` or `global`; project commands belong to a [project identity](project-identity.md).
- Optional `nodes` limit which nodes see the command; no nodes means every node.

## Lifecycle

1. `create` writes source and registry document (version 1).
2. `update` snapshots the prior version, rewrites the source, increments the version.
3. `rollback <name> <version>` restores a snapshot and also increments the version.
4. `test-path` / `test` find and run `<name>.test.mjs`.
5. `release` / `sync` distribute commands across nodes ([Store maintenance](../workflows/store-maintenance.md)).
6. `promote` moves a read/write inline command into a plugin.

Execution details are in [Command Execution Workflow](../workflows/command-execution.md); lookup order is in [Resolution System](resolution.md); gating is in [Risk management](risk-management.md). The legacy folder locations (`<repo>/.agent/commands`, `~/.agent/commands`) are no longer the write target; they are read for compatibility until [migrated](../workflows/store-maintenance.md).
