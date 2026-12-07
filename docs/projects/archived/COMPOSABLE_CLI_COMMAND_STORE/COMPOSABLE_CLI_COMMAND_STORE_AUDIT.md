# COMPOSABLE_CLI_COMMAND_STORE — Audit

> **Audit Status**: Complete · **Date**: 2026-12-01 · **Author**: Claude Code (Opus 5.5) with Greg · **Audited commit**: 79ee8d1

## Findings

- **Inherited runner state hides project commands.** The host sets `TR_PLUGIN_ID=automations` and `TR_PLUGIN_STATE_DIR` to Automations' state directory for global tasks. The in-process command directory provider treats this valid global-brain path as its own store. On the Mini, the scheduled Jobs market brief failed before launch; the direct command's help reproduced the missing lookup when run with the same variables.
- **A-1 Commands are scattered across four locations.** `src/resolve.mjs:32-60` searches `<repo>/.agent/commands` (project), group directories, `~/.agent/commands` (global), and `<agentDir>/skills/total-recall/integrations`. The `cli_command` schema already carries `scope: project | group | global` (`src/ssss-documents.mjs:13-18`), so the folder split duplicates metadata.
- **A-2 Runtime state is written into repositories.** `writeCommandDocument` passes `vaultRoot: path.dirname(file)` (`src/ssss-documents.mjs:24,28`), so core's `executePluginDocument` (`total-recall/src/core/plugin-document-store.mjs:36-47`) creates `.events`, `.idempotency` and `.leases`, and SSSS `FileSystemVfs` creates `.ssss-intents` and `.ssss-locks` in each repo's `.agent/commands`. `registry.mjs:122` adds `.history`. This violates `invariants-07d20201` (`.agent/` holds only `skills/` and `secrets.enc`).
- **A-3 Registered commands never ship with code.** `cli_command` is `tenant_private`, which is excluded from template and sale exports. Only core built-ins and plugin-manifest commands travel with scaffolds and bricks.
- **A-4 Inventory (2026-12-01).** Mac mini: festech-modular 4, festech.live 4, gro-crm 11, portfolio-site 4 plus `reports/`, total-recall 1, `~/.agent/commands` 7 plus `reports/`. Cloud: `/root/.agent/commands` 10 (including `jsn-app-state` and `web-fetch`, absent on the Mac mini); deployed copies in `/opt/jsn`, `/opt/festech-live`, `/opt/portfolio-site*`, `/opt/portfolio-jobagents-current`. Production JSN services rely on `mail-poll`, `mail-send`, `refresh-leads`, `tailor`, `career-monitor`, `check-inbox`, `ingest-resumes`, `application-agents` and `search-watchdog`.
- **A-5 No release path for commands.** A command registered on one node exists only there; the same command has diverged between the Mac mini and the cloud node.
- **A-6 Native command compatibility at `b6e0129`.** The alias accepts the core built-in `doctor` and substitutes plugin help, list JSON, and input exits for the native contract. The new shadow check also warns for a single existing match.
- **A-7 Separate JSON contracts at `17f5a41`.** Native failures emit a plugin JSON error on stdout. The plugin's own list loses its default source paths. The host's plugin runner replaces both invoked spellings with the manifest's primary namespace in its child argv.
- **A-8 Entry-point dispatch at `aa5e88c`.** Against `e845891`, the plugin namespace loses its manifest help, bare status and unknown-operation usage exit. The native adapter also shares positional validation and mutation output with the plugin, which can change the two callers' original streams, exit codes, and command source when read back.
- **A-9 Inactive nested help at `e861066`.** The manifest diff also includes `cli.answers_help: true`. Total Recall 3.52.9 calls `manifestHelp()` before its activation check. That helper returns null for this setting, so the inactive runner rejects `create --help` before it starts the plugin. The CLI passes the same plugin record and verb arguments for the primary namespace and its alias. The fixture below changed each manifest field independently.
- **A-10 Core adopts providers and permits inactive help.** Core `0d0cdf43` allows an inactive plugin to answer its own help. An isolated fixture using core `2e7b97b0` confirmed that nested help exits 0 and preserves fixture state. Core `2e7b97b0` also loads `cli.command_directories` in the host process, where the plugin-runner child environment and the plugin's development dependencies may be absent. Its direct command dispatch supplies the core argument contract.
- **A-11 Bundled 0.4.0 assumes the agent directory is under HOME.** Core's `src/core/local-config.mjs` selects `AGENT_DIR`, then `_TR_TEST_AGENT_DIR`, then `HOME/.agent`. The plugin rejects the runner's global state path when the configured root differs from HOME, and legacy global lookups also use HOME. Core's runner can pass project-scoped state, so the store still needs to verify global containment independently.
- **A-12 The exported background wrapper bypasses the store.** `src/contract.mjs` writes to `<cwd>/.agent/reports`. It also launches the contract module itself, which exports helpers without invoking the wrapped handler.
- **A-13 Originless project registration regressed.** The old directory-scoped CLI registered commands without a Git origin or project ID. Store registration rejects these projects, including the fixtures in core's command, skill-config and plugin-import specs.
- **A-14 Scratch checks beyond the old paths exposed two compatibility issues.** The generated skill-config command loads its runtime from the project brain instead of the running Total Recall package. Core's `composeImportedPlugin` checks the old project command directory for duplicates and masks the store's duplicate diagnostic as a generic registration failure.

