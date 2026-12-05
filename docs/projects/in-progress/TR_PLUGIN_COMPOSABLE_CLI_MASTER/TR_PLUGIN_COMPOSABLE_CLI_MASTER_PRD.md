# TR_PLUGIN_COMPOSABLE_CLI_MASTER — PRD

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Date**: 2026-12-05
> **Based on audit**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md` (Complete, `0da5716`)

## 1. Objective

One project owns every remaining requirement for `tr-plugin-composable-cli`. It supersedes `COMPOSABLE_CLI_CARD`, `COMPOSABLE_CLI_COMMAND_STORE` and `COMPOSABLE_CLI_QUICKSTART`. The plugin ships one command store, a native Home, portable SSSS chunks, a verified test and promote path, and a quick start. The remaining work is acceptance on real hosts, work in the core repository, a gated release and fleet rollout.

## 2. Requirements carried forward

These requirements are already implemented in code and stay in force. The archived source PRDs hold their full text.

- **Store (COMMAND_STORE R1 to R14).** One store under the global brain's `plugin-state/composable-cli/commands/`. Project identity order: git origin, `package.json` `repository`, brain `project_id`, real path. Resolution order unchanged: built-in, project, group, global, plugin manifest. Hash-pinned `release` and `sync`. `migrate` and `rekey`. No writes to repository `.agent/`.
- **Native compatibility (R7 to R9).** Preserve the `command` and `composable-cli` help, list JSON, error streams and exit codes from `e845891`.
- **Test and promote (CARD CC-R1, CC-R10).** `test` returns the actual child outcome as one JSON document with a meaningful exit. `promote` registers a declared handler only after digest, risk and manifest validation.
- **Home and chunks (CC-R3 to CC-R9).** Native panel reads real CLI output only, mutates only on explicit click, ships one hand-written chunk per operation and one `DESIGN.md`. Test modules stay out of command discovery.
- **Quick start.** A new operator can read what the plugin does and run `total-recall composable-cli status --json`.

## 3. Open requirements

| ID | Requirement | Master task |
| --- | --- | --- |
| MR-1 | Core specs for command, skill-config and plugin-import isolate the global agent directory and assert store paths. | M-01 |
| MR-2 | Plugin import reports the composable-cli duplicate diagnostic for an existing store registration. | M-02 |
| MR-3 | Project, group and global precedence, owner permissions, child effects and compiled inventories are accepted through the installed CLI and the authenticated developer API. | M-03 |
| MR-4 | The native Home is validated on the Mac mini: owner suite, installed-host manifest validation, live mount against real commands, and visual inspection at 360, 768 and 1280 px. | M-04 |
| MR-5 | Gates pass on the sanctioned node with the pinned core. The release is installed on every enrolled node. This needs explicit operator authorization. | M-05 |
| MR-6 | Every node migrates its legacy folders. Deployed releases resolve their project commands through the store after `rekey`. Cloud Jobs service commands resolve. Legacy folders are removed only after the store resolves every command they held. | M-06 |
| MR-7 | No push, publish or release happens without operator authorization recorded in the tracker. | M-07 |
| MR-8 | Each personal Analyze and Improve preset runs once through an operator-authorized live job. The tracker records job ID, native planner model and effort, and terminal watch result. | M-08 |

## 4. Constraints

- Documentation-only consolidation: no source change in this pass.
- Every hold and approval gate from the source projects stays in force. M-05, M-07 and M-08 are blocked until their stated condition is met.
- Local registration of the two personal presets stays out of release and fleet bundles.
- Work in the core repository is a dependency, not owner work for this plugin.
- Zero downtime: legacy fallback stays until a node is migrated and verified.

## 5. Acceptance

The project completes when M-01 to M-08 are done or each is recorded obsolete with a reason, the tracker Verification Log has real command output for each, and the project folder moves to `docs/projects/archived/`.
