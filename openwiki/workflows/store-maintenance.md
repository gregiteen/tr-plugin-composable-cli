---
title: Store maintenance
description: Procedures for migrating legacy commands, rekeying project registrations, and releasing and syncing command bundles across nodes.
type: guide
tags: [migrate, rekey, release, sync, command-store]
---

# Store maintenance

Sources: [src/migrate.mjs](../../src/migrate.mjs), [src/rekey.mjs](../../src/rekey.mjs), [src/release.mjs](../../src/release.mjs), [cli.mjs:431-457](../../cli.mjs).

## migrate

`total-recall command migrate [--dry-run] [--remove-legacy] [--json]`

- Sources: `<root>/.agent/commands` and `<root>/.agent/skills/total-recall/integrations` for the current and every registered project, `<global agent dir>/commands/groups/<id>`, `<global agent dir>/commands`, and `<global brain>/integrations`.
- For each `.mjs` (not `.test.mjs`) with a valid, non-built-in name: the newer file (document `updated`, else mtime) wins on a content conflict; the loser is saved in history and the conflict is reported with `path`, `kept` and `archived` hashes. Identical content is skipped. A `migrations.json` journal in `.history/<name>/` makes reruns idempotent. Risk comes from the document or `// @risk`, defaulting to `write`. Imported commands record `migrated_from`.
- `--dry-run` only plans and takes no lease.
- `--remove-legacy` deletes a legacy folder only when every command in it was imported and the store resolves each with a matching hash; other files are archived under `<store>/.legacy/`. Global-legacy folders with groups, integration documents, and folders reached through a link that is not a project `.agent/commands` directory are retained. A project `.agent` linked to a shared brain (blue/green deploys) is handled when its real target is a project `.agent/commands` folder ([migrate.mjs:140-150](../../src/migrate.mjs)).
- Result: `{ dryRun, imported, skipped, conflicts, errors, removed, retained }`; exit 1 if `errors` is non-empty.

## rekey

See [Project identity](../concepts/project-identity.md).

## release and sync

`total-recall command release [--json]` bundles every local store entry (`.mjs`, `.md`, optional `.test.mjs`) into `<store>/releases/commands.bundle.json` with format `composable-cli-commands/1`, per-file SHA-256 values and a `bundle_sha256`. It reports `{ bundle, bundle_sha256, commands, published: false }`; distribution across the mesh is a separate step.

`total-recall command sync <bundle> [--node <id>] [--sha256 <digest>]` verifies the bundle (format, digest, each file hash, metadata matching the document, no duplicates, valid risk and names), optionally pins the digest, filters commands that target the node (default `TR_NODE_ID` or hostname), writes them read-only (`0o444`) into a new `.release-<uuid>` generation and swaps the `released` symlink. Older generations are removed except the previous one. Only one `--node` is accepted; a malformed `--sha256` is a usage error. Result: `{ bundle_sha256, node, installed }`.

Released copies are consulted after local copies within each scope ([Command store](../architecture/command-store.md)).