- **A-15 Deployment identity mismatch (tracker gap A-6).** A release without Git metadata can have a different brain project ID from its checkout. The current resolver ignores npm's `repository` field. It also has no way to move registrations indexed under an older brain ID or canonical path.

## Decision

`composable-cli-single-command-store` (Greg, 2026-12-01): one store owned by composable-cli in its plugin-state directory on the Mac mini; scope and target nodes are metadata; hash-pinned release to every enrolled node; repositories hold no `.agent/commands`.

## Entry-point comparison against `e845891`

Compared 118 invocation cases in the Total Recall 3.52.9 CLI using an archived baseline, the job branch, and separate temporary homes and plugin discovery directories. The table summarizes exit codes and stdout and stderr by invocation. It omits per-run values such as paths, UUIDs, timestamps, hashes and test timings except where they explain a change.

| Invocation | `total-recall composable-cli` at `e845891` → job branch | `total-recall command` at `e845891` → job branch |
| --- | --- | --- |
| Bare invocation | 0, status text on stdout in both. Paths move to the store and the three lifecycle verbs are listed. | 0, identical native help on stdout. |
| Bare `--json` | 2, unknown-option diagnostic on stderr in both. | 0, identical native help on stdout. |
| Namespace `--help`, `-h`, `help` | 0, manifest help on stdout. The current inventory adds migrate, release and sync. | 0, identical native help for flags. Literal `help` exits 1 with missing-name usage on stderr in both. |
| Existing verb `--help` | 0, identical manifest help for all 13 existing verbs when the plugin is active. | Create, read, update, remove and list still exit 2 with invalid-name usage when the flag is in the name position. The eight added native operations exit 0 with manifest help. |
| Unknown subcommand | 2, identical plugin diagnostic on stderr and empty stdout, with or without JSON. | 1 and identical stderr. Both show native help on stdout without JSON. With JSON the baseline also printed help on stdout. The job branch follows PRD requirement 8 and leaves stdout empty. |
| `status --json` | 0, same JSON keys plus `store`, relocated scope paths and three added verbs. No operation-level error for a normal local store. | No baseline status operation. Now the same status success as the plugin. |
| `library --json` | 0, same catalog schema including the new manifest operations. A missing plugin exits 1 with the same JSON error on stdout. | No baseline library operation. Now 0, catalog JSON on stdout. A missing plugin exits 1 with stderr. |
| `create --json` | 0, same text on stdout with the new path. A duplicate or invalid name exits 1, and a built-in exits 2. Errors keep the plugin JSON envelope on stdout. | 0, same native success text with the new path, including the no-description tip. A duplicate or missing code exits 1. A built-in or invalid name exits 2. Diagnostics remain on stderr. |
| `read --json` | 0, original source on stdout. A missing command exits 1 with the same JSON error on stdout using the store path. | 0, original source on stdout. A missing command exits 1 with stderr and empty stdout. The path points to the store. |
| `update --json` | 0, same text on stdout. A missing command or invalid name exits 1 with a JSON error on stdout. | 0, same native success text with the new path. A missing command or missing code exits 1. An invalid name exits 2. Diagnostics remain on stderr. Native body and complete-module sources round-trip as before. |
| `remove --json` | 0, same text on stdout. A missing command or invalid name exits 1 with JSON on stdout. | 0, same native success text. A missing command exits 1 and an invalid name exits 2, with stderr. |
| `list --json` | 0, same path-bearing items on stdout and original all-scope behavior. Extra positional arguments remain ignored. | 0, same effective rows with `shadows`, nullable risk, and native global flag support. Invalid names exit 2 on stderr. In a checkout with no project brain, the store correctly labels a global command global, where the baseline's directory fallback labeled it project. |
| `show --json` | 0, same `registry` and `code` shape with store ownership metadata where applicable. A missing command exits 1 with JSON on stdout. | No baseline show operation. Now 0, the same shape on stdout. A missing command exits 1 with stderr. |
| `history --json` | 0, same `name` and `versions` structure. An unknown or invalid name returns empty history without reading an invalid path. | No baseline history operation. Now 0, history JSON on stdout. An invalid name exits 1 with stderr. |
| `rollback --json` | 0, same text on stdout. An absent version exits 1 with JSON on stdout. | No baseline rollback operation. Now 0, rollback text on stdout. An absent version exits 1 with stderr. |
| `test --json` | 0 for a passing suite and 1 for a failing suite, with the existing result object on stdout. A missing test exits 1 with JSON on stdout. | No baseline test operation. Now a pass is 0 with the result object on stdout. A suite failure or missing test is 1 with diagnostics on stderr. |
| `test-path --json` | 0, same JSON with the relocated test path. A missing test exits 1 with JSON on stdout. | No baseline test-path operation. Now 0, discovery JSON on stdout. A missing test exits 1 with stderr. |
| `promote --json` | 0, same promotion JSON on stdout. An absent destination exits 2 with the same JSON error on stdout. | No baseline promote operation. Now 0, promotion JSON on stdout. An absent destination exits 2 with stderr. |
| `migrate --json` | Baseline unknown exit 2. Now 0 for a clean preview and 1 for an invalid legacy entry, with migration JSON on stdout. | No baseline operation. Now 0 with migration JSON on stdout. An invalid legacy entry exits 1 with stderr. |
| `release --json` | Baseline unknown exit 2. Now 0, local bundle path and digest JSON on stdout. An unsafe destination exits 1 with JSON on stdout. | No baseline operation. Now 0 with bundle JSON on stdout. An unsafe destination exits 1 with stderr. |
| `sync --json` | Baseline unknown exit 2. Now 0, verified install JSON on stdout. A missing bundle exits 1 with JSON on stdout. | No baseline operation. Now 0 with install JSON on stdout. A missing bundle exits 1 with stderr. |
| Inactive plugin `create --help` | Baseline 0 with manifest help. Released host 3.52.9 exits 1 before the handler runs. The host fix in `0d0cdf43` restores exit 0 and manifest help. | Hosts with `0d0cdf43` let the plugin render the same response as when active. |

