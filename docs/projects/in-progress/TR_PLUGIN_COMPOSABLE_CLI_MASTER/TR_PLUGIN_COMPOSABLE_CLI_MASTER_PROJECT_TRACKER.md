# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Project Tracker

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity (Metaharness worker)
> **Date**: 2026-12-07
> **Based on audit**: TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md (Complete, 0da57168c5e3ca469d2d246c050c6e8aae679323)

---

## ✅ Phase 0: Audit & Five-File Specification

Goal: Complete an evidence-based codebase and live plugin-contract audit and freeze all five project documents and JSON contracts.

- [x] Inspect retained attempt (`resume-c47ef542-cf49-4ee0-9913-cd35afa89ef3.events.jsonl`) and verify clean git branch (`meta-harness/route-mxd41zz9-7c247765-1-agy`, commit `0da57168c5e3ca469d2d246c050c6e8aae679323`)
- [x] Audit all existing `composable-cli` modules (`cli.mjs`, `plugin.json`, `package.json`, `DESIGN.md`, `ui/home.js`, `ui/DESIGN.md`, `skills/composable-cli/SKILL.md`, `schemas/cli_command.schema.json`, `src/*.mjs`)
- [x] Verify live CLI contracts for reused plugins (`composable-cli`, `meta-harness`, `automations`, `decision`, `project-manager`, `skill-manager`, `openwiki`, `operator-alerts`, `code-quality`, `git`, `auth`, `ssss`, and Lesson Review `command_gaps`)
- [x] Run baseline `npm test` and `npm run validate` and record exact results and failure causes
- [x] Complete [TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md](TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md) with `Audit Status: Complete`
- [x] Create [TR_PLUGIN_COMPOSABLE_CLI_MASTER_PRD.md](TR_PLUGIN_COMPOSABLE_CLI_MASTER_PRD.md)
- [x] Create [TR_PLUGIN_COMPOSABLE_CLI_MASTER_ARCHITECTURE.md](TR_PLUGIN_COMPOSABLE_CLI_MASTER_ARCHITECTURE.md) with exact schemas and JSON contracts for all 5 deliverables
- [x] Create [TR_PLUGIN_COMPOSABLE_CLI_MASTER_DEVELOPMENT_PLAN.md](TR_PLUGIN_COMPOSABLE_CLI_MASTER_DEVELOPMENT_PLAN.md)
- [x] Create this tracker and verify five-file suite via `check-audit.mjs`

## ⏳ Phase 1: P0/P1 Audit Fixes & SSSS Schema Foundation

Goal: Close baseline defects (`A-006`–`A-012`) and register the four new `tenant_private` SSSS primitives.

- [ ] (`A-007`, P1) Fix upstream `total-recall/scaffold/.agent/skills/total-recall/plugins/mesh/src/core/config.mjs:3` TDZ (`Cannot access 'googleApiKey' before initialization` — already fixed via lazy `Proxy` in installed `tr-plugin-mesh`, still unfixed in `total-recall-brain@3.52.20`, `3.52.22`, and `total-recall` `main` `38299f44`), publish fixed `total-recall-brain`, bump `devDependencies.total-recall-brain`, and verify clean `npm test`
- [ ] (`A-006`, P1) Persist `last_test` and `last_test_ok` on `cli_command` SSSS documents in `cli.mjs#test`
- [ ] (`A-008`, P2) Support `TR_PLUGIN_INVOKED_AS` in `src/native-command.mjs` before falling back to `/bin/ps` on macOS
- [ ] (`A-009`, P2) Read plugin version from `plugin.json` in `cli.mjs:115` instead of hardcoded `v0.2.0`
- [ ] (`A-012`, P2) Replace `Function()` regex evaluation in `src/compose.mjs:61-66` with direct `mod.meta` read
- [ ] (`A-011`, P3) Remove stale `ui/DESIGN.md` ("Pipe Dream") that conflicts with root `DESIGN.md` ("CmdSmith")
- [ ] (`A-002`, `A-003`, P0) Add JSON schemas (`schemas/cli_curation_context.schema.json`, `schemas/cli_curation_run.schema.json`, `schemas/cli_change_record.schema.json`, `schemas/cli_benchmark_record.schema.json`) and register all four `tenant_private` primitives in `src/ssss-documents.mjs` (`version: "2.0.0"`)

## ⏳ Phase 2A: Scoped Curation Contexts & Auditable Changelog Engine (Backend — Parallel)

