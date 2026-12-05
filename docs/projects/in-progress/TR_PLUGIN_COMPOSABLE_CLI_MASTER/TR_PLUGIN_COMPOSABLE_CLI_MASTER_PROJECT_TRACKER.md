# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Project Tracker

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Date**: 2026-12-05
> **Based on audit**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md` (Complete, `0da5716`)
> **Supersedes**: [CARD](../../archived/COMPOSABLE_CLI_CARD/), [COMMAND_STORE](../../archived/COMPOSABLE_CLI_COMMAND_STORE/), [QUICKSTART](../../archived/COMPOSABLE_CLI_QUICKSTART/)

Counts: 11 master tasks, 3 done, 8 open (3 of them blocked). Source projects: 57 tasks, 43 done, 14 open (CARD 9, COMMAND_STORE 5, QUICKSTART 0). See the audit disposition ledger.

## Phase 0: Consolidation

- [x] C-1. Analyze the three projects against the code and verify completion claims (audit sections 2 and 3).
- [x] C-2. Write the master five-file project with the disposition ledger (14 of 14 open source tasks mapped).
- [x] C-3. Archive the three source folders with `git mv`, add `ARCHIVED.md`, repoint README links and the projects index.

## Phase 1: Core-repository work (dependency D-1)

- [ ] M-01. Core fixtures isolate the global agent directory and assert store paths. Source: COMMAND_STORE open task 1. Repository: `total-recall`. Needs: none here.
- [ ] M-02. Plugin import forwards the composable-cli duplicate diagnostic. Source: COMMAND_STORE open task 2. Repository: `total-recall`. Needs: none here.

## Phase 2: Host acceptance

- [ ] M-03. Accept precedence, owner permissions, child effects and compiled inventories through the installed CLI and the authenticated developer API, then real card/Home operations. Source: CARD CC-B02. Needs: D-2.
- [ ] M-04. Validate the native Home on the Mac mini: `npm test`, installed-host manifest validation, live mount, inspection at 360, 768 and 1280 px. Sources: CARD CC-U-P6 and Phase 5 viewport items (3). Needs: none.

## Phase 3: Gates, release, rollout

- [ ] M-05. 🔒 **BLOCKED** (needs M-07 authorization; needs M-01, M-03, M-04). Gates on the sanctioned node with pinned core 3.52.20, release, install on every node. Source: COMMAND_STORE "Gates, release, install on every node".
- [ ] M-06. Fleet migration, `rekey` of deployed releases (Gap A-6 live check), cloud Jobs service verification, MacBook Pro migration, legacy folder removal. Source: COMMAND_STORE "Fleet migration and cloud service verification". Needs: M-05, D-4, D-5.

## Phase 4: Holds

- [ ] M-07. 🔒 **BLOCKED** Release authorization gate: no push, tag, npm publication or node install without operator authorization recorded here. Source: CARD Phase 5 "Await operator authorization for git push and npm package publication". Unblocks M-05.
- [ ] M-08. 🔒 **BLOCKED** (needs operator-authorized job admission, D-3). Live run of each installed Analyze and Improve preset; record background job ID, native planner model and effort, terminal watch result for each. Source: COMMAND_STORE presets section.

## Phase 5: Verification

- [ ] V-1. Every M task closed with real command output in the Verification Log, then this folder moves to `docs/projects/archived/`. (Not counted in the 11 master tasks.)

## Dependencies on other repositories

| ID | Repository | Work | Tasks |
| --- | --- | --- | --- |
| D-1 | `total-recall` | Core specs and plugin-import duplicate diagnostic | M-01, M-02 |
| D-2 | `total-recall` | Authenticated developer API (DEV-API-06) | M-03 |
| D-3 | `tr-plugin-meta-harness` | Operator-authorized job admission | M-08 |
| D-4 | `portfolio-site`, `jsn`, `festech-live` | Declare `package.json` `repository` | M-06 |
| D-5 | Mesh nodes | Install and run `sync`, `migrate`, `rekey` | M-05, M-06 |

## Verification Log

- 2026-12-05: Documentation-only pass. No test suite run; no code changed. Completion claims were checked by reading source and tests (audit section 3). Historical results carried from the source trackers: 96 of 96 tests at 0.4.2 (2026-12-01); 97 of 98 on 2026-12-05 with a core initialization failure outside the presets.
- 2026-12-05: After the move, `npm test` on this Mac mini checkout reproduced the known core failure: `test/resolve-store.test.mjs:79` fails with `Cannot access 'googleApiKey' before initialization` from the pinned core, the same failure recorded on 2026-12-05T04:43:03Z. No other docs-related failure was seen. This stays open under M-05.
- 2026-12-05: Ledger check: 14 open source tasks, 14 rows mapped, 3 verified done, 11 merged, 0 obsolete.

## Action Log

| Timestamp (UTC) | Actor | Action | Failures | Verification |
| --- | --- | --- | --- | --- |
| 2026-12-05T10:14Z | Claude Code (Sonnet 5.5) | Ran `total-recall tr-preflight --ack`; read the project-management skill, all 15 source documents and the owning source. Copied the five uncommitted COMMAND_STORE document edits from the main checkout into this worktree so the archive keeps them. | `grep` and `awk` style searches were blocked by the preflight gate; read files directly instead. | Preflight receipt `4cb493dfb5009b40`; `git status` showed the five COMMAND_STORE files modified. |
| 2026-12-05T10:30Z | Claude Code (Sonnet 5.5) | Wrote the master AUDIT, PRD, ARCHITECTURE, DEVELOPMENT_PLAN and PROJECT_TRACKER in order. Mapped 14 open source tasks to 3 verified done and 11 merged into M-01 to M-08. Kept the release authorization gate, the release/install gate and the preset live-run hold as blocked tasks. | None. | Audit ledger totals 14 of 14. |
| 2026-12-05T10:40Z | Claude Code (Sonnet 5.5) | Moved the three source folders to `docs/projects/archived/` with `git mv`; added `ARCHIVED.md` naming this project and the date; repointed README quick-start links and the projects index. Deleted nothing. | None. | See the commit and `git status` evidence in the final report. |
| 2026-12-05T10:50Z | Claude Code (Sonnet 5.5) | Ran `npm test` after the move to confirm no test reads the moved paths. Staged the change with `total-recall git add`. Did not commit: the assignment says the harness commits. No version bump or release. | `npm test` showed the pre-existing core `googleApiKey` failure at `test/resolve-store.test.mjs:79`; it is unrelated to documentation. | Failure text matches the 2026-12-05T04:43:03Z entry in the archived COMMAND_STORE tracker. |
