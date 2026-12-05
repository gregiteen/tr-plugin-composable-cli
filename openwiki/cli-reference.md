---
title: Command CLI reference
description: Reference for every composable-cli subcommand, its flags, effects, exit codes and the native `total-recall command` spelling.
type: reference
tags: [cli, reference, commands]
---

# Command CLI reference

Subcommands are declared in [plugin.json](../plugin.json) (`cli.subcommands`) and implemented in the `IMPLEMENTED` table in [cli.mjs:102-458](../cli.mjs). The plugin id is `composable-cli`, with `command` as alias and `answers_help: true`.

## Two spellings

`total-recall composable-cli <sub>` is the plugin form. `total-recall command <sub>` is the native form; the handler detects it in `isNativeCommandInvocation` ([src/native-command.mjs:17](../src/native-command.mjs)). Native syntax applies to `create`, `read`, `update`, `remove` and `list` and parses `--global`/`-g`, `--json`, and the value options `--description`, `--risk`, `--group`, `--node`, `--from-plugin`, `--config-for-skill` ([native-command.mjs:75-92](../src/native-command.mjs)). For the other subcommands the plugin handler runs. With `--json`, the native form sends failure diagnostics to stderr ([cli.mjs:535-538](../cli.mjs)).

## Subcommands

| Subcommand | Effect | Notes |
| --- | --- | --- |
| `status` | read | Default subcommand. `--json` prints `plugin`, `implemented`, `store`, `scope.project`, `scope.global`. |
| `library [--plugin <id>]` | read | Installed plugin operations plus `composedCommands` (name, scope, description, risk, `command`). Source: [src/library.mjs](../src/library.mjs). |
| `create <name> "<code>"` | write | Flags: `--description`, `--risk`, `--global`, `--group <id>`, repeatable `--node <id>`, `--from-plugin <dir>`, `--config-for-skill <skill-id>`. Default risk is `write` in plugin form; native form leaves it undefined until registration. Built-in names are refused. |
| `read <name>` | read | Prints command source. |
| `update <name> "<code>"` | write | Snapshots the current version into history, rewrites the source, bumps the registry version. A failed registry write restores the previous source. |
| `remove <name>` | destructive | Deletes the registry document and the `.mjs`. |
| `list [--json]` | read | One row per effective command; native `--json` includes shadowed scopes (`shadows`) and description/risk read from the file header. Native `--global` filters to global scope. |
| `show <name> [--json]` | read | Registry document and source. |
| `history <name>` | read | Version numbers found in `.history/<name>/`. |
| `rollback <name> <version>` | write | Usage error (exit 2) when the version is not an integer. |
| `test-path <name>` | read | Locates `<name>.test.mjs` without running it; it must be a regular file inside the scope directory. |
| `test <name>` | write | Runs `node --test <file>` with a 120 s timeout and 128 KiB output buffer; reports `ok`, `exitCode`, `signal`, `stdout`, `stderr`. Manifest timeout is 125000 ms. |
| `promote <name> --to-plugin <dir>` | write | Registers a digest-matching inline `read` or `write` command in another plugin's `plugin.json` and copies source and test into its `commands/`. Gated risks are refused. Needs a verified `TR_PACKAGE_ROOT`. |
| `migrate [--dry-run] [--remove-legacy]` | write | See [Store maintenance](workflows/store-maintenance.md). |
| `rekey [--from <previous-identity>]` | write | See [Project identity](concepts/project-identity.md). |
| `release` | read (per manifest) | Writes a SHA-256 bundle; see [Store maintenance](workflows/store-maintenance.md). |
| `sync <bundle> [--node <id>] [--sha256 <digest>]` | write | Installs a verified bundle read-only. |

`SKILL.md` also lists `upgrade <name>`, but no `upgrade` entry exists in the `IMPLEMENTED` table, so the plugin answers `"upgrade" is not implemented` with exit code 2 ([cli.mjs:508-516](../cli.mjs), [skills/composable-cli/SKILL.md](../skills/composable-cli/SKILL.md)).

## Scope flags

`detectScope` ([cli.mjs:42-53](../cli.mjs)): `--global` selects global scope; `--group <id>` selects a group and fails unless the id matches `^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$` and the current project is a member; both together fail with "Select one command scope"; otherwise project scope with the current [project identity](concepts/project-identity.md).

## Exit codes

From [src/contract.mjs](../src/contract.mjs): `0` OK, `1` error, `2` usage, `3` risk gate abstained (dry run). See [Risk management](concepts/risk-management.md).

## Locking and recompilation

`create`, `update`, `remove`, `rollback`, `migrate`, `rekey`, `release` and `sync` run inside `withCommandStoreLease` (a 125 s file lease under `<store>/.leases`), except `migrate --dry-run` ([cli.mjs:460,520](../cli.mjs), [src/ssss-documents.mjs:34-43](../src/ssss-documents.mjs)). After `create`, `update`, `remove`, `rollback` or `promote`, the plugin asks the host to recompile instruction surfaces when a `compile` dependency is supplied ([src/compile.mjs](../src/compile.mjs)); a failed compile raises an error telling you to run `total-recall compile`.
