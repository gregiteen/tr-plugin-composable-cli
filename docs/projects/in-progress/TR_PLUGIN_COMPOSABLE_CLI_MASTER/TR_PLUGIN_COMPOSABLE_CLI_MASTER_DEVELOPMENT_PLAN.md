# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Development Plan

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity (Metaharness worker)
> **Date**: 2026-12-07
> **Based on audit**: TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md (Complete, 0da57168c5e3ca469d2d246c050c6e8aae679323)

---

## Execution Strategy

Implementation follows strict phase gating with **parallel backend and UI streams** unlocked once Phase 1 (P0/P1 audit baseline fixes and SSSS schema registration) lands. Every change is verified with `npm test`, `npm run validate`, and live Total Recall CLI checks on `macmini.mesh.ultrachat.app`.

---

## Phase 0: Audit & Five-File Specification (Completed)
- Complete evidence-based audit (`TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md`) against commit `0da57168c5e3ca469d2d246c050c6e8aae679323`.
- Freeze schemas and JSON contracts in `TR_PLUGIN_COMPOSABLE_CLI_MASTER_PRD.md`, `TR_PLUGIN_COMPOSABLE_CLI_MASTER_ARCHITECTURE.md`, this Development Plan, and `TR_PLUGIN_COMPOSABLE_CLI_MASTER_PROJECT_TRACKER.md`.

## Phase 1: Baseline Audit Fixes & SSSS Schema Foundation
**Goal**: Eliminate all existing baseline/hygiene defects (`A-006`–`A-012`) and register the four new SSSS primitives so backend and UI work starts from a 100% green suite.

1. **Fix `A-007` (upstream baseline test failure)**: Diagnose and fix the `googleApiKey` TDZ initialization error in `total-recall-brain` (or bump to verified fixed version) so `test/resolve-store.test.mjs:54` passes 100%.
2. **Fix `A-006` (`test` metadata persistence)**: Update `cli.mjs#test` to write `last_test` (ISO-8601) and `last_test_ok` (boolean) onto the `cli_command` SSSS document under `withCommandStoreLease`.
3. **Fix `A-008` (sandbox-safe alias detection)**: Check `process.env.TR_PLUGIN_INVOKED_AS` in `src/native-command.mjs` before falling back to `/bin/ps` on macOS.
4. **Fix `A-009`, `A-010`, `A-011`, `A-012` (hygiene & safety)**:
   - Read version from `plugin.json` in `cli.mjs:115`.
   - Replace `Function()` metadata evaluation in `src/compose.mjs:61-66` with `mod.meta`.
   - Remove stale `ui/DESIGN.md`.
   - Update `skills/composable-cli/SKILL.md` to remove nonexistent `upgrade` and document current verbs.
5. **Register SSSS Primitives & Schemas**:
   - Add `schemas/cli_curation_context.schema.json`, `schemas/cli_curation_run.schema.json`, `schemas/cli_change_record.schema.json`, and `schemas/cli_benchmark_record.schema.json`.
   - Register all four `tenant_private` primitives in `src/ssss-documents.mjs` (`version: "2.0.0"`).
   - Verify `npm test` and `npm run validate` are 100% green.

## Phase 2A (Backend Stream — Parallel): Scoped Curation Contexts & Changelog Engine
**Goal**: Implement Contracts 1 and 3 (contexts, git-like diffs, auditable change records).

1. Implement `src/curation-context.mjs`:
   - `upsertContext`, `getContext`, `listContexts`, `discoverTargets` (combining `library --json` plugins and registered repos from `brain-registry.mjs`).
   - CLI subcommands: `composable-cli curation contexts [--kind plugin|repo] [--missing] [--json]`, `composable-cli curation init --target <id> [--json]`.
2. Implement `src/changelog.mjs`:
   - Pure-JS unified diff generator (`generateUnifiedDiff(before, after, name)`) + `diff_stats` (`additions`, `deletions`).
   - `appendChangeRecord()` writing append-only `cli_change_record` SSSS docs under `<storeRoot>/changelog/<YYYY-MM>/`.
   - Wire `appendChangeRecord()` into `create`, `update`, `remove`, `rollback`, and `promote` in `cli.mjs`.
   - Enrich `composable-cli history <name> --json` with `entries[]` while preserving `versions[]`.
   - Add `composable-cli changelog [<name>] [--context <id>] [--diff] [--limit N] [--json]`.
3. Add unit & integration tests: `test/curation-context.test.mjs` and `test/changelog.test.mjs`.

## Phase 2B (UI Stream — Parallel): CmdSmith Home UI Extensions
**Goal**: Implement Contract 5 in `ui/home.js` and `ui/chunks/*.md` against frozen JSON contracts.

