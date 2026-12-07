# COMPOSABLE_CLI_COMMAND_STORE — PRD

## Goal
Every registered command lives in one composable-cli-owned store, is authored and tested on the Mac mini, and is released to every enrolled node, where it resolves the same way it does today.

## Requirements
1. The store is `<global brain>/plugin-state/composable-cli/commands/` (`TR_PLUGIN_STATE_DIR` for the global composable-cli install). Commands, history snapshots, reports and all SSSS runtime state stay inside it. A named caller from another plugin cannot implicitly select that plugin's state directory as the command store.
2. `scope: project` commands use the normalized Git origin, then the similarly normalized `package.json` repository string or URL, then the Total Recall project ID, then `path:` followed by the canonical project root. A deployment with the package repository can match its checkout even when their brain IDs differ. `scope: group` records the group. A `nodes` field limits a command to named nodes; absent means every node.
3. Resolution order is unchanged for callers: built-in, project, group, global, plugin manifest. Project and group matching read metadata.
4. `total-recall command release` publishes the store as a hash-pinned bundle; `total-recall command sync` on a node installs the bundle read-only and verifies every hash. Registering on a non-home node works locally and is flagged as unreleased.
5. `total-recall command migrate` imports every legacy location on the node it runs on (project `.agent/commands`, group dirs, `~/.agent/commands`, `integrations/`), keeps the newest version when names collide and reports the conflict, and removes a legacy folder only after the store resolves every command it held.
6. Until a node is migrated, resolution falls back to legacy folders so production services never lose a command. Zero downtime.
7. Restore the native `command` help, list JSON items and exit codes at the alias. Refuse the host's built-in names with the original usage message and exit code. Warn on the second existing shadow match and preserve the risk gate.
8. Native `command` failures with `--json` retain their exit codes and send diagnostics to stderr with empty stdout. Native `command list --json` lists each effective command and its shadowed scopes. Plugin `composable-cli list --json` includes the source path for each match by default.
9. Preserve each CLI spelling's existing help, default action, argument handling, output and exit codes from `e845891`. Keep intentional store additions, including relocated paths, metadata and lifecycle operations. Compare the two baselines against both current CLI spellings using a temporary Total Recall host and project.
10. Declare the store directory provider for core dispatch and discovery. Return scoped absolute directories with a per-command allowlist, without writing state during discovery. Verify a store-only invocation and nested help for an inactive plugin against core with both changes.
11. Use the host's global agent directory for the store, group definitions and legacy global commands and integrations. Reject repository `.agent` writes even when an environment override or symlink points there.
12. The exported background execution wrapper captures the command's output in its owner bucket's `reports/` directory. The foreground and background output contracts are preserved.
13. Generated skill-config commands run with the host's skill-config implementation and the selected project's skill schema.
14. `command rekey` moves local registrations from the current project's previous identities to its canonical identity under the store lease. It preserves applicable tests and history, records each move once, deduplicates compatible destinations, and reports conflicts without overwriting the affected commands.

## Analyze and Improve presets

The two personal global presets must preview genuine native planner settings, resolve local projects through Project Manager, and return the durable parent and watch instructions on an explicit run.
