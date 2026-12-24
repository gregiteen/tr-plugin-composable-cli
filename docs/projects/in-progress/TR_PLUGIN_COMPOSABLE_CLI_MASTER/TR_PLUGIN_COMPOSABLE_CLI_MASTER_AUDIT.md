# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Audit

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-12-05
> **Audit Status**: Complete
> **Audited commit**: `0da57168c5e3ca469d2d246c050c6e8aae679323` plus existing worktree edits

## 1. Scope and method

Read the five documents for each source project, including all five locally modified Command Store documents. Compared their claims against the manifest, package and gate configuration, CLI handler, resolver and store modules, Home and chunks, README, owner tests and relevant code in the installed Total Recall development dependency. Source and local gate evidence distinguish owner implementation, fixture coverage, and installed or deployed acceptance. OpenWiki is stale relative to this checkout.

## 2. Inventory

`plugin.json` declares 17 operations, the `command` alias, a command directory provider and one native Home panel. `cli.mjs` dispatches both namespaces. `src/` owns command files, persistence, resolution, composition, version history, migration, rekey, release and sync. `DESIGN.md`, `ui/home.js` and `ui/chunks/` form the packaged UI. `package.json` ships the owner README, design and UI alongside the runtime. The Quickstart PNG is tracked project evidence and moves with its project.

## 3. Runtime surface

Management serves `status`, `library`, `list`, `read`, `show`, `history`, `test-path`, `test`, `create`, `update`, `remove`, `rollback`, `promote`, `migrate`, `rekey`, `release` and `sync`. The directory provider supplies eligible direct commands to the host. Home calls seven management operations through the host bridge. Tests may execute trusted command code, and background command wrappers can launch a detached child and write a private report. The manifest declares a 300-second status refresh and no recurring job.

## 4. Data and state

`src/store-paths.mjs:9–15,51–93` selects the global agent directory via `AGENT_DIR`, `_TR_TEST_AGENT_DIR`, then `HOME/.agent`. Explicit `TR_COMMAND_STORE` and an eligible owning `TR_PLUGIN_STATE_DIR` are constrained to the global brain. Foreign `TR_PLUGIN_ID` prevents use of that runner's implicit state path. `src/store.mjs:20–28` applies `TR_NODE_ID` or hostname, and `src/registry.mjs` uses `TR_PLUGIN_CONFIG.homeNode` for the unreleased marker. The store contains tenant-private SSSS records, source, tests, history, reports and migration artifacts. Released generations carry source, records and optional tests. The plugin's test host resolves through `TR_PACKAGE_ROOT` or the package that loads it.

## 5. Integrations

Total Recall core owns the runners, directory provider consumer, instruction and catalog projections, developer API and Home bridge. Auth owns session verification under the manifest. Mesh and deployment owners provide fleet transport and receipts. Project Manager and Metaharness own personal preset project selection, planner settings and admission. Existing claims about signed-in planner settings and prior Jobs executions are archived receipts.

## 6. Security and privacy

Discovery reads file metadata and source text without importing command modules. Registration, migration and rekey use store containment and a lease (`cli.mjs:460,519–523`, `src/ssss-documents.mjs`). Direct dispatch exposes registered, eligible read/write commands and excludes raw v2 modules (`src/store.mjs:85–125`). Composition has risk-gate primitives (`src/compose.mjs:42–79`, `src/risk.mjs`), with cross-entry-point permission and child-effect acceptance still open. Home escapes rendered fields and requires a second click for removal. Tests, native integration records and extra legacy assets remain protected by the existing ownership and cleanup rules.

## 7. Conflicts and overlaps

- The native Home supersedes the old card markup, token block and JSON assumptions. The current manifest, Home and 17 chunks replace the historical 13-operation snapshot. The original viewport acceptance still applies to the active Home.
- Both CLI spellings and Home share command resolution and metadata. The native alias returns effective rows with shadow scopes and sends JSON failures to stderr. The plugin namespace returns path-bearing rows and structured test failures. Those contracts serve different callers.
- Home derives group flags from a legacy `groups/<id>` path (`ui/home.js:64–74`). The store uses `group-<id>` buckets (`src/store-paths.mjs:96–107`). An eligible store group row is therefore unaddressable in Home. Path-specific rows can also share the same scope and name across local, released and legacy tiers, while `cli.mjs:62–76` resolves the effective row within the selected owner. A shadowed selection needs truthful identity and action targeting.
- The pinned core reads provider directories for direct dispatch and builds catalogs using them (`composed-command-resolution.mjs:35–78`, `plugin-catalog.mjs:66–72`, `surface.mjs:46–53` in Total Recall). Plugin management invokes automatic compilation only when a compiler is injected (`cli.mjs:519–523`). The injected callback in `test/compile.test.mjs` proves sequencing and failure reporting only. Normal mutation-triggered refresh, including after migration, rekey or sync changes discovery, needs owner and host verification without reintroducing repository state writes.
- Tracker gap A-6 is Store audit A-15. The current identity order and rekey already exist. Package metadata and released artifact parity for real deployments still precede fleet cleanup. Store audit A-6 refers separately to the native alias.
- The Quickstart documents the same installed plugin namespace Home uses. It provides a local first workflow and historical screenshot. It gives no evidence of host authorization, projection freshness, package promotion after restart or fleet service readiness.

