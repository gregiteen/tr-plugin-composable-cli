---
title: Migrate and rekey commands
description: Import legacy command folders into the store and move local registrations to the current project identity.
type: guide
tags: [migration, rekey, legacy, project-identity]
---

# Migrate and rekey commands

## Import legacy folders

```sh
total-recall command migrate --dry-run --json
total-recall command migrate --json
```

`migrate` inventories legacy `.mjs` command modules, excluding `.test.mjs` files as commands. It reads the current project and projects registered in the global brain, legacy group directories, `<agent-dir>/commands/`, and project and global `integrations/` directories. Integration command modules are imported at global scope. The preview reports the planned imports and conflicts without writing store files. [Migration inventory and preview](../../src/migrate.mjs)

The importer takes the current source, its optional adjacent test and registry document, and existing legacy version snapshots. When sources differ, it keeps the newer one by registry `updated` timestamp or by file mtime if the timestamp is unavailable. Ties keep the incumbent. The losing source is retained in `.history/<name>/` and the conflict includes both digests. `.history/<name>/migrations.json` records the original path and source hash so rerunning the import skips already recorded inputs. [Migration implementation](../../src/migrate.mjs) · [Migration tests](../../test/migrate.test.mjs)

### Remove eligible legacy folders

```sh
total-recall command migrate --remove-legacy --json
```

Cleanup requires every legacy command to resolve from the matching local store owner with the same source hash, and checks that the originals still match. An integrations directory that contains native `type: integration` records is retained. A legacy global command folder with remaining group entries is also retained. Other regular data that would be lost is archived under `<store>/.legacy/` before removal. [Cleanup checks](../../src/migrate.mjs)

If a deployment links `.agent` to a shared project brain, cleanup can follow the parent link when the real target is itself a `.agent/commands` directory distinct from the global legacy directory. The `commands` directory cannot be a symlink of its own. JSON reports `imported`, `skipped`, `conflicts`, `errors`, `removed`, and `retained` on a successful native invocation. Reported errors produce a failing exit status. [Linked-project cleanup](../../src/migrate.mjs) · [Migration output](../../cli.mjs) · [Linked-folder tests](../../test/migrate.test.mjs)

## Rekey local project registrations

Run from the current project after its effective [project identity](../concepts/resolution.md) changes:

```sh
total-recall command rekey --json
total-recall command rekey --from <previous-identity> --json
```

`rekey` considers the local brain project ID and `path:<canonical project root>` when they differ from the current owner. `--from` adds an earlier identity, such as a previous repository origin. Each move verifies the source digest, copies the source, optional test and history, writes a `rekey-<source document sha256>.json` receipt under the destination history, and commits the destination record with the new owner before removing the old one. Compatible destinations can be deduplicated. Conflicting registry metadata or file contents produce an error for that command and leave the conflicting entries in place. The receipt and retained source record let cleanup resume after an interrupted move. [Project identity](../../src/project-identity.mjs) · [Rekey implementation](../../src/rekey.mjs) · [Rekey tests](../../test/rekey.test.mjs)

The CLI returns the new owner as `to` and a `moved` count on success. Rekey changes local registrations. To distribute them, [build and sync a new bundle](release-and-sync.md). [Rekey CLI handler](../../cli.mjs) · [Rekey implementation](../../src/rekey.mjs)