Goal: Implement per-plugin/per-repo curation contexts (`A-002`) and git-like version/diff changelogs (`A-001`).

- [ ] (`A-002`, P0) Implement `src/curation-context.mjs` (`upsertContext`, `getContext`, `listContexts`, `discoverTargets` across plugins and registered repos)
- [ ] (`A-002`, P0) Wire `composable-cli curation contexts [--kind plugin|repo] [--missing] [--json]` and `composable-cli curation init --target <id> [--json]` in `cli.mjs`
- [ ] (`A-001`, P0) Implement `src/changelog.mjs` with pure-JS unified diff generator, `diff_stats`, and append-only `cli_change_record` writer
- [ ] (`A-001`, P0) Wire `appendChangeRecord` into `create`, `update`, `remove`, `rollback`, and `promote` in `cli.mjs`, enrich `history --json`, and add `changelog --json`
- [ ] Add unit and integration tests (`test/curation-context.test.mjs`, `test/changelog.test.mjs`)

## ⏳ Phase 2B: CmdSmith Home UI Extensions (UI — Parallel)

Goal: Extend `<tr-composable-cli-home>` (`ui/home.js`) and `ui/chunks/` against frozen Section 2 JSON contracts (`A-013`).

- [ ] (`A-013`, P1) Add token-only tabbed views in `ui/home.js` for Commands (enhanced with `last_test_ok` and diff viewer), Curation Contexts, Changelog, Benchmarks, and Mesh & Schedules
- [ ] (`A-013`, P1) Ensure every panel renders `"Unavailable: <reason>"` on error and uses root `DESIGN.md` tokens exclusively
- [ ] Add operation chunks (`ui/chunks/curation.md`, `ui/chunks/changelog.md`, `ui/chunks/benchmark.md`, `ui/chunks/mesh-sync.md`)
- [ ] Add DOM and degraded-state tests in `test/ui-home.test.mjs` and verify `test/ui-chunks.test.mjs`

## ⏳ Phase 3: 6-Part Autonomous CLI Curation Lifecycle & Lesson Review Intake

Goal: Implement Lesson Review `command_gaps` intake (`A-004`) and the 6-part autonomous curator (`A-002`).

- [ ] (`A-004`, P1) Implement `src/curation-intake.mjs` and `composable-cli curation ingest-gaps --stdin --json` consuming Lesson Review `command_gaps`
- [ ] (`A-002`, P0) Implement `src/curator.mjs` 6-part lifecycle (`create`, `improve`, `deduplicate`, `prune`, `promote`, `test-sync`) using `decision`, `meta-harness` (never pinning harness/model), `code-quality`, and `operator-alerts`
- [ ] (`A-002`, P0) Persist `cli_curation_run` SSSS records and wire `composable-cli curation run [--context <id> | --all-contexts] [--stage <stage>] [--dry-run] [--json]`
- [ ] Add `test/curator.test.mjs` covering dry-run, all 6 stages, confidence-gate abstentions, and alert dispatch on failure

## ⏳ Phase 4: Before/After Benchmarks, Automatic Mesh Sync & `tr-plugin-automations`

Goal: Implement reproducible before/after benchmarks (`A-003`), automatic mesh sync/reload (`A-001`), and `tr-plugin-automations` schedules (`A-005`).

- [ ] (`A-003`, P0) Implement `src/benchmark.mjs` (`benchmark run`, `benchmark list`, `benchmark sweep`, `benchmark share`) persisting `cli_benchmark_record` with p50/p95, steps, tokens, success rate, deltas, and `repro_command`
- [ ] (`A-001`, `A-003`, P0) Extend `src/release.mjs` to `composable-cli-commands/2` (backward-compatible with v1) carrying changelogs and shared benchmarks
- [ ] (`A-001`, P0) Implement `src/mesh-sync.mjs` and `composable-cli mesh-sync [--reconcile] [--status] [--json]` with automatic post-mutation sync + reload on reachable online nodes and `operator-alerts` notification on failure
- [ ] (`A-005`, P1) Declare `curation`, `changelog`, `benchmark`, `mesh-sync` subcommands and `tasks` array (`curation-cycle`, `benchmark-verify`, `mesh-sync-reconcile`) in `plugin.json`
- [ ] (`A-010`, P2) Reconcile `skills/composable-cli/SKILL.md` (remove nonexistent `upgrade`, document all new curation/changelog/benchmark/mesh-sync verbs)
- [ ] Add `test/benchmark.test.mjs` and `test/mesh-sync.test.mjs`

