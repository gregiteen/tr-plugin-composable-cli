---
title: Command management
description: Create, inspect, test, version, and promote registered commands through the Composable CLI.
type: guide
tags: [commands, cli, history, testing, promotion]
---

# Command management

Use `total-recall command` for the native CLI or `total-recall composable-cli` for the plugin namespace. Operations that take a command name default to the current project. Pass `--global` for the global scope or `--group <id>` for a group that contains this project. Those scopes are mutually exclusive. `create` and `update` accept repeatable `--node <id>` flags. When supplied on update, the flags replace the recorded node list. Omit them to retain it. [CLI handler](../../cli.mjs) · [Registry](../../src/registry.mjs)

## Create and inspect

```sh
total-recall command create <name> '<code>' --description "<purpose>" --risk read
total-recall command create <name> --from-plugin <plugin-directory>
total-recall command create <name> --config-for-skill <skill-id>
total-recall command read <name>
total-recall command show <name> --json
```

`--from-plugin` reads the named entry in the source plugin's `plugin.json` `commands` array and generates a wrapper for a regular `.mjs` handler inside that plugin. `--config-for-skill` uses the project-layer [skill schema](../skills.md). `read` prints source, and `show --json` returns `{ registry, code }` with `registry: null` when the file has no command record. [Generator](../../src/command.mjs) · [CLI handler](../../cli.mjs)

| Discovery command | Result |
| --- | --- |
| `total-recall composable-cli status --json` | Implemented operations, resolved store root, and paths for the selected project and global buckets. |
| `total-recall composable-cli list --json` | One row per match with `name`, `scope`, `path`, `description`, and `risk`. Description and risk come from source tags and can be `null`. |
| `total-recall command list --json` | One effective row per name with `scope`, description, risk and `shadows`. `--global` or `-g` filters to global entries. |
| `total-recall composable-cli library --json` | The host's installed plugin operation catalog plus scoped `composedCommands`. Pass `--plugin <id>` to select one plugin's declared operations. |

Library discovery inspects declared capabilities without executing those operations. Native `--json` failures report diagnostics on stderr. Successful `create`, `update`, `remove`, `rollback`, and `read` can still produce text or source with `--json`. [CLI handler](../../cli.mjs) · [Native adapter](../../src/native-command.mjs) · [Library source](../../src/library.mjs) · [Compatibility tests](../../test/native-command-compatibility.test.mjs)

## Update, restore, or remove

```sh
total-recall command update <name> '<replacement code>'
total-recall command history <name> --json
total-recall command rollback <name> <version>
total-recall command remove <name>
```

Update, rollback and remove target the selected local store bucket. Read operations can find a released or legacy copy, so removing a local registration can expose a lower-priority match. History reports `{ name, versions }`. Rollback restores source from a snapshot and increments the registry version. Remove deletes the local registry and source, leaving the history snapshots and tests on disk. [CLI handler](../../cli.mjs) · [Registry](../../src/registry.mjs) · [Local removal and released fallback test](../../test/compile.test.mjs)

## Locate and run tests

```sh
total-recall composable-cli test-path <name> --json
total-recall composable-cli test <name> --json
```

`test-path` locates the selected registration's adjacent regular `<name>.test.mjs` and reports its path without executing it. `test` runs the local Node executable with `--test` in the invocation's working directory, with a 120,000 ms timeout and a 128 KiB output buffer limit. The plugin JSON includes `ok`, `name`, `scope`, `testFile`, `exitCode`, `signal`, `stdout`, `stderr` and `error`. A failed child returns a failing process exit status, and native `command test --json` reports failure output on stderr. [Test handlers](../../cli.mjs) · [Test execution and path tests](../../test/compile.test.mjs)

## Promote an inline command

```sh
total-recall command promote <name> --to-plugin <destination-directory> --json
```

Promotion requires regular source and registry files, an inline-source header, a matching source SHA-256, and a registry risk of `read` or `write`. The CLI validates the destination manifest through the Total Recall host, registers a `commands` entry pointing to `commands/<name>.mjs`, and copies the source and any adjacent regular test. It rejects conflicting declarations and leaves the original registration available. [Promotion handler](../../cli.mjs) · [Promotion tests](../../test/compile.test.mjs)

See also [migrate and rekey](migrate-and-rekey.md) and [release and sync](release-and-sync.md).
