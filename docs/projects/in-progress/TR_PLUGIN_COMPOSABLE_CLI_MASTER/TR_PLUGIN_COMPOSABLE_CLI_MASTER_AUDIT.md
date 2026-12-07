# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Audit

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity (Metaharness worker)
> **Date**: 2026-12-07
> **Audit Status**: Complete
> **Audited commit**: 0da57168c5e3ca469d2d246c050c6e8aae679323

---

## Process note

None. A prior interrupted attempt (`resume-c47ef542-cf49-4ee0-9913-cd35afa89ef3.events.jsonl`) performed only read-only inspections and exited with no file edits. `total-recall git status` confirmed a clean working tree on branch `meta-harness/route-mxd41zz9-7c247765-1-agy` before this audit began.

## 1. Scope and method

- **Request being audited for**: Master project specification for `tr-plugin-composable-cli` covering: (1) per-plugin (`tr-plugin-*`) and per-repo scoped curation contexts, (2) the 6-part autonomous CLI curation lifecycle, (3) auditable change records, versioned changelogs with git-like diffs, and before/after benchmark metrics shared across the mesh, (4) `tr-plugin-automations` scheduled task configuration, and (5) CmdSmith Home UI (`ui/home.js`) data shapes for parallel backend and UI delivery.
- **Repositories / paths in scope**: `tr-plugin-composable-cli` (`cli.mjs`, `plugin.json`, `package.json`, `DESIGN.md`, `ui/home.js`, `ui/DESIGN.md`, `ui/chunks/`, `skills/composable-cli/SKILL.md`, `schemas/cli_command.schema.json`, `src/*.mjs`, `test/*.test.mjs`, `vault/`), plus read-only live contract verification of reused Total Recall plugins (`composable-cli`, `meta-harness`, `automations`, `decision`, `project-manager`, `skill-manager`, `openwiki`, `operator-alerts`, `code-quality`, `git`, `auth`, `ssss`, and Lesson Review `command_gaps` in `node_modules/total-recall-brain/src/core/post-mortem.mjs`).
- **Out of scope (and why)**: Direct source modifications to `tr-plugin-composable-cli` or any other repository (this phase audits and specifies only); remote publishing or git commits (managed by the harness).
- **How this audit was done**:
  - Read whole: `package.json`, `plugin.json`, `cli.mjs`, `DESIGN.md`, `ui/DESIGN.md`, `ui/home.js`, `skills/composable-cli/SKILL.md`, `schemas/cli_command.schema.json`, `CLAUDE.md`, and all 17 modules under `src/` (`command.mjs`, `compile.mjs`, `compose.mjs`, `contract.mjs`, `host-package.mjs`, `library.mjs`, `migrate.mjs`, `native-command.mjs`, `project-identity.mjs`, `registry.mjs`, `rekey.mjs`, `release.mjs`, `resolve.mjs`, `risk.mjs`, `ssss-documents.mjs`, `store-paths.mjs`, `store.mjs`).
  - Read targeted: `node_modules/total-recall-brain/src/core/post-mortem.mjs` (lines 60–115 and 245–380).
  - Commands run: `total-recall git status`, `total-recall git rev-parse HEAD`, `total-recall git log -n 5 --oneline`, `npm test`, `node --test test/native-command-compatibility.test.mjs test/resolve-store.test.mjs` (unsandboxed), `npm run validate`, `total-recall composable-cli status --json`, `total-recall composable-cli library --json`, `total-recall lessons --help`, `total-recall meta-harness orchestrate --help`, `total-recall automations schedule --help`, `total-recall decision run --help`, `total-recall project-manager status --help`, `total-recall skill-manager lesson-apply --help`, `total-recall openwiki status --help`, `total-recall alerts send --help`, and `total-recall mesh nodes --json`.

## 2. Inventory

| Area | Path | Size | Authored / generated | Tracked in git |
|---|---|---|---|---|
| CLI entry point | `cli.mjs` | 25,707 B (548 lines) | Authored | Yes |
| Plugin manifest | `plugin.json` | 7,577 B (262 lines) | Authored | Yes |
| Package manifest | `package.json` | 917 B (38 lines) | Authored | Yes |
| Core modules | `src/*.mjs` (17 files) | ~82 KB total | Authored | Yes |
| JSON Schema | `schemas/cli_command.schema.json` | 3,703 B (125 lines) | Authored | Yes |
| CmdSmith Home UI | `ui/home.js` | 26,691 B (533 lines) | Authored | Yes |
| UI chunks | `ui/chunks/*.md` (17 files) | 17 operation sheets | Authored | Yes |
| Design tokens | `DESIGN.md` | 4,877 B (146 lines) | Authored | Yes |
| Legacy UI design | `ui/DESIGN.md` | 1,338 B (33 lines) | Authored (stale) | Yes |
| Plugin skill | `skills/composable-cli/SKILL.md` | 3,815 B (79 lines) | Authored | Yes |
| SSSS vault | `vault/{assistants,rules,tasks,workflows}` | SSSS structural docs | Authored | Yes |
| Test suite | `test/*.test.mjs` + fixture (12 files) | ~86 KB total | Authored | Yes |
| Active projects | `docs/projects/in-progress/{COMPOSABLE_CLI_CARD,COMPOSABLE_CLI_COMMAND_STORE,COMPOSABLE_CLI_QUICKSTART}` | 3 existing folders | Authored | Yes |
| Generated wiki | `openwiki/` | Generated docs | Generated (stale) | Yes |
| Lockfile | `package-lock.json` | 207,712 B | Generated | Yes |

