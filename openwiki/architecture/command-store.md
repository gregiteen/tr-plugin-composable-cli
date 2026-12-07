---
title: Command store and registry
description: Composable CLI persists source, SSSS command records, tests, history, and reports in a store owned by the plugin.
type: architecture
tags: [command-store, ssss, registry, history]
---

# Command store and registry

The default root is `<agent-dir>/skills/total-recall/plugin-state/composable-cli/commands/`. The plugin selects `<agent-dir>` from `AGENT_DIR`, then `_TR_TEST_AGENT_DIR`, then `~/.agent`. `total-recall composable-cli status --json` returns the resolved `store` and the current project and global bucket paths. [Store paths](../../src/store-paths.mjs) · [CLI handler](../../cli.mjs)

`TR_COMMAND_STORE` takes precedence over `<TR_PLUGIN_STATE_DIR>/commands` as a candidate override. The implicit state directory applies when `TR_PLUGIN_ID` is `composable-cli` or unset. A caller running under another plugin ID uses Composable CLI's own default unless it supplies a valid explicit override. Candidates must be inside the resolved global brain and pass real-path checks. The global skills directory may be relocated through a link. Store writes check both supplied and physical paths and reject a repository `.agent` or a linked write target below the resolved store. [Store paths](../../src/store-paths.mjs) · [Store tests](../../test/store.test.mjs)

| Path relative to store root | Contents |
| --- | --- |
| `project-<first 16 hex digits of SHA-256(identity)>/` | Local registrations for one project identity. |
| `group-<id>/` | Local registrations for one group. |
| `global/` | Local global registrations. |
| `<bucket>/<name>.mjs`, `<bucket>/<name>.md` | Source and SSSS registration for the command. |
| `<bucket>/<name>.test.mjs` | Optional adjacent Node test. |
| `<bucket>/.history/<name>/v<version>.mjs` | Source snapshots. |
| `<bucket>/reports/<name>-<uuid>.log` | Background stdout and stderr. |
| `.leases/` | Command store lease state. |
| `releases/commands.bundle.json`, `released` | Last locally built bundle and active synced generation pointer. |

[Store paths](../../src/store-paths.mjs) · [SSSS operations](../../src/ssss-documents.mjs) · [Registry](../../src/registry.mjs) · [Execution wrapper](../../src/contract.mjs) · [Release and sync](../../src/release.mjs)

## Registry and history

The SSSS primitive requires `type: cli_command`, `id`, `name`, `scope`, `risk`, `version` and `code_sha256`. The registry writer also records author, timestamps, description, `background_allowed` and `source`. Ownership uses `project` for project scope and `group` for group scope. Optional fields include `nodes`, `released` and `migrated_from`. The writer preserves the existing ID and creation time on updates and recalculates SHA-256 from the source. SSSS operations handle record writes and deletes with the command store as their vault root. [SSSS primitive and writer](../../src/ssss-documents.mjs) · [Registry](../../src/registry.mjs) · [Schema](../../schemas/cli_command.schema.json)

`create`, `update`, `remove`, `rollback`, `migrate`, `rekey`, `release` and `sync` run under a store lease with a 125,000 ms lease interval. Migration previews skip acquisition. Update and rollback save the current source at `v<version>.mjs` if that snapshot is absent. Rollback restores the selected source, increments the current registry version, and recalculates its digest. `history` returns the sorted snapshot versions. [CLI handler](../../cli.mjs) · [Lease adapter](../../src/ssss-documents.mjs) · [Registry](../../src/registry.mjs)

When `TR_PLUGIN_CONFIG` names a different `homeNode` (or `home_node`), registration, migration and rollback can mark a record `released: false`. These records remain eligible for local resolution under the same ownership and node rules. [Release flag handling](../../src/registry.mjs) · [Migration](../../src/migrate.mjs) · [Store filters](../../src/store.mjs)

- [Project identity and resolution](../concepts/resolution.md)
- [Migrate and rekey commands](../workflows/migrate-and-rekey.md)
- [Release and sync commands](../workflows/release-and-sync.md)