## 8. Quality baseline

On `Gregorys-Mac-mini.local`, `total-recall code-quality run --tier full` returned exit 2 on the working snapshot with the existing Total Recall development dependency pin at 3.52.22. SSSS conformance and plugin compliance exited 0. Tests reported 98 total, 97 passed, 1 failed, 0 skipped. At `test/resolve-store.test.mjs:79` the pinned host emitted `Cannot access 'googleApiKey' before initialization` when an excluded store name should have returned `Unknown command`. Earlier assertions for positive store-only help and dispatch had passed. The subsequent excluded names in that loop were untested in this run. Source and raw results are recorded in gate receipt `8f7c1eef-76c4-43d7-afb9-91affbfde975` and `total-recall code-quality report raw test`. The previous harness attempt `0aff0440-72db-4276-a95e-07bc1e95244e` also reported a test failure; the Command Store Action Log records reproduction on pinned core without either preset. There is no separate lint or typecheck gate in the repository configuration.

Installed `total-recall composable-cli --help` and `status --json` succeeded from this checkout. The latter returned 17 implemented operations and project/global scope paths. `total-recall plugin info composable-cli` reported a valid 0.4.4 manifest linked to this checkout. None of these commands supplies a live Home or fleet receipt.

## 9. Debt and superseded claims

The historical card test file and card module are absent from the current tree. Home displays record fields and version numbers with rollback; it has no parameter-schema tester, snapshot timestamps or version diffs from the early card proposals. The later native Home contract defines the current feature. The prose status constant remains `v0.2.0` at `cli.mjs:115` while the manifests report 0.4.4. Plan 5 needs real command projection refresh. Assertions about historical test counts, validator results, releases and browser receipts remain dated reports even where the corresponding implementation is still present.

## 10. Deploy and operations

The push skill treats default-branch pushes as Git-install releases and requires Mac mini tests, a white-label scan and manifest validation. Behavior changes follow synchronized package and manifest versions. Documentation alone needs no version bump. The operator's runtime push and npm publication approval remains an explicit blocked task. Command bundle `release` writes a local bundle and returns `published: false`; `sync` validates its digest and all files before the atomic generation swap (`src/release.mjs`). Mesh distribution and legacy removal each require their own receipts.

## 11. Product fit

CmdSmith Home reports live inventory, scope, risk, registry, history and test outcomes through the host. First-time users can start from the README's read-only status workflow. The next user-facing proofs are scoped action targeting and dark-theme host acceptance.

## 12. Findings register

| ID | Severity | Finding and evidence | Disposition |
| --- | --- | --- | --- |
| A-001 | P1 | Pinned core unknown-command handling fails the full owner gate at `test/resolve-store.test.mjs:79`. | M-01 |
| A-002 | P1 | Core fixture and projection acceptance remains open. The store placement and duplicate lookup differ from the original core assumptions. | M-02, M-03 |
| A-003 | P1 | Restart, authorization and child-effect acceptance remains open despite local fixtures. | M-04, M-05 |
| A-004 | P1 | Home group paths and shadowed row selection disagree with the store contract. | M-06, M-08 |
| A-005 | P1 | Repository identity and migration are implemented locally. Deployed package parity and fleet cutover require independent receipts. | M-07, M-10, M-11 |
| A-006 | P1 | Source runtime push and npm publication remain subject to operator approval. | M-09 |
| A-007 | P1 | Both personal presets lack live planner and terminal receipts. | M-12 |
| A-008 | P3 | Prose `status` advertises a stale version. The Quickstart uses current JSON output. | Cover status accuracy in M-03 alongside projection verification. |

### Disposition ledger for every open source item

IDs below follow the order of unchecked tasks in each source tracker. Each row is the sole disposition for that task.

