---
title: Command System Architecture
description: Describes how commands are created, registered, versioned and executed, including generated plugin and skill-config commands and the background wrapper.
type: architecture
tags: [cli, commands, registry, execution]
---

# Command System Architecture

Sources: [src/command.mjs](../../src/command.mjs), [src/registry.mjs](../../src/registry.mjs), [src/contract.mjs](../../src/contract.mjs), [src/compose.mjs](../../src/compose.mjs), [cli.mjs](../../cli.mjs).

## Creating commands

`commandCreate` validates the name (`COMMAND_NAME = ^[a-z][a-z0-9-]{0,63}$`), rejects built-in names (the host's `CLI_COMMANDS` plus `help`, `version`, `status`, `recall`, `remember`, `compile`, `resolve`, `secret`, `secrets`, `harness`, `agent`, `mesh`, `brief`, `group`, `groups`, `project-id`, `skill`, `skills`, `plugin`, `plugins`, `app`, `command`, `start`) with exit code 2, and refuses to overwrite an existing file. Three sources:

1. **Inline code.** The file begins `// Auto-generated custom CLI command: <name>`, followed by `// @description` and `// @risk` tags. In the native form the code is the body of `run(argv)` (with `args` = argv minus the command name) unless it contains `import`/`export`, in which case it is used as a complete module.
2. **`--from-plugin <dir>`.** Generates a wrapper around a handler declared in that plugin's `plugin.json` `commands[]`; the handler must be a safe relative `.mjs` path that is a regular file inside the plugin. The wrapper supports `--help`, `--json` and, only if the spec has `background: true`, `--background`.
3. **`--config-for-skill <id>`.** Generates `config|detect|init` commands for a layered skill; requires `.agent/skills/<id>/core/config.schema.json` in the repository and is refused with `--global`.

After the file is written, `cli.mjs` writes the registry document ([Registry](registry.md)); if that fails, the new file is removed.

## Execution contract

[src/contract.mjs](../../src/contract.mjs) defines exit codes OK 0, ERROR 1, USAGE 2, ABSTAIN 3, and `wrapCommandExecution`, which handles `--help`/`-h`, `--json` envelopes `{ ok, exit_code, result }`, and `--background`. A background run is allowed only when the command has `background_allowed`; it opens `<bucket>/reports/<name>-<uuid>.log` (mode `0o600`), spawns a detached child with output redirected to it, and returns `{ ok, pid, report }`.

A v2 command is a file with `export const meta = ...` ([contract.mjs `isV2Command`](../../src/contract.mjs)). V2 commands run in-process under `tr()`; other custom commands called through `tr()` return `Command <verb> requires native metadata; recreate it with composable-cli create` ([compose.mjs](../../src/compose.mjs)). Built-ins run as subprocesses with `--json`. See [Risk management](../concepts/risk-management.md).

## Versioning

Snapshots, rollback and version bumps are described in [Registry](registry.md). The `promote` subcommand moves an inline `read`/`write` command into another plugin ([CLI reference](../cli-reference.md)).

Related: [Command store](command-store.md), [Resolution System](../concepts/resolution.md), [Command System concept](../concepts/command-system.md).
