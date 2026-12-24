# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Architecture

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-12-05
> **Based on audit**: [TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md](TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md) (Complete, `0da57168c5e3ca469d2d246c050c6e8aae679323` plus existing worktree edits)

## Ownership and request flow

```text
Total Recall / authenticated developer API / CmdSmith Home
  → host dispatch, activation and session/effect policy
  → plugin management (composable-cli or native command alias)
      → scope and node filtering → store, then eligible legacy fallback
      → SSSS command records + source, history and tests
  → host direct command dispatch
      → cli.command_directories → eligible registered argv-compatible verbs
  → v2 composition
      → scoped resolver → native metadata and risk/child-effect contract
```

- `plugin.json` declares management namespaces, directory provider, Home, tokens and Auth dependency. Native list is an effective inventory with shadow scopes. Plugin list carries per-match source paths and is Home's input. Installed operation discovery and scoped command library are distinct fields. Build both without executing commands.
- `src/store-paths.mjs` and `src/project-identity.mjs` own path and identity resolution. Store buckets are `global/`, `group-<id>/`, and `project-<first 16 hex characters of SHA-256(identity)>/`. Metadata determines eligibility. Use the owner from command metadata when addressing a Home row. Define how shadowed and read-only rows are shown or safely addressed before enabling actions.
- `cli.mjs`, `src/registry.mjs` and `src/ssss-documents.mjs` own store writes, lease, digest, versions and history. Promotion validates the destination manifest and source digest with host code. Test-path locates the scope's adjacent test, and test captures the real child result. Background reports land in private owner directories.
- `src/compile.mjs` exposes a projection adapter. The current handler calls it only with an injected compiler. Total Recall core consumes store directories for dispatch and projections. Connect and verify a real post-mutation refresh at the owner boundary. Preserve repairable registry state if refresh fails and keep transient command state outside project `.agent` paths.
- `src/migrate.mjs` imports source and history from legacy locations, reports conflicts and checks local-store digest parity before optional cleanup. `src/rekey.mjs` moves former local registrations with idempotent receipts and conflict preservation. Git and package metadata share normalization. Rekey before building the versioned bundle, and retain the previous released generation until its replacement passes verification.
- `src/release.mjs` produces a local bundle, verifies per-file and bundle hashes before filtering by node and installs an atomic read-only generation. Fleet transport, registry pinning and production service probes live under their respective owners. Release commands exclude personal presets by reviewed inventory before publication. No fixture result can certify a remote generation or service binding.
- `ui/home.js` calls real host operations through the bridge. Root `DESIGN.md` defines CmdSmith tokens and recipes. Scriptless `ui/chunks/*.md` declare one operation each and refer only to fields the operation emits. Preserve the JSON error route for failed tests. Preserve mutation scope and refresh the selected record after changes.

## Named dependencies

| Owner | Deliverable or evidence | Master tasks |
| --- | --- | --- |
| `total-recall` | Restore the isolated unknown-command diagnostic in the 3.52.22 host path. Update and run the command, skill-config and plugin-import fixtures with isolated global state. Prove installed provider dispatch, native catalog refresh, developer API effect policy and native Home bridge. | M-01, M-02, M-03, M-05, M-08 |
| `tr-plugin-auth` | Supply session verification and evidence for allowed and denied developer API and Home calls. Coordinate with core if the isolated host initialization path reaches Auth configuration. | M-01, M-05, M-08 |
| `portfolio-site` and the Jobs/JSN deployment owner | Verify packaged `repository` and effective command resolution from the deployed portfolio and Jobs directories, including `/opt/jsn`. Supply the complete JSN service binding inventory and results. | M-07, M-11 |
| `festech.live` | Verify packaged `repository` and command resolution in deployed Festech releases. | M-07, M-11 |
| `gro-crm` and `festech-modular` | Confirm repository identity, retained commands and any legacy-only bindings in the previously inventoried projects. | M-07, M-11 |
| `tr-plugin-automations` | Verify real Jobs schedule dispatch from the runner environment with foreign plugin state variables against the new store. | M-11 |
| Mesh in `total-recall` | Resolve enrolled nodes and provide distribution, installed bundle/hash and per-node acceptance receipts. Historical targets were Mac mini, cloud and MacBook Pro. | M-10, M-11 |
| `tr-plugin-project-manager` | Provide registered checkout and active project resolution for the installed personal presets. | M-12 |
| `tr-plugin-meta-harness` | Provide native exact subscription planner settings plus authorized admission and terminal job evidence for both presets. | M-12 |
| Operator | Approve the held runtime Git push/npm publication and authorize both personal live executions through their entry points. | M-09, M-12 |

D3: Match Core commands[] (read, write, destructive) in the generated @risk header. Background reports preclude read. Do not change custom risk classes.

## Current Topology & Mesh Sync Architecture (2026-12-24)

- **Single Cloud server + thin CLI clients:** Cloud (`100.64.0.1:3900`) runs the sole Total Recall server and daemon; Mac mini (`100.64.0.2`) and MacBook Pro (`100.64.0.6`) operate as thin CLI clients. Project Manager is the primary coordination and documentation authority across all harnesses.
- **Mesh distribution (`src/mesh-sync.mjs`):** `total-recall composable-cli mesh-sync` builds a SHA-256 verified bundle via `releaseCommands()`, transfers it to configured online peers via `total-recall mesh file put`, installs it atomically into each peer's `released -> .release-<uuid>` generation via `total-recall composable-cli sync --sha256`, and refreshes both peer and local semantic CLI indexes (`total-recall cli index --refresh --json`).
- **Node-local precedence:** Within each scope, local store entries beat `released/` entries. Node-specific plugin wrappers (such as Cloud `/root/.agent/...` vs. Mac mini `/Users/...`) remain in the node's local store so cross-OS absolute paths from a synced bundle cannot shadow working local wrappers.
- **Canonical SSSS metadata fallback:** `commandList()` in `src/command.mjs` reads `// @description` and `// @risk` tags from `.mjs` first and falls back to the sibling SSSS `.md` document frontmatter via `parseDocument()` so migrated commands always surface complete metadata in catalogs and semantic search.
