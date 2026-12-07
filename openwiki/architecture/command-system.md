---
title: Command System Architecture
description: The plugin routes command management, direct host dispatch, and v2 composition through separate entry points.
type: architecture
tags: [cli, registry, dispatch]
---

# Command System Architecture

| Entry point | How it works |
| --- | --- |
| `total-recall composable-cli <operation>` | The manifest routes to `cli.mjs`. The bare namespace runs `status`. |
| `total-recall command <operation>` | The manifest alias uses the same handler and preserves native argument parsing, help and output for management commands. The bare alias prints native help. |
| `total-recall <registered-name>` | The host's direct command path consumes the store provider's eligible argv-style files. A registered `read` or `write` module with no v2 `meta` declaration can be exposed by the provider. |
| `tr(name, args, options)` | The composition helper uses the plugin's scoped resolver and imports a resolved v2 module in-process. A resolved untyped module fails in this entry point. |

[Plugin manifest](../../plugin.json) · [CLI handler](../../cli.mjs) · [Native adapter](../../src/native-command.mjs) · [Directory provider](../../src/store.mjs) · [Composition helper](../../src/compose.mjs)

The host runner may forward the primary namespace for either spelling. For that case the native adapter checks the direct CLI parent's command line on Linux (`/proc`) or macOS (`/bin/ps`) to recover `command` when the parent is the verified `TOTAL_RECALL_BIN`. Native help delegates to the host's help-only path. Native operation failures with `--json` send diagnostics to stderr. The plugin namespace generally emits a JSON error for failed operations with `--json`, while its unknown-subcommand diagnostic goes to stderr with exit 2. [Native adapter](../../src/native-command.mjs) · [CLI handler](../../cli.mjs) · [Entry-point tests](../../test/native-command-compatibility.test.mjs)

The handler validates the command name and owner, generates the source, and writes a sibling SSSS record. It removes newly created source on registry failure and restores the previous source if an update's registry write fails. Updates and rollbacks snapshot the source before replacing it. See [command store and registry](command-store.md) for the write paths. [CLI handler](../../cli.mjs) · [Source generation](../../src/command.mjs) · [Registry](../../src/registry.mjs)

- [Command files](../concepts/command-system.md)
- [Scope resolution and discovery](../concepts/resolution.md)
- [Execution wrappers](../workflows/command-execution.md)
