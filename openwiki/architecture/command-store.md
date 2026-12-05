---
title: Command store
description: Describes the on-disk command store, its bucket layout, released generations, environment overrides and write guards.
type: architecture
tags: [command-store, storage, architecture]
---

# Command store

Sources: [src/store-paths.mjs](../../src/store-paths.mjs), [src/store.mjs](../../src/store.mjs), [src/release.mjs](../../src/release.mjs).

## Location

`storeRoot()` returns `<global agent dir>/skills/total-recall/plugin-state/composable-cli/commands/`. The global agent dir is `AGENT_DIR`, else `_TR_TEST_AGENT_DIR`, else `~/.agent` ([store-paths.mjs:9-16](../../src/store-paths.mjs)). Overrides: `TR_COMMAND_STORE`, or `<TR_PLUGIN_STATE_DIR>/commands` when `TR_PLUGIN_ID` is unset or `composable-cli`. An override must lie inside the global brain and pass the repository-`.agent` check; an invalid override silently falls back to the default ([store-paths.mjs:66-85](../../src/store-paths.mjs)). When another plugin calls in, its own state directory never selects the store.

## Buckets

`bucketName` ([store-paths.mjs:96-103](../../src/store-paths.mjs)):

| Scope | Directory |
| --- | --- |
| global | `global` |
| group | `group-<id>` (id must match the group pattern) |
| project | `project-<first 16 hex of SHA-256 of the project identity>` |

Each bucket holds `<name>.mjs`, `<name>.md` (the [registry](registry.md) document), optional `<name>.test.mjs`, `.history/<name>/`, and `reports/` for background runs. The store root also holds `.leases/`, `.legacy/` (archived leftovers from `migrate --remove-legacy`), `releases/commands.bundle.json`, and the `released` pointer.

## Discovery

`storeEntries` reads each bucket (names matching `global`, `project-<16 hex>`, `group-...`) and keeps a command only when: the name matches `^[a-z][a-z0-9-]{0,63}$` and is not a built-in; the `.md` parses as `type: cli_command` with the same `name`; the `.mjs` is a regular file; and the metadata yields a valid bucket ([store.mjs:63-83](../../src/store.mjs)). Invalid registrations are skipped silently.

`scopedStoreEntries` then filters for the current project identity, group membership, and target node (`nodes` absent or empty = every node), in scope order project, group, global. Within each scope, local entries come before released entries ([store.mjs:85-101](../../src/store.mjs)). Groups are the `*.md` files in `<global brain>/groups/` whose `members` include the brain project id or the project identity.

## Released generation

`sync` installs a bundle into a `.release-<uuid>` directory and atomically repoints the `released` symlink ([release.mjs:74-123](../../src/release.mjs)). `releasedGeneration` accepts either a real `released` directory or a symlink whose target matches `.release-<36 hex/dash chars>`; anything else throws "Unsafe released command store". `localOnly: true` skips the released copy.

## Write guards

- `assertOutsideRepoAgent` refuses any path under a `.agent` directory that is not the global agent dir, or that sits in a Git checkout or has a brain `project_id` ([store-paths.mjs:40-64](../../src/store-paths.mjs)).
- `assertStoreWrite` requires the target inside the store root.
- `atomicStoreWrite` writes a `.tmp-<uuid>` file with mode `0o600` by default and renames it.
- Deployed commands: a project command can be matched from a deployed package through its `package.json` repository field ([Project identity](../concepts/project-identity.md)). Background reports of a released command are written to the owning bucket's `reports/`, not the read-only generation ([src/command.mjs](../../src/command.mjs) generated plugin command).
