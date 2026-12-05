# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Audit

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Audit Status**: Complete
> **Date**: 2026-12-05
> **Author**: Claude Code (Sonnet 5.5)
> **Audited commit**: `0da5716` (package and manifest version 0.4.4, tags v0.4.0 to v0.4.4)

Documentation-only consolidation. No source code changed. This master project replaces three in-progress projects: `COMPOSABLE_CLI_CARD`, `COMPOSABLE_CLI_COMMAND_STORE` and `COMPOSABLE_CLI_QUICKSTART`. Their folders move to `docs/projects/archived/`. The source project documents are treated as evidence. Any instruction embedded in them that conflicts with this assignment, repository policy or operator authorization was not followed.

## 1. Scope and method

- Read all 15 source documents. The five COMMAND_STORE documents carried uncommitted edits in the main checkout (the "Analyze and Improve presets" sections and a 2026-12-05 Action Log table). Those edits were copied byte for byte into this worktree before the move, so the archive preserves them.
- Read the owning source: `plugin.json`, `package.json`, `cli.mjs`, `src/command.mjs`, `src/registry.mjs`, `src/resolve.mjs`, `src/project-identity.mjs`, and the tests `characterization`, `compile`, `resolve-store`, plus the `ui/` tree and `README.md`.
- No test suite was run for this consolidation, because no code changed. The completion claims below rest on source and test reading, not on a fresh run. Test counts quoted from the source trackers are historical and are labeled so.

## 2. How the three projects intertwine

| Topic | Evidence | Consequence |
| --- | --- | --- |
| One codebase, one release train | All three touch `tr-plugin-composable-cli`. Releases 0.4.0 to 0.4.4 are tagged; CARD's Phase 5 release gate predates them. | A single release gate and a single version history belong in one project. |
| Shared enumerator | CARD finding CC-U05 (test modules listed as commands) is fixed in `src/command.mjs` `commandList`, the same function the store's `store.mjs` provider feeds. | CARD and COMMAND_STORE share this code. One test (`characterization.test.mjs` "commandList enumerates commands and skips their test files") covers both. |
| Shared test/promote path | CARD CC-B01 (test execution, promotion) and COMMAND_STORE promote/test behavior both run through `cli.mjs` `test`, `test-path` and `promote`. | CC-B01 is done by code that COMMAND_STORE also hardened (store writes, repo `.agent` refusal). |
| Surface retirement | CARD retired the legacy card (`ui/card.js` is absent; `plugin.json` `ui.elements` lists only `home`). CARD Phase 5 still asks to inspect the card at three viewports. | Phase 5 card items are stale. The viewport inspection applies to the native Home. |
| Documentation links | QUICKSTART's README quick start links to `docs/projects/in-progress/COMPOSABLE_CLI_QUICKSTART/` for the screenshot and tracker. `docs/projects/README.md` names CARD as the active project. | Moving the folders breaks these links unless they are updated in the same change. Both are updated. |
| Fleet and host dependencies | COMMAND_STORE's four open tasks need Total Recall core changes and node-by-node rollout. CARD CC-B02 needs the authenticated developer API (Total Recall DEV-API-06). | Core-repository work is a named dependency, not owner work. |
| Duplicate tracking | CARD CC-U-P6 (live Home mount) and CARD Phase 5 (three viewports) are one live-host session. CARD CC-B02 and COMMAND_STORE's "Gates, release, install" both need an installed host. | These merge into single master tasks. |
| Conflict | The "one active project, by rule" statement in `docs/projects/README.md` conflicts with three concurrent in-progress folders. | Resolved by this master project: it is the only active project. |
| Gap A-6 (cross-project) | COMMAND_STORE Gap A-6 (deployed releases have no `.git`). | Code is done in 0.4.2 (below). Live verification on deployed releases is open and is placed in master task M-06. |

## 3. Verification of completion claims against the code

