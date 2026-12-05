---
title: Registry
description: Explains cli_command SSSS documents, version history snapshots and rollback in the Composable CLI registry.
type: architecture
tags: [registry, history, rollback, ssss]
---

# Registry

Sources: [src/registry.mjs](../../src/registry.mjs), [src/ssss-documents.mjs](../../src/ssss-documents.mjs), [schemas/cli_command.schema.json](../../schemas/cli_command.schema.json).

## cli_command documents

Each command has a sibling `<name>.md`. Required SSSS fields: `type`, `id`, `name`, `scope`, `risk`, `version`, `code_sha256`. Optional: `project`, `group`, `nodes`, `released`, `migrated_from`. The extension registers the primitive with `portability: tenant_private`, `immutable_fields: ['id']`, and enums `scope` = project|group|global, `risk` = read|write|money|dns-cert|production-deploy|secret-revoke ([ssss-documents.mjs:13-19](../../src/ssss-documents.mjs)). The JSON schema additionally describes `author`, `created`, `updated`, `description`, `background_allowed`, `last_test`, `last_test_ok`, `source` (inline, from-plugin, config-for-skill, upgraded, nickname) and `tags`, with `additionalProperties: false`.

`writeRegistry` ([registry.mjs:36-94](../../src/registry.mjs)) keeps the existing `id` and `created`, recomputes `code_sha256` from the `.mjs`, stores `background_allowed`, and sets `released: false` when `unreleasedOnThisNode()` is true. That is the case when the plugin configuration (`TR_PLUGIN_CONFIG`) has `homeNode` (or `home_node`) differing from the current node id (`--node` value, `TR_NODE_ID`, or hostname). Invalid configuration JSON throws "Invalid composable-cli plugin configuration".

Documents are written and deleted through the host's `pluginDocumentOperation` with the `composable-cli` extension, relative to the store root.

## History and rollback

- `snapshotForHistory` copies the current source to `.history/<name>/v<version>.mjs` (never overwriting).
- `listHistory` returns the numeric versions from files matching `v<n>.mjs`.
- `rollback(name, version, dir)` snapshots the current version, restores the chosen snapshot atomically, bumps the registry `version`, refreshes `updated` and recomputes `code_sha256` from the restored source; if the document write fails the previous source is restored.

`migrate` and `rekey` also write history files (`v<n>.test.mjs`, `migrations.json`, `rekey-<sha>.json` receipts); see [Store maintenance](../workflows/store-maintenance.md).
