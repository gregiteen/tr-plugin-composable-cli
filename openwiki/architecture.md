---
title: Architecture Overview
description: The Composable CLI plugin manages registered commands, supplies scoped source paths to Total Recall, and runs v2 composition.
type: architecture
tags: [architecture, cli, components]
---

# Architecture Overview

Total Recall hosts a plugin with two management entry points, `total-recall composable-cli` and `total-recall command`. The plugin owns command registration, source generation, history, testing, promotion, migration, and local bundle handling. [Plugin manifest](../plugin.json) · [CLI handler](../cli.mjs)

| Interface | Implementation |
| --- | --- |
| Command management | `cli.mjs` handles the operations. `src/native-command.mjs` adapts the native `command` spelling. |
| Command storage | The store groups source and SSSS records into buckets by owner. The plugin uses the store root as the SSSS document vault. |
| Host dispatch and discovery | `cli.command_directories` names `src/store.mjs#storeCommandDirectories`. It supplies scoped directories and a per-directory allowlist of eligible `read` and `write` entries that use the host's argv contract. |
| In-process composition | `tr()` in `src/compose.mjs` resolves scoped custom commands and uses the v2 handler context. For verbs outside that resolver, it calls the Total Recall executable. |
| CmdSmith Home | The host mounts `tr-composable-cli-home` and provides its operation bridge. |

[Native command adapter](../src/native-command.mjs) · [SSSS document operations](../src/ssss-documents.mjs) · [Store provider](../src/store.mjs) · [Composition helper](../src/compose.mjs) · [Home source](../ui/home.js)

The host module adapter uses `TR_PACKAGE_ROOT` when supplied and verifies the package name is `total-recall-brain`. Otherwise it checks the running host script's real path for that package, then falls back to module resolution of `total-recall-brain`. The provider can run inside the host process. [Host module adapter](../src/host-package.mjs)

At the documented commit, the package version is `0.4.4`. Its SSSS CLI dependency is `@gregiteen/ssss-cli` `0.14.8` with an `@ssss/cli` override to the same version. The development pin for `total-recall-brain` is `3.52.20`. [Package manifest](../package.json)

- [Architecture index](architecture/index.md)
- [Resolution order and compatibility](concepts/resolution.md)