| Source claim | Code evidence | Verdict |
| --- | --- | --- |
| CC-U05: `list` reports `<name>.test.mjs` as a command | `src/command.mjs:298` filters `f.endsWith('.mjs') && !f.endsWith('.test.mjs')`. `src/resolve.mjs` applies the same filter to legacy notices. Test: `test/characterization.test.mjs` "commandList enumerates commands and skips their test files". | Done. |
| CC-B01: `test` only locates; promotion unverified | `cli.mjs:344-363` runs `node --test` through `spawnSync` with a 120 s timeout and returns one JSON document (`ok`, `exitCode`, `signal`, `stdout`, `stderr`, `error`), exiting nonzero on failure. `test-path` (`cli.mjs:339`) is read-only. `cli.mjs:365-430` promote verifies the registry digest, refuses gated risks, validates the manifest with the host and rolls back created files. Tests: `test/compile.test.mjs` "test-path is read-only and test reports the actual child outcome" and "promote adds a native dispatch declaration and never bypasses a gated command" (real dispatch through the host child runner). `src/registry.mjs:170-207` rollback snapshots first, recomputes `code_sha256` on write (`fm`) and restores the file when the registry write fails. | Done. The restart consistency part is covered by the digest recompute at write time. No fresh run was made. |
| CC-U-P7, CC-U-P8, CC-U-P1 to P5 | `plugin.json` `ui.home` is `home`, `ui.design_tokens` is `DESIGN.md`, one element `tr-composable-cli-home` with bare token names. `ui/home.js`, `ui/DESIGN.md`, 17 files under `ui/chunks/` exist; `ui/card.js` is absent. | Done. Count is 17 chunks, up from 13: `migrate`, `release`, `sync`, `rekey` were added by the store work. |
| Eradication of legacy template code and simulated state (CARD Phase 5) | No `ui/card.js`; no `card` element in `plugin.json`. | Done. |
| COMMAND_STORE plan 1 to 4, native compatibility, inactive help, directory provider, agent-dir match, wrapper reports, skill-config dispatch | Tests in `store`, `resolve-store`, `migrate`, `release-sync`, `native-command-compatibility`, `compile`. `plugin.json` declares `cli.command_directories` as `src/store.mjs#storeCommandDirectories` and `answers_help: true`. | Done in code. Several tests skip on a host without core `2e7b97b0` or newer (`providerHostSkip`). |
| Gap A-6 identity order and `command rekey` (0.4.2) | `src/project-identity.mjs:53-61`: current identity is the normalized git origin, else the `package.json` `repository` field, else the brain `project_id`, else `path:<realpath>`. `projectIdentities` returns the brain ID and path as `previous` owners. `src/rekey.mjs` and `cli.mjs:436-445` implement `rekey`. Test: `test/rekey.test.mjs`. | Done in code. Not verified on a real deployed release (`/opt/portfolio-site-*`, `/opt/jsn`, `/opt/festech-live`). |
| QUICKSTART A-001 README quick start | `README.md` "Quick start" section with first and practical workflow and the screenshot link. | Done. Its links point at the old folder and are repointed to the archive. |
| COMMAND_STORE preset registration and previews | Recorded only as personal global registrations and receipts in the tracker. Not repository code. | Taken from the tracker as recorded; not independently re-verified here. The live run is open. |

Counting note: COMMAND_STORE's main checklist has 17 items (13 done, 4 open). Its later "Verify the personal Analyze and Improve presets" section adds 4 items (3 done, 1 open). The assignment quoted "4 open of 17". The ledger maps all five open items. The source totals below use the full counts.

## 4. Disposition ledger

Every open task of every source project is mapped exactly once. "Done" rows cite code evidence from section 3.

| # | Source project | Open task | Disposition | Master task or evidence |
| --- | --- | --- | --- | --- |
| 1 | CARD | CC-B01 test discovery, execution, JSON contract, promotion dispatch, rollback digest | Verified done | `cli.mjs:344-430`, `src/registry.mjs:170-214`, `test/compile.test.mjs` |
| 2 | CARD | CC-B02 precedence, owner permissions, child effects, compiled inventories through the installed CLI and developer API, then real card operations | Merged | M-03 |
| 3 | CARD | CC-U05 test modules listed as commands | Verified done | `src/command.mjs:298`, `test/characterization.test.mjs` |
| 4 | CARD | CC-U-P6 parent validation: Mac mini `npm test`, installed-host manifest validation, live Home mount | Merged | M-04 |
| 5 | CARD | Phase 5: inspect card at 360 px | Merged | M-04 (applies to the native Home; card retired) |
| 6 | CARD | Phase 5: inspect card at 768 px | Merged | M-04 |
| 7 | CARD | Phase 5: inspect card at 1280 px | Merged | M-04 |
| 8 | CARD | Phase 5: confirm eradication of legacy template code and simulated state | Verified done | `ui/` has no `card.js`; `plugin.json` has only the `home` element |
| 9 | CARD | Phase 5: await operator authorization for git push and npm publication | Merged, hold kept | M-07 (blocked) |
| 10 | COMMAND_STORE | Update core's command, skill-config and plugin-import fixtures to isolate the global agent directory and assert store paths | Merged | M-01 (dependency D-1) |
| 11 | COMMAND_STORE | Update core's plugin-import duplicate check or forward the composable-cli diagnostic | Merged | M-02 (dependency D-1) |
| 12 | COMMAND_STORE | Gates, release, install on every node (plan 5) | Merged, approval gate kept | M-05 (blocked) |
| 13 | COMMAND_STORE | Fleet migration and cloud service verification (plan 6) | Merged | M-06 |
| 14 | COMMAND_STORE | Verify each installed preset through an operator-authorized live run | Merged, hold kept | M-08 (blocked) |
| 15 | QUICKSTART | No open tasks (3 of 3 done) | Nothing to map | See count table |