- **Entry points**: `cli.mjs#run` (declared in `plugin.json:33`), `src/store.mjs#storeCommandDirectories` (declared in `plugin.json:32`), `ui/home.js` (`<tr-composable-cli-home>`, declared in `plugin.json:172-177`), `src/compose.mjs#tr` (library import).
- **Largest files**: `package-lock.json` (207,712 B), `ui/home.js` (26,691 B), `cli.mjs` (25,707 B), `src/command.mjs` (13,885 B), `test/store.test.mjs` (13,145 B), `src/migrate.mjs` (12,647 B).
- **Tracked but should not be**: None observed (no `.env`, secrets, binaries, or PII found in tracked paths). `ui/DESIGN.md` is stale legacy documentation ("Pipe Dream") superseded by root `DESIGN.md` ("CmdSmith").

## 3. Runtime surface

### Routes / commands

| Route or command | Method | Who can call it | File:line | Notes |
|---|---|---|---|---|
| `composable-cli status` | CLI (`read`) | Authenticated CLI / UI host | `cli.mjs:103-119` | Prints hardcoded `v0.2.0` in prose (`cli.mjs:115`) while manifest is `0.4.4`. |
| `composable-cli library [--plugin <id>]` | CLI (`read`, `json`) | Authenticated CLI / UI host | `cli.mjs:120-135` | Combines installed plugin catalog and scoped composed commands without execution. |
| `composable-cli create <name> <code>` | CLI (`write`) | Authenticated CLI / agent | `cli.mjs:136-191` | Supports `--description`, `--risk`, `--global`, `--group`, `--node`, `--from-plugin`, `--config-for-skill`. Acquires store lease and triggers host recompile (`cli.mjs:520-523`). |
| `composable-cli read <name>` | CLI (`read`) | Authenticated CLI / agent | `cli.mjs:193-196` | Prints `.mjs` source. |
| `composable-cli update <name> <code>` | CLI (`write`) | Authenticated CLI / agent | `cli.mjs:198-246` | Snapshots `.history/<name>/v<N>.mjs`, bumps version, rewrites SSSS doc, triggers recompile. No structured changelog entry or diff persisted. |
| `composable-cli remove <name>` | CLI (`destructive`) | Authenticated CLI / UI (2-click confirm) | `cli.mjs:248-255` | Deletes `.md` via SSSS operation and unlinks `.mjs`; does not record a tombstone/changelog event. |
| `composable-cli list [--json]` | CLI (`read`) | Authenticated CLI / UI host | `cli.mjs:257-279` | Lists commands across project, group, global scopes (store + legacy fallback). |
| `composable-cli show <name> [--json]` | CLI (`read`) | Authenticated CLI / UI host | `cli.mjs:281-305` | Returns `{ registry, code }`. |
| `composable-cli history <name> [--json]` | CLI (`read`) | Authenticated CLI / UI host | `cli.mjs:307-324` | Returns `{ name, versions: number[] }` only; no diff, author, reason, or timestamp per version. |
| `composable-cli rollback <name> <version>` | CLI (`write`) | Authenticated CLI / UI host | `cli.mjs:326-337` | Snapshots current, restores `v<N>.mjs`, bumps version. |
| `composable-cli test-path <name>` | CLI (`read`) | Authenticated CLI / agent | `cli.mjs:339-342` | Locates `<name>.test.mjs` without execution. |
| `composable-cli test <name> [--json]` | CLI (`write`) | Authenticated CLI / UI host | `cli.mjs:344-363` | Runs `node --test <file>` (120s timeout); does **not** update `last_test` or `last_test_ok` on the `cli_command` SSSS document despite schema fields existing (`schemas/cli_command.schema.json:93-101`). |
| `composable-cli promote <name> --to-plugin <dir>` | CLI (`write`) | Authenticated CLI / agent | `cli.mjs:365-430` | Copies verified inline `read`/`write` command + optional test into plugin `commands/` and updates `plugin.json` under `.command-promotion.lock`. No changelog record or automatic mesh sync. |
| `composable-cli migrate [--dry-run] [--remove-legacy]` | CLI (`write`) | Authenticated CLI / agent | `cli.mjs:431-435` | Imports legacy `.agent/commands` and integration scripts into shared command store. |
| `composable-cli rekey [--from <id>]` | CLI (`write`) | Authenticated CLI / agent | `cli.mjs:436-445` | Moves project registrations from prior identity (brain ID / path) to canonical Git identity. |
| `composable-cli release [--json]` | CLI (`read`) | Authenticated CLI / agent | `cli.mjs:446` | Writes local `releases/commands.bundle.json` (`published: false`); does not push to mesh nodes. |
| `composable-cli sync <bundle> [--node <id>] [--sha256 <digest>]` | CLI (`write`) | Authenticated CLI / agent | `cli.mjs:447-457` | Verifies bundle hashes and atomically swaps `released` symlink to read-only `.release-<uuid>` generation. Manual invocation only; no automatic mesh fan-out or reload. |
| Alias `total-recall command ...` | CLI alias | Authenticated CLI / agent | `plugin.json:30`, `src/native-command.mjs:17-47` | Preserves native `command` output/exit conventions via parent process inspection (`ps` on macOS, `/proc` on Linux). |
| `<tr-composable-cli-home>` | Web Component | Total Recall dashboard host | `ui/home.js:77-533` | Calls `status`, `list`, `show`, `history`, `test`, `rollback`, `remove` via `this.host.run()`. |