## ⏳ Phase 5: End-to-End Verification & Release Readiness

Goal: Prove 100% green tests, SSSS conformance, live `tr-plugin-automations` placement, and end-to-end curation execution on `macmini.mesh.ultrachat.app`.

- [ ] Run full `npm test` on `macmini.mesh.ultrachat.app` and verify 100% pass (zero failures, zero skips)
- [ ] Run `npm run validate` (`ssss conformance --engine`) and verify 100% pass including CLI smoke check
- [ ] Run `total-recall code-quality plugin-check` and `total-recall plugin-manager audit-skills` with zero errors
- [ ] Verify `total-recall automations list --source plugin-tasks --json` lists `curation-cycle`, `benchmark-verify`, and `mesh-sync-reconcile` and verify `automations place`
- [ ] Execute live `composable-cli curation run --dry-run --json`, `changelog --json`, `benchmark list --json`, and `mesh-sync --status --json` and record observed evidence
- [ ] Refresh OpenWiki (`total-recall openwiki refresh`) and move project folder to `docs/projects/completed/TR_PLUGIN_COMPOSABLE_CLI_MASTER/` upon owner sign-off

---

## Verification Log

- 2026-12-07: `total-recall git status` & `total-recall git rev-parse HEAD` — clean working tree on branch `meta-harness/route-mxd41zz9-7c247765-1-agy`, commit `0da57168c5e3ca469d2d246c050c6e8aae679323`.
- 2026-12-07: `npm test` (sandboxed) — 86 pass / 12 fail (exit 1); unsandboxed targeted re-run `node --test test/native-command-compatibility.test.mjs test/resolve-store.test.mjs` — 25 pass / 1 fail (exit 1), isolating 11 sandbox `/bin/ps` failures (`A-008`) and 1 real upstream `total-recall-brain@3.52.20` failure (`A-007`).
- 2026-12-07: `npm run validate` (sandboxed) — all SSSS conformance sections passed (24 fixtures, 12 runtime, 8 regression, 9 asset pointer, 7 extension registry, 12 semantic, 128 kernel/adapter/UI, 42 bundle/provisioning); final CLI smoke failed under sandbox (`EPERM 127.0.0.1:56306`).
- 2026-12-07: `total-recall composable-cli library --json` + plugin `--help` + `total-recall mesh nodes --json` — verified live contracts for all 13 reused plugins and Lesson Review `command_gaps` (`post-mortem.mjs:71,336-376`).

## Action Log

