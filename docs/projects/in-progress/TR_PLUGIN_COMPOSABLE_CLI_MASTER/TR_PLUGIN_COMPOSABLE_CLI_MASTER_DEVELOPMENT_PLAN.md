# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Development Plan

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Date**: 2026-12-05
> **Based on**: `_AUDIT.md`, `_PRD.md`, `_ARCHITECTURE.md`

Phases follow dependencies. Each step names what it needs. Blocked steps stay blocked until the stated condition is recorded in the tracker.

## Phase A. Consolidation (done in this pass)

1. Analyze: read the 15 source documents and the owning source; verify completion claims.
2. Write this master project, with the disposition ledger.
3. Archive the three source folders with `git mv`; add `ARCHIVED.md` in each; repoint the README quick-start links and the projects index.

## Phase B. Core-repository work (needs the `total-recall` repository, D-1)

4. **M-01.** In `total-recall`, update `src/cli/command.spec.mjs`, `src/core/skill-config.spec.mjs` and `src/core/plugin-import-runtime.spec.mjs` to isolate the global agent directory and to assert command-store paths. Prove with the three suites against the released plugin in a scratch scaffold.
5. **M-02.** In `total-recall`, make plugin import forward the composable-cli duplicate diagnostic, or remove its legacy-folder duplicate check. Prove with the import spec's duplicate case.

Needs: nothing from this repository. Steps 4 and 5 are independent of each other.

## Phase C. Host acceptance (needs Phase B for a clean core gate)

6. **M-03.** Through the installed CLI and the authenticated developer API (D-2), exercise project, group and global precedence, owner permissions, denied effects, child effects and auto-compiled inventories with real disposable commands. Record the real card/Home operations after that evidence exists.
7. **M-04.** On the Mac mini: run `npm test`, validate the manifest with the installed host schema and `total-recall plugin info composable-cli`, mount the Home against real commands, and inspect it at 360, 768 and 1280 px. Needs the Home as shipped; independent of step 6.

## Phase D. Gates, release and rollout

8. **M-05 (blocked until M-07 authorization).** Run the full gate on the sanctioned node with the pinned core: `npm test`, `npm run validate`, `total-recall code-quality plugin-check`. Follow the push skill. Install on every enrolled node. Needs steps 4 to 7 so the gate is clean and the host evidence exists. The 2026-12-05 gate had 97 of 98 passing because of a core initialization error; step 4 and a rerun must clear it.
9. **M-06.** Needs step 8. Run `migrate`, `release`, `sync`, `rekey` per node (Mac mini, cloud, MacBook Pro). Verify every cloud Jobs service command resolves from the store. Verify deployed releases resolve project commands through `package.json` `repository` (D-4). Remove legacy folders only after the store resolves every command they held. Update generated CLAUDE.md and AGENTS.md references.

## Phase E. Holds that run in parallel

10. **M-07 (blocked).** Standing release authorization gate. Any push, tag, npm publication or node install needs operator authorization recorded in the tracker. Gates step 8.
11. **M-08 (blocked).** Live runs of the two Analyze and Improve presets through an operator session (D-3). Independent of the other phases. Record job IDs, native planner model and effort, and terminal watch result.

## Verification

Every task closes with real command output in the tracker Verification Log. A version string, a configured task or a test skip does not close a task.