### Scheduled jobs and background processes

- **Scheduled tasks declared in `plugin.json`**: **None.** `plugin.json` contains no `tasks` array for `tr-plugin-automations` (`plugin.json:1-262`).
- **Background execution**: Individual composed commands with `background_allowed: true` may spawn detached Node processes via `wrapCommandExecution` (`src/contract.mjs:49-79`) or plugin wrapper (`src/command.mjs:137-158`), writing logs to `<bucket>/reports/<name>-<uuid>.log`.

### Environment variables

| Variable | Read at | Purpose | Source of value |
|---|---|---|---|
| `AGENT_DIR` | `src/store-paths.mjs:11` | Override global `.agent` directory | Total Recall host / user env |
| `_TR_TEST_AGENT_DIR` | `src/store-paths.mjs:11` | Test runner isolation override | Test harness |
| `TR_PLUGIN_ID` | `src/store-paths.mjs:71`, `src/native-command.mjs:19` | Active plugin identity guard | Total Recall plugin runner |
| `TR_PLUGIN_STATE_DIR` | `src/store-paths.mjs:71` | Plugin state directory | Total Recall plugin runner |
| `TR_COMMAND_STORE` | `src/store-paths.mjs:71` | Explicit command store override (must stay inside global brain) | Operator / test env |
| `TR_PLUGIN_CONFIG` | `src/registry.mjs:98` | JSON plugin config (`homeNode` / `home_node`) | Total Recall plugin runner |
| `TR_PLUGIN_COMMAND_MODE` | `src/native-command.mjs:20` | Detect CLI vs non-CLI plugin execution | Total Recall plugin runner |
| `TOTAL_RECALL_BIN` | `src/native-command.mjs:20,25` | Resolve host CLI binary for alias detection | Total Recall host |
| `TR_PACKAGE_ROOT` | `cli.mjs:365`, `src/compile.mjs:8`, `src/library.mjs:8`, `src/host-package.mjs:25` | Verified `total-recall-brain` package root | Total Recall host |
| `TR_NODE_ID` | `src/store.mjs:21` | Current mesh node identifier (fallback: `os.hostname()`) | Total Recall daemon / host |
| `AGENT_ID` | `cli.mjs:174`, `src/registry.mjs:46` | Author recorded in `cli_command` document | Agent harness env |
| `NODE_TEST_CONTEXT` | `cli.mjs:347` | Stripped from child env when running `composable-cli test` | Node test runner |

## 4. Data and state

| State | Location | Format | Writer | Personal data? | Deployed / synced? |
|---|---|---|---|---|---|
| Command source & tests | `<storeRoot>/<bucket>/<name>.mjs`, `<name>.test.mjs` | ESM JavaScript | `src/command.mjs`, `src/migrate.mjs`, `src/rekey.mjs` | No (code) | Local + manual `release`/`sync` bundle |
| Command registry docs | `<storeRoot>/<bucket>/<name>.md` | SSSS `cli_command` Markdown + YAML frontmatter | `src/registry.mjs` via `src/ssss-documents.mjs` (`pluginDocumentOperation`) | No (`tenant_private` portability) | Local + manual `release`/`sync` bundle |
| Version snapshots | `<storeRoot>/<bucket>/.history/<name>/v<N>.mjs` | Raw `.mjs` copies + `migrations.json` + `rekey-*.json` | `src/registry.mjs`, `src/migrate.mjs`, `src/rekey.mjs` | No | Local only (not in release bundle) |
| Released generations | `<storeRoot>/.release-<uuid>/` + `released` symlink | Read-only (`0444`) command copies | `src/release.mjs#syncCommands` | No | Synced manually from bundle |
| Release bundle | `<storeRoot>/releases/commands.bundle.json` | JSON (`composable-cli-commands/1`) with SHA-256 hashes | `src/release.mjs#releaseCommands` | No | Written locally (`published: false`) |
| Store leases | `<storeRoot>/.leases/` | SSSS `FileLeaseStore` lock files | `src/ssss-documents.mjs#withCommandStoreLease` | No | Local ephemeral |
| Background reports | `<storeRoot>/<bucket>/reports/<name>-<uuid>.log` | Plain text logs (`0600`) | `src/contract.mjs`, generated plugin wrappers | Possible runtime output | Local only |
| Plugin SSSS vault | `vault/{assistants,rules,tasks,workflows}` | SSSS Markdown | `ssss` CLI / Operation Contract | No (`structural`) | Shipped in package / sale bundle |
| Curation contexts, changelogs, benchmarks | **Not yet implemented** | N/A | N/A | N/A | N/A |

