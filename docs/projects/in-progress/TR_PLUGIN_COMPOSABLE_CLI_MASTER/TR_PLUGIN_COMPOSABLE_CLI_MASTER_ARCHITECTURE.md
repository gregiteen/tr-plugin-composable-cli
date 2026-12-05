# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Architecture

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Date**: 2026-12-05
> **Based on**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md` and `_PRD.md`

This document records the architecture as verified in source at `0da5716`. The archived source architectures hold detail on the Home data flow and the store entry-point comparison.

## 1. Modules and ownership

| Module | Responsibility | Shared by |
| --- | --- | --- |
| `cli.mjs` | Plugin CLI entry point and the 17 operations (status, library, create, read, update, remove, list, show, history, rollback, test-path, test, promote, migrate, rekey, release, sync). Also serves the native `command` alias. | Store, Home, quick start |
| `src/command.mjs` | Command file CRUD and `commandList`, which skips `*.test.mjs`. | Home, CLI, store provider |
| `src/store.mjs`, `src/store-paths.mjs` | Single store root, buckets by scope and owner, `storeCommandDirectories` provider, write containment. | Core dispatch, CLI |
| `src/project-identity.mjs` | Identity order: git origin, `package.json` `repository`, brain `project_id`, `path:` real path. Returns previous owners for `rekey`. | Store, `rekey`, `migrate` |
| `src/registry.mjs` | `cli_command` SSSS documents, history snapshots, rollback with digest recompute. | CLI, Home |
| `src/resolve.mjs` | Scope order, legacy fallback with one notice, shadow detection. | CLI, core |
| `src/migrate.mjs`, `src/rekey.mjs`, `src/release.mjs` | Fleet operations: import, identity move, hash-pinned bundle and sync. | Rollout (M-06) |
| `src/contract.mjs`, `src/compose.mjs`, `src/risk.mjs` | Command contract, composition helper, risk gates. | Every command |
| `ui/home.js`, `ui/DESIGN.md`, `ui/chunks/*.md` | Native Home (`tr-composable-cli-home`, kind `panel`) and 17 portable chunks. | Host UI |
| `README.md` | Quick start. | Operators |

## 2. Data flow

Home calls `this.host.run('<operation>', [..., '--json'])` and parses actual output. Mutations (`test`, `rollback`, `remove`) run only on explicit click; `remove` needs a second click. The store holds all registered commands, history and reports under the global brain's `plugin-state/composable-cli/commands/`. Repository `.agent/` is never written.

## 3. Cross-project shared code and ordering

1. **Enumerator.** `commandList` feeds the CLI, the Home and the store provider. A change here needs the characterization test and the `ui-chunks` test.
2. **Identity.** `project-identity.mjs` is read by registration, resolution, `migrate` and `rekey`. A change needs `store`, `resolve-store`, `migrate` and `rekey` tests.
3. **Host contract.** The directory provider and inactive-help behavior need core `2e7b97b0` or newer. Tests skip without it (`providerHostSkip`). Acceptance in M-03 and M-05 must run against the pinned core, `total-recall-brain` 3.52.20.

## 4. Release and rollout architecture

`release` produces a hash-pinned bundle from the Mac mini store. `sync <bundle> --sha256 <digest>` installs it read-only on a target node and verifies every hash. A node-limited command (`--node`) is invisible elsewhere. Rollout per node: install plugin, `sync`, `migrate`, `rekey`, verify resolution, then remove a legacy folder only after the store resolves every command it held.

## 5. Dependency map

```
M-01, M-02 (core repo, D-1) ──┐
M-03 (D-2 developer API) ─────┼─▶ M-05 gates + release (blocked: M-07 authorization)
M-04 Home live validation ────┘          │
                                         ▼
                                  M-06 fleet migration, rekey, cloud verification
M-08 preset live runs (blocked: D-3 operator admission) — independent
```

## 6. Boundaries

The plugin does not own core dispatch, the plugin loader or the plugin-import runtime. Where a fix belongs there, it goes in the `total-recall` repository through its own project, and this project records it as a dependency.