The store deliberately stops the old automatic compiler from writing repository state before core can project store commands. Mutations therefore omit the old compiler and watcher diagnostics. Native dispatch of the plugin operations is additive. The second-match warning follows the project requirement for store resolution. The legacy native fallback could warn after finding one copy at the other scope.

### Manifest field isolation

Each trial used the same handler and subcommand declarations in a separate temporary brain. The first three invocations used an inactive plugin. The last checked native store routing after clearing the fixture's inactive flag.

| Manifest trial | `composable-cli create --help` | `command --help` | `command create --help` | `command status --json` |
| --- | --- | --- | --- | --- |
| `e861066`, alias and `answers_help: true` | 1, inactive diagnostic | 0, native help | 1, inactive diagnostic | 0, store status |
| Omit alias only | 1, inactive diagnostic | 0, native help | 2, native invalid-name diagnostic | 1, missing-name usage |
| Omit `answers_help` only | 0, manifest help | 0, plugin manifest help | 0, plugin manifest help | 0, store status |
| Omit both | 0, manifest help | 0, native help | 2, native invalid-name diagnostic | 1, missing-name usage |

The native builtin reached by omitting the alias still manages legacy folders and lacks the new store operations. These trials describe the released 3.52.9 host. Core `0d0cdf43` treats self-rendered help as passive so the same manifest can preserve the store route and both help contracts.
- **A-7 Blue/green releases cannot clean their legacy folder.** `cleanupSource` (`src/migrate.mjs`) refused any folder whose real path differs from its listed path. A release whose `.agent` links to one shared project brain (portfolio-site cloud: `/opt/portfolio-site-<date>/.agent` → `/opt/portfolio-site/.agent`) kept `.agent/commands/jsn.mjs` after a verified import, violating `invariants-07d20201`.

## Analyze and Improve presets

At the v2 baseline, the registered presets stopped before requesting a job because the routing owner lacked exact planner controls. Project Manager also rejected active selectors for unregistered checkouts.

On 2026-12-05, both v3 previews returned the exact subscription planner settings from installed Metaharness 0.5.50. A review of 3,442 local job logs found no receipt for either preset's live planning run. The title match in the usage queue was the parent of this setup assignment. This managed worker has no job submission authority. The owner CLI checks that boundary before background admission.