| ID | Open source task | Disposition | Code evidence or remaining acceptance |
| --- | --- | --- | --- |
| CARD-01 | Inspect the dark dashboard at 360 px | Merged into M-08, Native Home acceptance | The successor Home owns the responsive layout at `ui/home.js:436–458`. Requires a real 360 px host check. |
| CARD-02 | Inspect the dark dashboard at 768 px | Merged into M-08, Native Home acceptance | Requires a real 768 px host check. |
| CARD-03 | Inspect the dark dashboard at 1280 px | Merged into M-08, Native Home acceptance | Requires a real 1280 px host check. |
| CARD-04 | Confirm eradication of the legacy template and simulated state | Verified done | The manifest registers only Home. `ui/card.js` and the old selectors are absent from the production UI. `ui/home.js:106–120,140–170,275–309` obtains real status and list data and reports errors and empty results. The manifest/Home assertions passed. |
| CARD-05 | Await operator authorization for Git push and npm publication | Merged into blocked M-09, Operator release approval | Explicit approval applies to the runtime release and survives consolidation. |
| CARD-06 | CC-B01 test discovery/execution, promotion dispatch and rollback source/digest after restart | Merged into M-04, Lifecycle and restart acceptance | `cli.mjs:339–429`, `src/registry.mjs:164–214`, and `test/compile.test.mjs:97–168` prove implementation and fixture coverage. Persistent installed-host dispatch and restart remain open. |
| CARD-07 | CC-B02 scope precedence, owner permissions, child effects, auto-compiled inventories, installed CLI, developer API and real UI | Merged into M-05, Installed runtime and developer API acceptance | `test/resolve-store.test.mjs` covers fixture scope, fallback and selected risk behavior. M-05 depends on real projection and lifecycle evidence and gates Home acceptance. |
| CARD-08 | CC-U05 filter adjacent test modules from discovery and add coverage | Verified done | `src/command.mjs:335–354` filters `.test.mjs`. Both list and library consume `commandList`. `test/characterization.test.mjs:115` passed. |
| CARD-09 | CC-U-P6 parent validation, Mac mini suite, installed-host manifest and live Home mount | Merged into M-08, Native Home acceptance | The manifest and all 17 chunks pass owner checks. Current full gates and real Home behavior remain acceptance requirements. |
| STORE-01 | Update core command, skill-config and plugin-import fixtures for global isolation and store paths | Merged into blocked M-02, Core fixture acceptance | The plugin tests supply isolated store and skill-config receipts. The three core repository suites still need current source and execution evidence. |
| STORE-02 | Update core's plugin-import duplicate check or forward the duplicate diagnostic | Verified done | Pinned core 3.52.22 `src/core/plugin-import-runtime.mjs:195–210` asks the installed owner to `read` before `create` and explicitly rejects an existing registration. This supersedes the old directory check. M-02 retains core acceptance for duplicates and protection of existing registrations on a failed create. |
| STORE-03 | Gates, release and install on every node (plan 5) | Merged into blocked M-10, Release and install | Depends on projections, runtime checks and explicit approval. Local bundle code and historical installations supply partial evidence. |
| STORE-04 | Fleet migration and cloud service verification (plan 6) | Merged into blocked M-11, Fleet migration and cleanup | Depends on deployed identity parity and approved release installation. The historical partial migration does not prove final service resolution or cleanup. |
| STORE-05 | Operator-authorized live run of each installed personal preset | Merged into blocked M-12, Personal preset live acceptance | Both live job IDs, native planner settings and terminal watch results are required. Preview and saved-test receipts cannot satisfy the live gate. |

### Checked source tasks reconciled

| Source | Checked tasks and current evidence |
| --- | --- |
| Card, 24 | Phase 0 audit and historical baselines plus Phase 4 tests, validator and log are dated evidence in the source Audit and Action Log. Current receipt supersedes historical readiness. Phase 1 phantom secret removal is visible in `plugin.json` and tokenization, motion and touch sizing in `DESIGN.md:57` and `ui/home.js:399–499`. Phase 2 matrix, scopes and empty/error states are visible at `ui/home.js:270–309`. Phase 3 source inspector, history/rollback and real test receipt are visible at `ui/home.js:207–244,312–391`. The old `card-logic.test.mjs` is historical and current tests check the successor contract. CC-U-P1–P5, P7 and P8 are supported by the current design, Home, 17 chunks, manifest/package files, both Home contract tests and inventory filtering. Earlier 13-block and live failed-test receipts record prior behavior. |
| Command Store, 16 | The first four checks are supported by `src/store-paths.mjs`, `src/project-identity.mjs`, `src/store.mjs`, `src/resolve.mjs`, `src/migrate.mjs`, `src/release.mjs` and their fixture suites. The alias/help/contracts and inactive help pass current `test/native-command-compatibility.test.mjs`. Core provider declaration and positive dispatch are present, with the negative test's current host failure in A-001. The scratch scaffold and 118-case comparison are historical receipts. Global path alignment, originless registration and background report placement pass `test/store.test.mjs`, generated skill config passes `test/resolve-store.test.mjs:85`. Deployed identity order, rekey recovery, collision and bundle lookup pass `test/rekey.test.mjs`. The last three checked tasks describe personal installed preset and owner gate evidence in the source log. The checked preview and saved-test claims have historical receipts only here. The current owner gate failure was reproduced. |
| Quickstart, 3 | The source Audit has the historical baseline. The README has the documented workflows and links to the tracked PNG and tracker. Installed help/status and the current manifest confirm the first workflow. The PNG is historical evidence. Its original link and the archived path must be verified after the move. |