| Timestamp (UTC) | Agent | Action / files or commands | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2026-12-07T10:13:00Z | Antigravity (Metaharness worker) | Read `project-management/SKILL.md`, `resume-c47ef542-cf49-4ee0-9913-cd35afa89ef3.events.jsonl`, and ran `total-recall git status` | Confirmed retained attempt made no edits; branch `meta-harness/route-mxd41zz9-7c247765-1-agy` is clean at `0da57168c5e3ca469d2d246c050c6e8aae679323` | `events.jsonl` lines 1–24; `total-recall git status` exit 0 |
| 2026-12-07T10:14:30Z | Antigravity (Metaharness worker) | Read full codebase: `package.json`, `plugin.json`, `cli.mjs`, `DESIGN.md`, `ui/DESIGN.md`, `ui/home.js`, `skills/composable-cli/SKILL.md`, `schemas/cli_command.schema.json`, `CLAUDE.md`, all 17 `src/*.mjs` files, and `node_modules/total-recall-brain/src/core/post-mortem.mjs` (lines 60–115, 245–380) | Completed full inventory and identified findings `A-001` through `A-013` | File reads verified with `path:line` citations in Audit |
| 2026-12-07T10:15:35Z | Antigravity (Metaharness worker) | Ran baseline `npm test` (sandboxed) and `npm run validate` (sandboxed) | `npm test`: 86 pass / 12 fail (exit 1); `npm run validate`: all SSSS suites passed, CLI smoke blocked by sandbox loopback (`EPERM`) | Task logs `task-47`, `task-53` |
| 2026-12-07T10:17:44Z | Antigravity (Metaharness worker) | Re-ran failing tests unsandboxed (`node --test test/native-command-compatibility.test.mjs test/resolve-store.test.mjs`) | 25 pass / 1 fail (exit 1); confirmed `native-command-compatibility.test.mjs` passes 100% unsandboxed (`A-008`) and `resolve-store.test.mjs:54` fails on upstream `googleApiKey` TDZ (`A-007`) | Task log `task-57` |
| 2026-12-07T10:18:47Z | Antigravity (Metaharness worker) | Verified live plugin contracts via `total-recall composable-cli status --json`, `library --json`, `lessons --help`, `meta-harness orchestrate --help`, `automations schedule --help`, `decision run --help`, `project-manager status --help`, `skill-manager lesson-apply --help`, `openwiki status --help`, `alerts send --help`, `mesh nodes --json` | Verified all 13 plugin contracts and enrolled mesh nodes (`macmini.mesh.ultrachat.app`, `cloud.mesh.ultrachat.app`, `gregs-macbook-pro.mesh.ultrachat.app`) | Command outputs exit 0; `steps/56/output.txt` |
| 2026-12-07T10:21:00Z | Antigravity (Metaharness worker) | Created `TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md` (Phase 1) and ran `check-audit.mjs` | Audit complete (`Audit Status: Complete`, commit `0da57168c5e3ca469d2d246c050c6e8aae679323`, 13 findings `A-001`–`A-013`) | `TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md` |
| 2026-12-07T10:23:00Z | Antigravity (Metaharness worker) | Created `TR_PLUGIN_COMPOSABLE_CLI_MASTER_PRD.md`, `TR_PLUGIN_COMPOSABLE_CLI_MASTER_ARCHITECTURE.md`, `TR_PLUGIN_COMPOSABLE_CLI_MASTER_DEVELOPMENT_PLAN.md`, and `TR_PLUGIN_COMPOSABLE_CLI_MASTER_PROJECT_TRACKER.md` in sequence | All 5 project documents created with exact schemas and frozen JSON contracts for all 5 deliverables | Files written under `docs/projects/in-progress/TR_PLUGIN_COMPOSABLE_CLI_MASTER/` |
| 2026-12-07T10:24:30Z | Antigravity (Metaharness worker) | Ran `node .../check-audit.mjs docs/projects` and `total-recall git status` | `TR_PLUGIN_COMPOSABLE_CLI_MASTER` passed audit validation (`ok in-progress/TR_PLUGIN_COMPOSABLE_CLI_MASTER`); working tree contains only the new five-file project folder (uncommitted as instructed) | `check-audit.mjs` output; `total-recall git status` exit 0 |
| 2026-12-07T10:36:30Z | Antigravity (Metaharness worker) | Resumed saved branch `meta-harness/route-mxd41zz9-7c247765-1-agy` (`a929e4454c456e7e72313f2243ccfd9f49d6d304`) after prior `code-quality` lock contention (exit 3); verified all 5 project docs, fixed 4 stale temporary-worktree links in tracker to relative links, and re-ran `check-audit.mjs` and `total-recall code-quality plugin-check` | `ok in-progress/TR_PLUGIN_COMPOSABLE_CLI_MASTER`; `Plugin check passed.`; all 5 deliverables verified complete | `check-audit.mjs`, `total-recall code-quality plugin-check`, `total-recall git diff` |
| 2026-12-07T12:48:00Z | Antigravity (Metaharness worker) | Resumed saved branch `meta-harness/route-mxd6keb1-b36bbf77-1-agy` (`1d078c1930b9f13e850fdb2897b7c49298f93650`) after landing `code-quality --tier full` failure on `test`; verified all 5 master docs pass `check-audit.mjs` and `plugin-check`; isolated exact upstream root cause of `A-007` to `scaffold/.agent/skills/total-recall/plugins/mesh/src/core/config.mjs:3` circular ESM TDZ (reproduced on `3.52.20`, `3.52.22`, and `total-recall` `main` `38299f44`, already fixed in installed `tr-plugin-mesh`); updated `A-007` in Audit and Tracker | All 5 docs verified complete; `ssss-validate` and `plugin-compliance` pass; `test` blocked solely by upstream `total-recall-brain` scaffold `mesh` TDZ (`A-007`, `/Users/gregoryiteen/github/total-recall` has unrelated uncommitted work and worker cannot submit Metaharness jobs) | `total-recall code-quality-check --tier full --only test` (exit 2, 1 error), `HOME=/tmp/empty-test-home node .../bin/total-recall.mjs nonexistent-test-cmd-xyz` (exit 1), `check-audit.mjs` (exit 0), `total-recall code-quality plugin-check` (exit 0) |
