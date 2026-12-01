# COMPOSABLE_CLI_COMMAND_STORE — Architecture

- `src/store.mjs` resolves the store root from `TR_PLUGIN_STATE_DIR` (global install) with `~/.agent/skills/total-recall/plugin-state/composable-cli/commands` as the fallback, and computes project identity (`git remote get-url origin` normalized, else the brain project id).
- `src/ssss-documents.mjs` uses the store root as `vaultRoot`, so SSSS state lands inside the store.
- `src/registry.mjs` writes `<name>.mjs` and `<name>.md` into the store; `.history` moves with it. Metadata gains `project` (identity), `group` and `nodes`.
- `src/resolve.mjs` builds candidates from the store by metadata, then the legacy folders as a migration fallback (logged once per process).
- Release bundle: `commands.bundle.json` with every command's metadata, code and SHA-256, published through the mesh as plugin bundles are; `sync` verifies each hash before replacing the read-only copy atomically.
- `migrate` is idempotent and records each imported source path and hash in the command's history.