## 13. Counts and impact

| Source | Checked | Open | Total | Open merged | Open verified done | Open obsolete |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| COMPOSABLE_CLI_CARD | 24 | 9 | 33 | 7 | 2 | 0 |
| COMPOSABLE_CLI_COMMAND_STORE, working copy | 16 | 5 | 21 | 4 | 1 | 0 |
| COMPOSABLE_CLI_QUICKSTART | 3 | 0 | 3 | 0 | 0 | 0 |
| **Current source total** | **43** | **14** | **57** | **11** | **3** | **0** |

The task brief used Command Store's committed count of 4 open of 17. Its five pending document edits add three checked tasks and one open preset task, so the brief's 13 open of 53 becomes 14 open of 57. The master has 14 tasks, including 12 remaining runtime tasks (9 blocked, 3 ready) and two documentation tasks (audit and archive verification). The [tracker](TR_PLUGIN_COMPOSABLE_CLI_MASTER_PROJECT_TRACKER.md) holds current execution state.

## 14. Decisions

Carry forward code gaps, validation gaps and operator gates under the active master. Maintain separate evidence for implemented package-only identity, deployed repository metadata, and actual caller resolution. Keep the personal presets local and independently gated. Use the [archived Card tracker](../../archived/COMPOSABLE_CLI_CARD/COMPOSABLE_CLI_CARD_PROJECT_TRACKER.md), [archived Command Store tracker](../../archived/COMPOSABLE_CLI_COMMAND_STORE/COMPOSABLE_CLI_COMMAND_STORE_PROJECT_TRACKER.md) and [archived Quickstart tracker](../../archived/COMPOSABLE_CLI_QUICKSTART/COMPOSABLE_CLI_QUICKSTART_PROJECT_TRACKER.md) for historical claims and operator decisions.

D3 (2026-12-19): generatePluginCommand drops commands[].effect. Migration can then default a read to write.

## 15. Strategy & Live Reconciliation Audit (2026-12-24)

- **Host gate unblocked (M-01 resolved):** Full owner suite (`npm test`) passes 100/100 on the current runtime (`total-recall-brain@3.52.42`, `@gregiteen/ssss-cli@0.18.0`); the historical 3.52.22 unknown-command initialization failure is no longer present.
- **Single Cloud server + thin CLI clients:** Cloud (`100.64.0.1:3900`) is the sole HTTP/daemon node; Mac mini (`100.64.0.2`) and MacBook Pro (`100.64.0.6`) are thin CLI clients. `composable-cli` distributes canonical bundles via `mesh-sync` (`src/mesh-sync.mjs`) and `sync` (atomic `released -> .release-<uuid>` pointer), followed by semantic CLI index refresh (`total-recall cli index --refresh --json`).
- **Cloud dual-directory precedence finding:** On Cloud, `commands/global/code-quality-check.mjs` points to Cloud's valid `/root/.agent/skills/total-recall/plugins/...` path, while the synced Mac mini `released/global/` copy embeds macOS `/Users/gregoryiteen/github/...` paths. Local-over-released precedence intentionally protects Cloud from broken cross-OS wrapper paths; deleting Cloud's `global/` entries blindly would break Cloud commands.
- **Metadata fallback gap:** Seven migrated commands in Cloud `commands/global/` lack `// @description` and `// @risk` comments in `.mjs` but carry valid `description` and `risk` fields in their canonical SSSS `.md` frontmatter. `commandList()` in `src/command.mjs` currently reads only `.mjs` header tags and returns `null`, causing incomplete catalog metadata.
- **Manifest & UI chunk parity gap:** `cli.mjs` implements `mesh-sync` via `src/mesh-sync.mjs`, but `plugin.json` and `ui/chunks/mesh-sync.md` do not yet declare it.
