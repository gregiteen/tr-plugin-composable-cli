---
title: Architecture Overview
description: Module map of the Composable CLI plugin and how the store, registry, resolution and execution layers interact.
type: architecture
tags: [architecture, components, cli, command-store]
---

# Architecture Overview

The plugin keeps every composed command in one shared command store under the global agent directory, describes each with a `cli_command` SSSS document, resolves them by scope, and runs them through Total Recall core.

## Modules

| File | Role |
| --- | --- |
| [cli.mjs](../cli.mjs) | Plugin entry point and `IMPLEMENTED` subcommand table. |
| [src/command.mjs](../src/command.mjs) | Name rules, built-in names, generating command files (inline, `--from-plugin`, `--config-for-skill`). |
| [src/registry.mjs](../src/registry.mjs) | Writes/reads `cli_command` documents, history snapshots, rollback. |
| [src/store-paths.mjs](../src/store-paths.mjs) | Store root, bucket names, write guards, atomic writes. |
| [src/store.mjs](../src/store.mjs) | Store discovery, group membership, released generations, per-node filtering. |
| [src/project-identity.mjs](../src/project-identity.mjs) | Project identity from Git origin, package repository, brain id or path. |
| [src/resolve.mjs](../src/resolve.mjs) | Scope order, legacy folder fallback, shadow detection. |
| [src/migrate.mjs](../src/migrate.mjs), [src/rekey.mjs](../src/rekey.mjs), [src/release.mjs](../src/release.mjs) | Store maintenance. |
| [src/native-command.mjs](../src/native-command.mjs), [src/host-package.mjs](../src/host-package.mjs) | Bridge to the host `total-recall-brain` package (`CLI_COMMANDS`, help, `describeCommandFile`). |
| [src/ssss-documents.mjs](../src/ssss-documents.mjs) | `cli_command` document primitive, validated writes, store lease. |
| [src/contract.mjs](../src/contract.mjs), [src/risk.mjs](../src/risk.mjs), [src/compose.mjs](../src/compose.mjs) | Exit codes, `--background` wrapper, risk gate, `tr()` composition. |
| [src/compile.mjs](../src/compile.mjs), [src/library.mjs](../src/library.mjs) | Host recompilation after mutations; CLI library catalog. |

```mermaid
graph TD
  CLI[cli.mjs] --> CMD[command.mjs]
  CLI --> REG[registry.mjs]
  CLI --> RES[resolve.mjs]
  RES --> STORE[store.mjs]
  STORE --> PATHS[store-paths.mjs]
  STORE --> ID[project-identity.mjs]
  REG --> DOCS[ssss-documents.mjs]
  CLI --> MIG[migrate / rekey / release]
  MIG --> STORE
```

## Core integration

`plugin.json` sets `cli.command_directories` to `src/store.mjs#storeCommandDirectories` so core can expose store directories for dispatch and compiled catalogs. That function returns only `read`/`write` commands that are not v2 (no `export const meta`), because core invokes those files with argv while composition supplies the v2 context and risk gate ([src/store.mjs:115-120](../src/store.mjs)). See [Command store](architecture/command-store.md) and [Resolution System](concepts/resolution.md).

## Design points

- Writes go through `assertStoreWrite`/`atomicStoreWrite`; nothing is written under a repository `.agent` directory.
- Registration is a SHA-256 of the source (`code_sha256`); discovery ignores incomplete or mismatched documents.
- Per-node targeting (`nodes`) and a `homeNode` configuration decide visibility and `released: false`.
- The host package is found through `TR_PACKAGE_ROOT` or the running `total-recall-brain` package ([src/host-package.mjs](../src/host-package.mjs)).