- Live store observed via `total-recall composable-cli status --json`: `/Users/gregoryiteen/github/.total-recall-global/skills/total-recall/plugin-state/composable-cli/commands`.

## 5. Integrations

All live plugin contracts were verified on `macmini.mesh.ultrachat.app` via `total-recall composable-cli library --json`, `total-recall mesh nodes --json`, plugin `--help` commands, and `node_modules/total-recall-brain/src/core/post-mortem.mjs`.

| Service / Plugin | Live version & state | Verified CLI contract | Auth / credentials | Used at / planned role |
|---|---|---|---|---|
| `composable-cli` | `v0.4.4` (active) | 17 ops: `status`, `create`, `read`, `update`, `remove`, `list`, `show`, `history`, `rollback`, `test`, `test-path`, `promote`, `migrate`, `rekey`, `release`, `sync`, `library` | `auth` session verification (`plugin.json:239-246`) | Owning plugin; will host curation contexts, 6-part lifecycle, changelogs, benchmarks, and CmdSmith Home UI. |
| `meta-harness` | `v0.5.61` (active) | `orchestrate <task> --execute --wait [--priority <p>] [--node <id>] [--auto-review] [--gate] [--json]`, `learn`, `reviews`, `review`, `quota`, `nodes` | Signed-in harness plans; **never pin harness or model** | Executes autonomous curation implementation/fix/review jobs and failure learning. |
| `automations` | `v1.4.9` (active) | `list`, `activity`, `status`, `show`, `schedule <cmd> --cron "<5 fields>" [-- <args>]`, `run`, `unschedule`, `place <plugin> (--node <host\|self> \| --off) [--task "<cmd>"]` | Total Recall daemon / mesh auth | Schedules and places recurring CLI curation, benchmark, and mesh-sync tasks across enrolled nodes (`cloud.mesh.ultrachat.app`, `macmini.mesh.ultrachat.app`). |
| `decision` | `v0.4.5` (active) | `status`, `run` (`--questions <json\|file>` or `--set <set-id>`), `sets`, `compose`, `log`, `test` | `auth`-backed OpenRouter/OpenAI decision profiles (`decision/default`) | Typed decisions for deduplication, pruning eligibility, promotion readiness, and curation triage. |
| `project-manager` | `v0.2.1` (active) | `status`, `plan`, `verify`, `run`, `reconcile`, `stop` | Local / mesh Total Recall | Full curation suite peer (Project Coordinator) for five-file project tracking. |
| `skill-manager` | `v1.2.6` (active) | `configure`, `status`, `audit`, `optimize`, `gap`, `route`, `export`, `update`, `update-apply`, `lesson-apply` | Local / daemon auth | Full curation suite peer (Skill Curator); coordinates skill-to-CLI alignment and `config-for-skill` commands. |
| `openwiki` | `v0.5.4` (active) | `context`, `search`, `graph`, `generate`, `lint`, `status`, `hubs`, `ingest`, `bootstrap`, `refresh`, `auto-refresh`, `schedule` | Local / daemon auth | Full curation suite peer (Docs Curator); surfaces CLI docs and architecture context. |
| `operator-alerts` | `v1.1.14` (active, ns `alerts`) | `send [--context-json <json>] [--failure] [--decision-question <q>]`, `status`, `incidents`, `incident`, `responder` | `auth` secrets | Full curation suite peer (Failure/Alert Curator); alerts on curation regressions, failed mesh syncs, or benchmark drops. |
| `code-quality` | `v0.4.4` (active) | `report`, `run`, `snapshot`, `gate`, `coverage`, `gate-status`, `plugin-check`, `fleet-report`, `repair` | Local / mesh Total Recall | Quality gate validation for curated commands and promoted plugin handlers. |
| `git` | `v2.5.0` (active) | `audit`, `diff`, `commit`, `push`, `fleet`, `identity`, `why`, `where`, `handoff` | `auth` credential helper | Canonical repository identity, diff provenance, and fleet repository discovery. |
| `auth` | `v1.3.11` (active) | `status`, `audit`, `session`, `secret`, `probe`, `rotate` | Encrypted Total Recall auth store | Session verification (`auth:session:verify`) and secret storage; no raw tokens in commands. |
| `ssss` | `v0.2.4` (active) | `status`, `repair`, `validate`, `registry`, `scaffold`, `conformance` | Local SSSS engine (`@gregiteen/ssss-cli@0.14.8`) | Extension registry validation and Operation Contract persistence (`src/ssss-documents.mjs`). |
| Lesson Review (`total-recall lessons`) | Core (`total-recall-brain@3.52.20`) | `lessons tick\|session-end\|scan\|status\|replay\|placement`; extracts `command_gaps: [{ name, description, evidence }]` (`post-mortem.mjs:71,336-376`) | Total Recall reasoning config | Primary intake feed for missing CLI commands; currently queues generic Metaharness fixes capped at `MAX_LESSON_FIXES = 3` (`post-mortem.mjs:350`) without feeding a composable-cli curation queue. |

