---
title: Quickstart
description: Inspect the command store and register and run a project-scoped command through Total Recall.
type: guide
tags: [cli, quickstart, commands]
---

# Quickstart

With the Composable CLI plugin available in Total Recall, run these read-only commands from your project:

```sh
total-recall composable-cli status --json
total-recall composable-cli list --json
```

`status` reports `plugin`, `implemented`, `store`, and the `project` and `global` write paths under `scope`. `list` shows each matching command and its source path. For one effective row per name with a `shadows` array, use `total-recall command list --json`. [CLI handler](../cli.mjs) · [Native list adapter](../src/native-command.mjs)

Register an inline command under an unused name, invoke it, and inspect its source and registry record:

```sh
total-recall command create wiki-hello 'console.log("Hello " + (args[0] ?? "world"));' \
  --description "Print a greeting." --risk read
total-recall wiki-hello Ada
total-recall command show wiki-hello --json
```

The default scope is the current project. The command writes a greeting to stdout through the host's direct command dispatch. The plugin stores the source and record in its own command store. [Command source generator](../src/command.mjs) · [Host directory provider](../src/store.mjs) · [Direct dispatch test](../test/resolve-store.test.mjs)

- [Manage commands, inspect tests, and promote a command](workflows/command-management.md)
- [Run and compose commands](workflows/command-execution.md)
- [Resolve scope and node eligibility](concepts/resolution.md)
- [Understand risk classes](concepts/risk-management.md)
- [Find plugin architecture and all other pages](index.md)
