# COMPOSABLE_CLI_COMMAND_STORE — Audit

> **Audit Status**: Complete · **Date**: 2026-12-01 · **Author**: Claude Code (Opus 5.5) with Greg · **Audited commit**: 79ee8d1

## Findings

- **A-1 Commands are scattered across four locations.** `src/resolve.mjs:32-60` searches `<repo>/.agent/commands` (project), group directories, `~/.agent/commands` (global), and `<agentDir>/skills/total-recall/integrations`. The `cli_command` schema already carries `scope: project | group | global` (`src/ssss-documents.mjs:13-18`), so the folder split duplicates metadata.
- **A-2 Runtime state is written into repositories.** `writeCommandDocument` passes `vaultRoot: path.dirname(file)` (`src/ssss-documents.mjs:24,28`), so core's `executePluginDocument` (`total-recall/src/core/plugin-document-store.mjs:36-47`) creates `.events`, `.idempotency` and `.leases`, and SSSS `FileSystemVfs` creates `.ssss-intents` and `.ssss-locks` in each repo's `.agent/commands`. `registry.mjs:122` adds `.history`. This violates `invariants-07d20201` (`.agent/` holds only `skills/` and `secrets.enc`).
- **A-3 Registered commands never ship with code.** `cli_command` is `tenant_private`, which is excluded from template and sale exports. Only core built-ins and plugin-manifest commands travel with scaffolds and bricks.
- **A-4 Inventory (2026-12-01).** Mac mini: festech-modular 4, festech.live 4, gro-crm 11, portfolio-site 4 plus `reports/`, total-recall 1, `~/.agent/commands` 7 plus `reports/`. Cloud: `/root/.agent/commands` 10 (including `jsn-app-state` and `web-fetch`, absent on the Mac mini); deployed copies in `/opt/jsn`, `/opt/festech-live`, `/opt/portfolio-site*`, `/opt/portfolio-jobagents-current`. Production JSN services rely on `mail-poll`, `mail-send`, `refresh-leads`, `tailor`, `career-monitor`, `check-inbox`, `ingest-resumes`, `application-agents` and `search-watchdog`.
- **A-5 No release path for commands.** A command registered on one node exists only there; the same command has diverged between the Mac mini and the cloud node.
- **A-6 Native command compatibility at `b6e0129`.** The alias accepts the core built-in `doctor` and substitutes plugin help, list JSON, and input exits for the native contract. The new shadow check also warns for a single existing match.
- **A-7 Separate JSON contracts at `17f5a41`.** Native failures emit a plugin JSON error on stdout. The plugin's own list loses its default source paths. The host's plugin runner replaces both invoked spellings with the manifest's primary namespace in its child argv.

## Decision

`composable-cli-single-command-store` (Greg, 2026-12-01): one store owned by composable-cli in its plugin-state directory on the Mac mini; scope and target nodes are metadata; hash-pinned release to every enrolled node; repositories hold no `.agent/commands`.