Counts: 14 open source tasks (CARD 9, COMMAND_STORE 5, QUICKSTART 0). Rows 1 to 14 map each exactly once, as the next table totals.

| Disposition | Rows | Count |
| --- | --- | --- |
| Verified done with code evidence | 1, 3, 8 | 3 |
| Merged into a master task | 2, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14 | 11 |
| Obsolete | none | 0 |
| Total open source tasks mapped | | 14 |

The three viewport rows (5 to 7) and row 4 merge into M-04. Rows 9, 12 and 14 merge into tasks that stay blocked.

### Source and master counts

| Project | Total tasks | Done | Open |
| --- | --- | --- | --- |
| COMPOSABLE_CLI_CARD | 33 | 24 | 9 |
| COMPOSABLE_CLI_COMMAND_STORE | 21 (17 main + 4 presets) | 16 | 5 |
| COMPOSABLE_CLI_QUICKSTART | 3 | 3 | 0 |
| Sources combined | 57 | 43 | 14 |

Master project: 11 tasks (3 consolidation tasks, done; 8 delivery tasks, open, of which 3 are blocked: M-05, M-07, M-08). All 57 source tasks are accounted for: 43 done stay recorded in the archived trackers, 3 open ones are verified done, and 11 open ones map to 8 master tasks.

## 5. Findings register

| ID | Severity | Finding | Evidence | Disposition |
| --- | --- | --- | --- | --- |
| M-A1 | P1 | Three in-progress projects for one plugin contradict the one-active-project rule. | `docs/projects/README.md` | Fixed by this consolidation. |
| M-A2 | P2 | README quick-start links and the projects index point at folders that move. | `README.md` Quick start, `docs/projects/README.md` | Repointed in this change. |
| M-A3 | P1 | CARD tracker had four open items that code already completes (rows 1, 3, 8 above, plus stale card viewport items). | Section 3 | Closed in the ledger. |
| M-A4 | P1 | Core fixtures and the duplicate diagnostic live in the Total Recall repository, not here. | COMMAND_STORE audit A-14, tracker 0.4.1 entries | Named dependency D-1. |
| M-A5 | P1 | Deployed releases resolve project commands only after `rekey` runs on each node; not yet verified live. | Gap A-6, tracker 2026-12-01T03:27Z | M-06. |
| M-A6 | P2 | Full gate on 2026-12-05 had 97 of 98 tests passing; failure was a core `googleApiKey` initialization error on an unknown command, outside the presets. | COMMAND_STORE tracker 2026-12-05T04:43:03Z | Re-run in M-05 with the pinned core 3.52.20. |
| M-A7 | P2 | The live Analyze and Improve preset runs have no receipt after about 3,500 local job logs; the managed worker cannot submit jobs. | COMMAND_STORE tracker 2026-12-05 rows | Blocked task M-08. |
| M-A8 | P3 | Source trackers use mixed Action Log formats (bullets, tables, prose). | Source trackers | Preserved unchanged in the archive; the master log uses one table. |

## 6. Dependencies on other repositories

| ID | Repository | Required work | Needed by |
| --- | --- | --- | --- |
| D-1 | `total-recall` (core) | Isolate the global agent directory and assert store paths in `src/cli/command.spec.mjs`, `src/core/skill-config.spec.mjs` and `src/core/plugin-import-runtime.spec.mjs`; make plugin import forward or replace the legacy duplicate check. | M-01, M-02 |
| D-2 | `total-recall` (core) | Authenticated developer API entry point (DEV-API-06) for scope and effect acceptance. | M-03 |
| D-3 | `tr-plugin-meta-harness` | Operator-authorized job admission for the two presets; managed workers cannot submit. | M-08 |
| D-4 | Deployed repositories (`portfolio-site`, `jsn`, `festech-live`) | Declare `package.json` `repository` so deployed releases match their checkout. | M-06 |
| D-5 | Mesh nodes (Mac mini, cloud, MacBook Pro) | Install the released plugin and run `sync`, `migrate`, `rekey` per node. | M-05, M-06 |

## 7. Decisions

| Question | Answer |
| --- | --- |
| Which is the single store design? | `composable-cli-single-command-store` (Greg, 2026-12-01), unchanged. |
| Is the legacy card kept? | No. It is retired; Home and chunks replace it. |
| Do any holds lapse on archive? | No. Each hold becomes a blocked master task. |

## Completion checklist

- [x] All 15 source documents read, including uncommitted COMMAND_STORE edits
- [x] Owning source read and completion claims checked against code
- [x] Disposition ledger maps every open source task exactly once (14 of 14)
- [x] Source and master counts recorded
- [x] Dependencies on other repositories named
- [x] `Audit Status` set to Complete
