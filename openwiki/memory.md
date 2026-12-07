---
title: Command records and Total Recall memory
description: Composable CLI uses native SSSS documents for its command registry inside the plugin-owned store.
type: reference
tags: [ssss, registry, memory]
---

# Command records and Total Recall memory

General-purpose memory commands such as `remember` and `recall` are outside this plugin's command surface. Composable CLI registers a tenant-private SSSS primitive named `cli_command` for its own records. Registration and deletion go through the host's plugin document operation with `plugin: 'composable-cli'` and the command store as `vaultRoot`. [CLI declarations](../plugin.json) · [SSSS document adapter](../src/ssss-documents.mjs)

A `<name>.md` record describes the sibling `<name>.mjs` source, including its stable ID, scope, owner, risk, version and source digest. See the [command store](architecture/command-store.md) for the layout and use `total-recall command show <name> --json` to read the selected registration and code together. [Registry](../src/registry.mjs) · [CLI handler](../cli.mjs)