## 6. Security and privacy

- **Authentication and authorization paths**: `plugin.json:239-246` declares `auth` plugin session verification (`passkey`, `google-oauth2`) and `deploy.access_grants` (`auth:session:verify`, `ssss:vault:read`, `ssss:vault:write`, `ssss:events:append`).
- **Cookie and token handling**: No cookies handled directly. `src/compose.mjs:11,93-95` enforces passing secrets only via `stdin`, never on `argv`.
- **Injection / traversal / SSRF risks on touched paths**:
  - `src/store-paths.mjs:51-94` (`assertOutsideRepoAgent`, `assertStoreWrite`) resolves physical realpaths and blocks writes under any repository `.agent` directory or outside `storeRoot()`.
  - `src/command.mjs:13-26` enforces strict kebab-case `COMMAND_NAME` and `isSafeRelativePath`.
  - **Finding**: `src/compose.mjs:62-64` evaluates `export const meta = { ... };` using `Function('"use strict"; return (' + metaMatch[1] + ')')()` on local command source before checking `hasRiskGate(meta.risk)`. Although the file is already imported as ESM at `src/compose.mjs:52`, evaluating extracted regex text via `Function()` is fragile and redundant since `mod.meta` is already available on the imported module object (`mod`).
- **Secrets or PII in git or in deploys**: None found. SSSS `cli_command` primitive is marked `portability: 'tenant_private'` (`src/ssss-documents.mjs:14`) so tenant command records are never leaked into `sale` bundles.

## 7. Standing-rule conflicts

| Rule (source) | Conflict found | Evidence | Finding |
|---|---|---|---|
| `[cli-changes-tracked-surfaced-reloaded-mesh]` | `create`, `update`, `remove`, `rollback`, and `promote` do not record git-like version/diff history, do not emit structured changelog entries, and do not automatically sync and reload across reachable mesh nodes (`release` sets `published: false` and `sync` is manual). | `cli.mjs:136-255,365-457`, `src/registry.mjs:129-160`, `src/release.mjs:22-123` | `A-001` |
| `[every-plugin-and-repo-has-cli-curator]` & `[full-curation-suite-per-plugin-and-repo]` | No per-plugin (`tr-plugin-*`) or per-repo scoped curation context model, no 6-part autonomous CLI curation lifecycle (`create`, `improve`, `deduplicate`, `prune`, `promote`, `test & sync`), and no `tasks` schedule declared in `plugin.json` for `tr-plugin-automations`. | `plugin.json:1-262`, `src/ssss-documents.mjs:13-19` | `A-002` |
| `[cli-curation-records-benchmarks-mesh]` | No auditable change record schema, no versioned changelog, no before/after curation efficiency benchmark harness/metrics, and no mesh sharing of benchmark findings. | `src/registry.mjs:1-214`, `schemas/cli_command.schema.json:1-125` | `A-003` |
| `[lesson-rule-87ec5806e6f821db]` & `[agents-use-lesson-review-and-cli]` | Lesson Review extracts `command_gaps` (`post-mortem.mjs:71`) and queues generic Metaharness fix tasks (`post-mortem.mjs:336-376`), but `composable-cli` has no intake adapter or curation queue to consume `command_gaps` into scoped curation contexts. | `node_modules/total-recall-brain/src/core/post-mortem.mjs:336-376`, `cli.mjs:102-458` | `A-004` |
| `[invariants-e98454c5]` | `plugin.json` declares no `tasks` for Total Recall Automations; recurring curation cannot be placed on `cloud.mesh.ultrachat.app` or `macmini.mesh.ultrachat.app` via `total-recall automations place`. | `plugin.json:1-262` | `A-005` |
| `[report-breakage-then-fix-at-the-source]` | `composable-cli test` never writes `last_test` / `last_test_ok` back to `cli_command` SSSS metadata despite the schema declaring both fields; `ui/home.js` cannot show last verified test status without re-running. | `cli.mjs:344-363`, `schemas/cli_command.schema.json:93-101` | `A-006` |

## 8. Quality baseline

- **Host and command**: `macmini.mesh.ultrachat.app` (macOS, Node.js `v26.14.0`). Commands: `npm test` (`node --test test/*.test.mjs`), targeted unsandboxed `node --test test/native-command-compatibility.test.mjs test/resolve-store.test.mjs`, and `npm run validate` (`ssss conformance --engine`).
- **Snapshot**: Clean checkout at commit `0da57168c5e3ca469d2d246c050c6e8aae679323` on branch `meta-harness/route-mxd41zz9-7c247765-1-agy` (`total-recall git status`: nothing to commit, working tree clean).
- **Evidence provenance**: Executed directly by this agent on `2026-12-07T10:15Z–10:18Z`; full logs inspected in task logs `task-47`, `task-53`, and `task-57`.
- **Result (pass / fail counts)**:
  - `npm test` (sandboxed): **86 pass / 12 fail** (98 total, exit code 1, duration 26.7s).
  - Unsandboxed re-run of the 2 failing test files (`test/native-command-compatibility.test.mjs` + `test/resolve-store.test.mjs`): **25 pass / 1 fail** (26 total, exit code 1, duration 44.2s) — proving 11 of the 12 sandbox failures were caused by sandbox restriction on `/bin/ps` inside `src/native-command.mjs:33`, while **1 failure is a real baseline failure**. Effective unsandboxed baseline: **97 pass / 1 fail**.
  - `npm run validate` (`ssss conformance --engine`, sandboxed): 24/24 fixtures, 12/12 runtime, 8/8 operation regression, 9/9 asset pointer, 7/7 extension-registry, 12/12 semantic, 128/128 kernel/adapter/UI, and 42/42 bundle/provisioning checks passed; final CLI smoke test failed inside sandbox on loopback connect (`EPERM 127.0.0.1:56306`).