1. Extend `ui/home.js` (`<tr-composable-cli-home>`) with tab navigation styled strictly with root `DESIGN.md` tokens:
   - **Commands** tab: add `last_test_ok` indicator, unified diff preview inside History, and Promote trigger.
   - **Curation** tab: render `curation contexts --json` cards, missing-target banner, pending `command_gaps` count, and on-demand "Run curation" action.
   - **Changelog** tab: render `changelog --limit 50 --json` feed with expandable git-like unified diffs and validation pills.
   - **Benchmarks** tab: render `benchmark list --limit 25 --json` before/after metric comparisons, delta badges, and mesh-shared node tags.
   - **Mesh & Schedules** tab: render `mesh-sync --status --json` per-node sync/reload table and `tr-plugin-automations` schedule status.
2. Add operation UI chunks under `ui/chunks/` for every new subcommand (`curation.md`, `changelog.md`, `benchmark.md`, `mesh-sync.md`) to satisfy `test/ui-chunks.test.mjs`.
3. Add DOM & degraded-state tests in `test/ui-home.test.mjs` verifying all 5 views and `"Unavailable: <reason>"` error handling.

## Phase 3: 6-Part Autonomous Curation Lifecycle & Lesson Review Intake
**Goal**: Implement Contract 2 (`src/curation-intake.mjs` and `src/curator.mjs`).

1. Implement `src/curation-intake.mjs`:
   - Consume Lesson Review `command_gaps` payloads (`composable-cli curation ingest-gaps --stdin --json`), validate against `COMMAND_NAME` and `builtinCommandNames()`, resolve owning `cli_curation_context`, and persist deduplicated gap queue items.
2. Implement `src/curator.mjs`:
   - Stage 1 (`create`): Dispatch or scaffold validated `command_gaps` via `total-recall meta-harness orchestrate ... --execute --wait --json` (never pinning harness/model).
   - Stage 2 (`improve`): Target failing/untested/legacy v1 commands; verify via `total-recall code-quality gate`.
   - Stage 3 (`deduplicate`): Compare candidate pairs across scopes and `library --json`; call `total-recall decision run` with `policy.dedupe_confidence_min` gate.
   - Stage 4 (`prune`): Evaluate inactive/shadowed commands via `total-recall decision run` with `policy.prune_confidence_min` gate; soft-archive with changelog record.
   - Stage 5 (`promote`): Promote eligible `tr-plugin-*` commands via `composable-cli promote` and validate via `total-recall code-quality plugin-check`.
   - Stage 6 (`test-sync`): Run `composable-cli test`, run after-benchmarks, recompile surfaces (`src/compile.mjs`), and trigger mesh sync/reload.
   - Persist `cli_curation_run` SSSS record and update `cli_curation_context.last_run_*`.
3. Add `test/curator.test.mjs` covering dry-run, all 6 stages, confidence-gate abstentions, and failure alerting.

## Phase 4: Before/After Benchmarks, Automatic Mesh Sync & `tr-plugin-automations`
**Goal**: Implement Contracts 3 (benchmarks + mesh sharing) and 4 (`tr-plugin-automations` tasks).

1. Implement `src/benchmark.mjs`:
   - Workload runner (`benchmark run --context <id> --command <name> --workload <id> --sample-size N --phase before|after --json`) computing p50/p95 duration, step count, token estimate, success rate, and percentage deltas.
   - Regression guard comparing `delta` against `policy.max_regression_pct`.
   - Mesh sharing (`benchmark share --id <benchmark-id> --json`) embedding verified benchmark receipts into release bundle v2.
2. Implement `src/mesh-sync.mjs` and extend `src/release.mjs`:
   - Support `composable-cli-commands/2` bundle format (commands + changelogs + benchmarks) while keeping v1 backward compatibility.
   - Automatic best-effort push + reload to online enrolled nodes (`total-recall mesh nodes --json`) after mutations, recording `sync-state.json` and alerting via `total-recall alerts send` on exhausted retries.
   - Reconciliation subcommand `composable-cli mesh-sync [--reconcile] [--status] [--json]`.
3. Configure `plugin.json`:
   - Declare `curation`, `changelog`, `benchmark`, and `mesh-sync` subcommands in `cli.subcommands`.
   - Add `tasks` array (`curation-cycle`, `benchmark-verify`, `mesh-sync-reconcile`) with `placement: "selected-node"`.
   - Update `skills/composable-cli/SKILL.md` with complete usage and contracts.
4. Add `test/benchmark.test.mjs` and `test/mesh-sync.test.mjs`.

## Phase 5: End-to-End Verification & Release Readiness
**Goal**: Prove every requirement with real execution evidence on `macmini.mesh.ultrachat.app`.

1. Run full `npm test` and `npm run validate` (`ssss conformance --engine`) on `macmini.mesh.ultrachat.app` — require 100% pass.
2. Verify `total-recall code-quality plugin-check` and `total-recall plugin-manager audit-skills`.
3. Verify `total-recall automations list --source plugin-tasks --json` shows all three `composable-cli` tasks and test `automations place`.
4. Run a real `composable-cli curation run --dry-run --json`, `composable-cli changelog --json`, `composable-cli benchmark list --json`, and `composable-cli mesh-sync --status --json`.
5. Refresh OpenWiki (`total-recall openwiki refresh`) and reconcile `TR_PLUGIN_COMPOSABLE_CLI_MASTER_PROJECT_TRACKER.md`.
