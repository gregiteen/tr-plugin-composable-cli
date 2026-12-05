# COMPOSABLE_CLI_COMMAND_STORE — Development Plan

1. Store root, project identity and metadata fields; SSSS vault inside the store. Tests: no file is created under any repository `.agent/`.
   - Match core's global agent directory settings and exercise temporary roots, a relocated HOME and repository `.agent` rejection. Run core's command, skill-config and plugin-import specs with the plugin bundled into a scratch scaffold.
   - Test registration and lookup for a project with neither an origin nor a project ID, including path aliases and origin precedence. Run the exported background wrapper from a fixture repository and verify owner-bucket output and an untouched `.agent`.
2. Metadata resolution with legacy fallback. Tests: project match by remote from a differently named checkout, group, and global. Exercise native help, list JSON, error exits, built-in refusal and the two-match shadow trigger through the installed-host CLI with fixture state. Run both CLI spellings to verify their default list shapes and verify native stderr for validation, dispatch and operation failures with JSON requested.
   - Compare both CLI spellings against `e845891` for namespace and verb help, bare and unknown commands, and each verb's JSON success, errors and exit codes. Record deliberate store differences and test any compatibility fixes.
   - Exercise a generated skill-config command through core dispatch without a project-local copy of the runtime.
3. `migrate`. Tests: import from all legacy locations, collision report, legacy folder kept until every command resolves.
   - Add `command rekey` for existing project-store entries. Verify checkout and deployment identity parity, movement of command artifacts and history, deduplication, repeatability and repository `.agent` write isolation.
4. `release` and `sync` with hash verification and `nodes` targeting.
5. Wire core dispatch and instruction/catalog projections to the plugin's store resolver with a compilation path that avoids repository `.agent` writes. Verify legacy fallback and store dispatch on the Mac mini, then bump the version, follow the push protocol, and install on every node.
   - Use a source checkout selected by `TR_PACKAGE_ROOT` to exercise the inactive-help and directory-provider integrations. Verify a direct store-only call from an isolated plugin directory and confirm that the allowlist excludes unregistered, other-node, and incompatible commands.
6. Run `migrate` on the Mac mini, collect cloud-only commands into the home store, `release`, then `sync` and `migrate` on cloud and MacBook Pro; verify every JSN service command resolves on the cloud node before removing legacy folders. Update generated CLAUDE.md/AGENTS.md references.
7. Verify a store-only command through core dispatch with another plugin's state variables. Preserve the owning runner's custom state path and verify the real Jobs binding from the Mac mini after release.

## Analyze and Improve presets

Update both personal registrations after the owner contracts pass focused tests. Exercise help, list, read, preview, path and project validation, and saved regression tests through the installed runner from another repository.