- **Every failure and its cause**:
  1. `test/resolve-store.test.mjs:54` (`core dispatches store-only commands through the declared directory provider`): **Real failure** both inside and outside sandbox. Expected `/Unknown command: store-other-node\b/`, got `Error: Cannot access 'googleApiKey' before initialization` from `total-recall-brain@3.52.20` when dispatching an unknown command (`A-007`).
  2. `test/native-command-compatibility.test.mjs` (11 tests, sandbox-only): Failed only under sandbox because `src/native-command.mjs:33` spawns `/bin/ps -ww -p <ppid> -o command=` to detect the `command` alias on macOS; passed 100% unsandboxed (`A-008`).
- **Lint / type status**: No linter or TypeScript check script is configured in `package.json:6-11`.
- **Coverage gaps around touched files**: No tests exist for curation contexts, 6-part curation lifecycle, changelog/diff generation, before/after benchmarks, `tr-plugin-automations` task execution, or extended CmdSmith Home UI panels (none are implemented yet). `ui/home.js` has token/manifest tests (`test/ui-chunks.test.mjs`) but no DOM/behavior tests for curation views.

## 9. Debt and dead code

- **Hardcoded stale version**: `cli.mjs:115` prints `Composable CLI v0.2.0` in non-JSON `status` output, whereas `package.json:3` and `plugin.json:5` are `0.4.4` (`A-009`).
- **Documented but unimplemented subcommand**: `skills/composable-cli/SKILL.md:22` documents `npx total-recall composable-cli upgrade <name>`, which does not exist in `cli.mjs` or `plugin.json` (`A-010`).
- **Orphaned legacy design doc**: `ui/DESIGN.md` defines an obsolete "Pipe Dream" (`#a855f7`) brand that conflicts with `DESIGN.md` and `plugin.json:9-14` ("CmdSmith", `#0891b2`) (`A-011`).
- **Fragile metadata evaluation**: `src/compose.mjs:61-66` uses regex + `Function()` to re-parse `export const meta` instead of reading `mod.meta` from the already-imported ESM module (`A-012`).
- **Stale OpenWiki**: Diagnostics report `openwiki` is 21 commits behind generation marker.
- **Unconsolidated in-progress projects**: Three earlier project folders remain in `docs/projects/in-progress/` (`COMPOSABLE_CLI_CARD`, `COMPOSABLE_CLI_COMMAND_STORE`, `COMPOSABLE_CLI_QUICKSTART`).

## 10. Deploy and operations

- **How it ships, to where, with which excludes**: Pushing `main` to GitHub is a release because `total-recall plugin install <git url>` clones the default branch. `package.json:19-31` declares published files (`cli.mjs`, `plugin.json`, `DESIGN.md`, `README.md`, `LICENSE`, `examples/`, `schemas/`, `skills/`, `src/`, `ui/`, excluding `src/**/*.spec.mjs`). Plugin state lives outside the repo in `<globalBrain>/plugin-state/composable-cli/commands`.
- **What a deploy can destroy**: Upgrading the plugin code does not delete `<storeRoot>` command buckets, but changing `cli_command` SSSS primitive required fields without backward compatibility could break existing `.md` registry reads (`src/store.mjs:75-79` silently skips invalid registrations).
- **Rollback**: Revert Git commit on `main` and re-run `total-recall plugin update composable-cli`; for synced command generations, `src/release.mjs:115-121` retains the previous `.release-<uuid>` directory alongside the current generation.

## 11. Content and product fit

- `ui/home.js` (CmdSmith Home) is clean, token-driven (`DESIGN.md`), and handles loading/error states honestly ("Unavailable"), but currently exposes only basic command inventory, record, version numbers, source, test, rollback, and remove.
- To fulfill CmdSmith's role as the **Pipeline Forge** for autonomous CLI curation across plugins and repositories, CmdSmith Home must surface:
  - Scoped curation contexts (per `tr-plugin-*` and per active repository) with health/coverage state
  - Active and historical 6-part curation runs and Lesson Review `command_gaps` intake
  - Auditable change records and versioned changelogs with git-like unified diffs
  - Before/after curation benchmark comparisons and mesh sync/reload status per enrolled node
  - Scheduled `tr-plugin-automations` task status and manual trigger controls.

## 12. Findings register

| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| A-001 | P0-critical | No git-like diff history, structured change records, or automatic mesh sync/reload on CLI mutations (`create`, `update`, `remove`, `rollback`, `promote`). | `cli.mjs:136-255,365-457`, `src/registry.mjs:129-160`, `src/release.mjs:22-123` | Violates `[cli-changes-tracked-surfaced-reloaded-mesh]`; nodes drift and mutations lack auditable diffs and provenance. | Implement append-only SSSS change records (`cli_change_record`), versioned changelogs with unified diffs, and automatic post-mutation bundle release + mesh sync/reload. | fix in this project |
| A-002 | P0-critical | No per-plugin (`tr-plugin-*`) or per-repo scoped curation context model and no 6-part autonomous CLI curation lifecycle (`create`, `improve`, `deduplicate`, `prune`, `promote`, `test & sync`). | `plugin.json:1-262`, `src/ssss-documents.mjs:13-19`, `cli.mjs:102-458` | Violates `[every-plugin-and-repo-has-cli-curator]` and `[full-curation-suite-per-plugin-and-repo]`. | Add `cli_curation_context` and `cli_curation_run` SSSS primitives and implement the 6-part curator engine and CLI subcommands. | fix in this project |
| A-003 | P0-critical | No before/after curation benchmark harness, schema, or mesh sharing of verified efficiency findings. | `src/registry.mjs:1-214`, `schemas/cli_command.schema.json:1-125` | Violates `[cli-curation-records-benchmarks-mesh]`; efficiency gains cannot be reproduced or shared across nodes. | Add `cli_benchmark_record` SSSS primitive, reproducible workload runner, before/after comparison calculator, and mesh broadcast/sync. | fix in this project |
| A-004 | P1-high | Lesson Review `command_gaps` are not ingested into `composable-cli` scoped curation contexts; `post-mortem.mjs` queues generic fixes capped at 3. | `node_modules/total-recall-brain/src/core/post-mortem.mjs:71,336-376` | Gaps discovered in transcripts bypass deduplication, scoping, benchmarking, and CmdSmith visibility. | Add `curation ingest-gaps` adapter that consumes Lesson Review `command_gaps` receipts into scoped curation contexts and routes execution via Metaharness without pinning harness/model. | fix in this project |
| A-005 | P1-high | `plugin.json` declares no `tasks` for `tr-plugin-automations` scheduled execution. | `plugin.json:1-262`, `total-recall automations schedule --help` | Violates `[invariants-e98454c5]`; autonomous curation cannot be placed or run on cloud/Mac mini daemons. | Declare curation, benchmark, and mesh-sync tasks in `plugin.json#tasks` and support `automations place` + `automations schedule`. | fix in this project |
| A-006 | P1-high | `composable-cli test` does not persist `last_test` / `last_test_ok` on the `cli_command` SSSS document. | `cli.mjs:344-363`, `schemas/cli_command.schema.json:93-101` | Schema fields stay empty; CmdSmith Home and curator cannot verify test freshness without re-running. | Update `cli_command` SSSS metadata with `last_test` and `last_test_ok` on every test run. | fix in this project |
| A-007 | P1-high | Baseline test failure in `test/resolve-store.test.mjs:54`: `total-recall-brain@3.52.20` (and `3.52.22` / `total-recall` `main` `38299f44`) throws `ReferenceError: Cannot access 'googleApiKey' before initialization` at `scaffold/.agent/skills/total-recall/plugins/mesh/src/core/config.mjs:3` during circular ESM top-level await when `bin/total-recall.mjs` invokes `loadApiRoutes()` for an unknown command in an isolated `HOME` (installed `tr-plugin-mesh/src/core/config.mjs` already fixed this with a lazy `Proxy`, but the bundled scaffold copy was not updated). | `test/resolve-store.test.mjs:54-79` (exit 1); `HOME=/tmp/empty-test-home node /opt/homebrew/lib/node_modules/total-recall-brain/bin/total-recall.mjs nonexistent-test-cmd-xyz` (exit 1); `scaffold/.agent/skills/total-recall/plugins/mesh/src/core/config.mjs:3` | Blocks clean 100% green `npm run test` and Metaharness landing gate in `tr-plugin-composable-cli`. | Sync the lazy `Proxy` fix from `tr-plugin-mesh/src/core/config.mjs` into `total-recall/scaffold/.agent/skills/total-recall/plugins/mesh/src/core/config.mjs`, publish a new `total-recall-brain` version, and bump `devDependencies.total-recall-brain` in `package.json`. | fix in this project |
| A-008 | P2-medium | `src/native-command.mjs:33` relies on spawning `/bin/ps` on macOS to detect the `command` alias, failing under restricted sandboxes. | `src/native-command.mjs:24-46`, sandboxed `npm test` (11 failures) | Causes false-negative test runs in sandboxed worker environments. | Prefer host-passed env indicator (`TR_PLUGIN_INVOKED_AS` when present) before falling back to `/bin/ps`. | fix in this project |
| A-009 | P2-medium | `cli.mjs:115` hardcodes `Composable CLI v0.2.0` instead of reading `plugin.json` / `package.json` (`0.4.4`). | `cli.mjs:115`, `plugin.json:5` | Misleading operator output. | Read version dynamically from `plugin.json`. | fix in this project |
| A-010 | P2-medium | `skills/composable-cli/SKILL.md:22` documents an unimplemented `upgrade` subcommand. | `skills/composable-cli/SKILL.md:22`, `cli.mjs:102-458` | Agents attempt a nonexistent command and fail. | Update `SKILL.md` to match the real subcommand surface (including new curation/changelog/benchmark commands). | fix in this project |
| A-011 | P3-low | Stale `ui/DESIGN.md` ("Pipe Dream", `#a855f7`) contradicts root `DESIGN.md` and `plugin.json` ("CmdSmith", `#0891b2`). | `ui/DESIGN.md:1-33`, `DESIGN.md:1-146` | Confuses UI authors and automated design checks. | Remove `ui/DESIGN.md` or replace with pointer to root `DESIGN.md`. | fix in this project |
| A-012 | P2-medium | `src/compose.mjs:61-66` uses regex + `Function()` to read `export const meta` instead of reading `mod.meta`. | `src/compose.mjs:52-66` | Fragile parsing and unnecessary dynamic evaluation. | Read `mod.meta` directly from the imported ESM module with safe fallback. | fix in this project |
| A-013 | P1-high | CmdSmith Home (`ui/home.js`) lacks data contracts and UI views for curation contexts, 6-part curation runs, changelogs/diffs, before/after benchmarks, and mesh sync status. | `ui/home.js:77-533`, `plugin.json:169-224` | Operators cannot inspect or control autonomous CLI curation in the dashboard. | Define exact JSON data shapes and extend `<tr-composable-cli-home>` with curation, changelog, benchmark, and mesh views using `DESIGN.md` tokens only. | fix in this project |

