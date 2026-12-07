---
title: IDE instruction surfaces
description: Composable CLI exposes command directories to the Total Recall host that builds instruction surfaces.
type: reference
tags: [ide, compile, host-integration]
---

# IDE instruction surfaces

IDE personalization and `connect` belong to the host and are outside this plugin's command surface. The plugin's integration point is the `cli.command_directories` provider, which exposes scoped directories and allowed filenames to Total Recall. [Plugin manifest](../plugin.json) · [Store directory provider](../src/store.mjs)

The handler calls `compileCommandMutation` after successful `create`, `update`, `remove`, `rollback`, and `promote` when the caller injects a compiler. It passes a project root and whether `--global` or `--group` was selected. If compilation fails, the diagnostic reports that the command changed and names `total-recall compile`. The handler's regular invocation without an injected compiler skips that step. [CLI handler](../cli.mjs) · [Compile adapter](../src/compile.mjs) · [Compile tests](../test/compile.test.mjs)

See [command resolution](concepts/resolution.md) for provider eligibility and [command management](workflows/command-management.md) for the native inventory.
