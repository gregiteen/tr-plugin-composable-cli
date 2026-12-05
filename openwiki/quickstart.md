---
title: Quickstart
description: Entry point for the Composable CLI plugin, with the first commands to run and links to every documentation page.
type: guide
tags: [cli, quickstart, commands, command-store]
---

# Quickstart

The `composable-cli` plugin (version 0.4.4, [plugin.json](../plugin.json)) creates, registers, versions, tests and distributes custom Total Recall commands. The plugin also answers `total-recall command ...`; the two spellings share one handler ([cli.mjs](../cli.mjs)).

## First commands

```sh
total-recall composable-cli status --json     # implemented subcommands, store root, project and global buckets
total-recall composable-cli library --json    # installed plugin operations plus composed commands
total-recall composable-cli library --plugin code-quality --json
total-recall composable-cli test-path COMMAND_NAME --json   # locate a test without running it
total-recall composable-cli test COMMAND_NAME --json        # run the test; review its source first
```

`status` is the default when no subcommand is given ([cli.mjs:493](../cli.mjs)). `library --plugin <id>` fails with "Selected plugin is not installed" for an unknown id and returns no composed commands ([cli.mjs:120-135](../cli.mjs)).

## Where to read next

- [Command CLI reference](cli-reference.md): every subcommand, flag and exit code.
- [Architecture overview](architecture.md) and [Command System Architecture](architecture/command-system.md): modules and how they fit.
- [Command store](architecture/command-store.md): where commands live on disk, buckets, released generations.
- [Registry](architecture/registry.md): `cli_command` documents, history and rollback.
- [Command System concept](concepts/command-system.md), [Resolution System](concepts/resolution.md), [Project identity](concepts/project-identity.md), [Risk management](concepts/risk-management.md).
- [Command Execution Workflow](workflows/command-execution.md) and [Store maintenance: migrate, rekey, release, sync](workflows/store-maintenance.md).
- [Skills](skills.md), [Memory](memory.md), [Secrets](secrets.md), [IDE personalization](ide.md), [OpenWiki](README.md).
- Section indexes: [architecture](architecture/index.md), [concepts](concepts/index.md), [workflows](workflows/index.md), [top index](index.md).

Sources: [README.md](../README.md), [plugin.json](../plugin.json), [cli.mjs](../cli.mjs).