## 13. Impact on the requested change

| Requested change | Blocked / shaped / affected by | Findings |
|---|---|---|
| (1) Per-plugin (`tr-plugin-*`) and per-repo scoped curation contexts | Shaped by existing `project-identity.mjs` canonical identity and `ssss-documents.mjs` extension registry; requires new `cli_curation_context` SSSS primitive. | `A-002`, `A-004` |
| (2) 6-part autonomous CLI curation lifecycle | Requires Lesson Review `command_gaps` intake, `decision` typed gates, Metaharness orchestration (no harness/model pinning), `test` persistence, and `promote` + `sync` automation. | `A-001`, `A-002`, `A-004`, `A-006` |
| (3) Auditable change records, versioned changelogs, before/after benchmarks | Requires new append-only SSSS primitives (`cli_change_record`, `cli_benchmark_record`), unified diff generation, and mesh bundle/sync propagation. | `A-001`, `A-003` |
| (4) `tr-plugin-automations` scheduled task configuration | Requires adding `tasks` array to `plugin.json` with `placement: "selected-node"` and verified `automations place` / `automations schedule` commands. | `A-005` |
| (5) CmdSmith Home UI data shapes for parallel backend/UI work | Requires freezing exact JSON response contracts for `curation`, `changelog`, `benchmark`, `mesh-status`, and `status` operations and extending `ui/home.js` with `DESIGN.md` tokens only. | `A-006`, `A-011`, `A-013` |
| Clean verification gate | Blocked by upstream `total-recall-brain@3.52.20` `googleApiKey` TDZ error on unknown command dispatch in `test/resolve-store.test.mjs`. | `A-007`, `A-008` |

## 14. Decisions

| Question (owner only) | Recommended default | Answer |
|---|---|---|
| Which mesh node should be the default `selected-node` placement for recurring CLI curation and benchmark tasks? | `macmini.mesh.ultrachat.app` for local repo/plugin test execution and `cloud.mesh.ultrachat.app` for always-on mesh sync/monitoring, configurable via `total-recall automations place composable-cli --node <host>`. | Pending owner confirmation (using recommended default) |
| Should automatic mesh sync push to all reachable nodes immediately after every `create`/`update`/`remove`/`promote`, or batch via the scheduled sync task with immediate push for `promote` and `remove`? | Immediate best-effort async push + reload to reachable nodes on every mutation, backed by a scheduled reconciliation task in `tr-plugin-automations` that catches offline nodes when they return. | Pending owner confirmation (using recommended default) |
| Should `prune` automatically delete unused commands or require a `decision` confidence gate plus soft-archive before permanent removal? | Soft-archive (`archived: true`, retained in `.history/` and changelog) when `decision` confidence >= 0.85 and zero invocations over the configured window; hard delete only on explicit operator confirmation. | Pending owner confirmation (using recommended default) |

## Completion checklist

- [x] Sections 1–14 filled (N/A with a reason where not applicable)
- [x] Baseline tests run before any change, results recorded in section 8
- [x] Every finding has a severity and a disposition
- [x] `Audit Status` set to Complete and the audited commit recorded

## Action recording handoff

All audit reads, baseline test runs, live plugin contract verifications, and document writes are reconciled into `TR_PLUGIN_COMPOSABLE_CLI_MASTER_PROJECT_TRACKER.md` under `## Action Log`.
