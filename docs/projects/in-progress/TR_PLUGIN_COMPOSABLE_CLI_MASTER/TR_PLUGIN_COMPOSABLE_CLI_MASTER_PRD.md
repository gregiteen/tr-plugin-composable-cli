# TR_PLUGIN_COMPOSABLE_CLI_MASTER — PRD

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-12-05
> **Based on audit**: [TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md](TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md) (Complete, `0da57168c5e3ca469d2d246c050c6e8aae679323` plus existing worktree edits)

## Outcome

An operator can discover, inspect, test, version and reuse the same scoped composed commands through Total Recall and CmdSmith Home. Released commands resolve in deployments using the same registered owner as the checkout. Existing production callers retain service continuity through migration.

## Requirements and acceptance

| ID | Requirement | Acceptance |
| --- | --- | --- |
| R1 | Keep commands, metadata, tests, history, reports and SSSS write state in the Composable CLI global store. Honor owner-specific configuration and node eligibility. | Isolated tests cover originless and relocated roots, foreign plugin runner variables and rejected repository-local/symlinked writes. Confirm deployed runners use the owner store. |
| R2 | Preserve resolution and both CLI contracts. Host built-ins win. Within the project, group and global scopes, local beats released, then legacy. Host manifest dispatch retains its contract. | Verify eligible scope, matching group, shadowed rows, node filters, help and output/error contracts. Test-path is a read. Test runs a bounded child and surfaces real receipts with the proper namespace's process status and streams. |
| R3 | Treat executable source, registry digest, history and catalog visibility as one lifecycle. Reuse validated SSSS mutations, and validate deployed dispatch after promotion or rollback. | Run create, update, remove, promote and rollback through the installed host, check registry digest and source after restart, and prove discoverability and dispatch. Verify an explicit compiler failure and a repair path without repository-local command state. |
| R4 | Enforce owner permissions and child effects through the CLI and authenticated developer API. | Use disposable project, group and global conflicts. Verify allowed and denied requests, node/risk exclusions, plugin ownership, parent/child effect bounds and catalog refresh through real entry points. |
| R5 | Native Home presents truthful scoped rows, source, registry/history and structured test results. Actions require an explicit click, and removal needs confirmation. All current manifest operations have a portable chunk. | Make sure each selected row targets the registration it presents. Inspect dark-theme Home at 360, 768 and 1280 px, including unavailable and empty states, no overflow on long fields, 44 px controls, keyboard focus, reduced motion, and authentic success/failure results. Validate the installed manifest and the entire chunk catalog. |
| R6 | Match checkout and deployed project by normalized Git origin, normalized package repository, brain project ID, then real path. Rekey previous local entries under the store lease. | Verify package-only and checkout parity against each deployment owner's actual package artifact and context, including durable source/test/history, former owner receipts and collision safety. |
| R7 | Distribute an independently hash-pinned command bundle to enrolled nodes and retain legacy fallback during migration. | Stage and validate every file, apply node targets, verify installed generation and precedence, inventory all legacy locations and reconcile cloud-only or conflicting commands. Confirm JSN services and other production bindings resolve the verified store entry before any cleanup. |
| R8 | Keep the README first workflow runnable with installed `status --json` and keep the archived screenshot reachable. | Verify the read-only first workflow, evidence link and trusted-test guidance. |
| R9 | Keep runtime push and npm publication behind explicit operator approval. Keep personal Analyze and Improve presets local pending separate operator-authorized execution. | Obtain approval before the held release actions. For each personal preset, require a real job ID, native planner subscription/model/effort receipt and terminal watch result. Exclude the personal commands from shared release and fleet bundles. |

D3: Preserve declared wrapper effects without inferring omitted effects. Reject invalid declarations before publication.

## Strategy Alignment Addendum (2026-12-24)

| ID | Requirement | Acceptance |
| --- | --- | --- |
| R10 | Read canonical SSSS `.md` frontmatter (`description`, `risk`) as fallback whenever `.mjs` source header comments omit them. | `commandList()` returns non-null `description` and `risk` for migrated commands whose metadata lives in `.md` frontmatter without regressing `.mjs`-tagged commands. |
| R11 | Expose `mesh-sync` as a first-class declared CLI operation with a matching portable UI chunk (`ui/chunks/mesh-sync.md`) to release, verify, distribute, and refresh semantic CLI indexes across online mesh nodes under the single Cloud server + thin CLI client topology. | `plugin.json` declares `mesh-sync`, `ui/chunks/mesh-sync.md` passes the chunk contract test, and `npm test` + `code-quality` gates pass. |
