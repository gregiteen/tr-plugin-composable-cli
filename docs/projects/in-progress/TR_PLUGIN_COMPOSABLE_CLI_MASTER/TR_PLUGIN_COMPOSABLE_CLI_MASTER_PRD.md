# TR_PLUGIN_COMPOSABLE_CLI_MASTER — PRD

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity (Metaharness worker)
> **Date**: 2026-12-07
> **Based on audit**: TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md (Complete, 0da57168c5e3ca469d2d246c050c6e8aae679323)

---

## 1. Problem Statement & Objectives

`tr-plugin-composable-cli` (`v0.4.4`, branded **CmdSmith**) provides a solid SSSS-backed command store for creating, versioning, testing, promoting, and bundling composed CLI commands. However, the completed audit (`TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md`) identified critical gaps (`A-001` through `A-013`) that prevent `composable-cli` from acting as the autonomous CLI Curator across every Total Recall plugin (`tr-plugin-*`) and active repository:

1. **No scoped curation contexts**: Plugins and active repositories have no isolated CLI curation context linking their canonical identity, Lesson Review `command_gaps` intake, curation policy, and peer curators (`A-002`, `A-004`).
2. **No 6-part autonomous CLI curation lifecycle**: There is no automated workflow to create, improve, deduplicate, prune, promote, and test/sync commands continuously (`A-002`).
3. **No auditable change records, git-like changelogs, or before/after benchmarks**: Mutations overwrite snapshots without structured diffs, provenance, or reproducible efficiency benchmarks shared across the mesh (`A-001`, `A-003`).
4. **No `tr-plugin-automations` schedules**: `plugin.json` declares zero scheduled tasks, so recurring curation, benchmarking, and mesh synchronization cannot be placed or run on enrolled daemon nodes (`A-005`).
5. **Incomplete CmdSmith Home UI**: `ui/home.js` exposes only basic command CRUD/test/rollback and lacks data contracts and views for curation contexts, runs, changelogs/diffs, benchmarks, and mesh sync state (`A-013`).
6. **Baseline and hygiene defects**: `composable-cli test` does not update `last_test`/`last_test_ok` (`A-006`); `test/resolve-store.test.mjs` hits an upstream `total-recall-brain@3.52.20` initialization error (`A-007`); `cli.mjs:115` prints stale `v0.2.0` (`A-009`); `SKILL.md` documents nonexistent `upgrade` (`A-010`); `ui/DESIGN.md` conflicts with `DESIGN.md` (`A-011`); `src/compose.mjs` uses `Function()` instead of `mod.meta` (`A-012`).

**Objective**: Deliver an autonomous, auditable, benchmark-verified CLI curation platform inside `tr-plugin-composable-cli` with frozen JSON contracts so backend modules and CmdSmith Home UI can be implemented in parallel and verified cleanly across the Total Recall mesh.

## 2. Users & Stakeholders

- **Operator (Greg)**: Reviews curation health, benchmark deltas, change records, and promotion approvals in CmdSmith Home or via CLI; configures `tr-plugin-automations` placement without manual cron.
- **Autonomous Agents & Lesson Review**: Discover existing verbs via `composable-cli library`, register new scripts from first run, feed `command_gaps` from session transcripts, and execute curation cycles through Metaharness without pinning harnesses or models.
- **Plugin & Repository Maintainers**: Rely on per-plugin (`tr-plugin-*`) and per-repo scoped curation contexts that integrate with the full 6-curator suite (CLI Curator, Skill Curator, Rule/Memory Curator, Project Coordinator, Docs Curator, and Failure/Alert Curator).

## 3. Functional Requirements

### FR-1: Per-Plugin (`tr-plugin-*`) and Per-Repo Scoped Curation Contexts (`A-002`, `A-004`)
- Every installed `tr-plugin-*` plugin and every registered active repository MUST be representable as an isolated `cli_curation_context` SSSS document (`portability: tenant_private`).
- Each context MUST bind a canonical `target_id` (`plugin:<plugin-id>` or `repo:<canonical-project-identity>`), `target_kind` (`plugin` | `repo`), `scope` (`project` | `group` | `global`), `repo_path` or `plugin_dir`, curation policy thresholds (dedupe similarity, prune inactivity window, benchmark regression floor, auto-promote eligibility), and peer curation-suite links (`skill-manager`, `project-manager`, `openwiki`, `operator-alerts`, `code-quality`, Lesson Review).
- Context discovery (`composable-cli curation contexts --json`) MUST enumerate all registered repos (`total-recall git fleet` / brain registry) and installed plugins (`composable-cli library --json`), flagging any active plugin or repo missing a curation context.

### FR-2: 6-Part Autonomous CLI Curation Lifecycle (`A-002`, `A-004`, `A-006`)
- `composable-cli` MUST implement an autonomous, idempotent 6-stage lifecycle executable per context via `composable-cli curation run --context <id> [--stage <stage>] [--dry-run] [--json]`:
  1. **Create (Discover & Register)**: Ingest Lesson Review `command_gaps` (`name`, `description`, `evidence`), filter out existing/built-in commands, and register or dispatch command creation via Metaharness (`total-recall meta-harness orchestrate ... --execute --wait --json`, never pinning harness or model).
  2. **Improve**: Detect stale, failing (`last_test_ok: false`), legacy v1, or poorly described commands; update descriptions, v2 contracts, tests, and risk metadata.
  3. **Deduplicate**: Compare commands within and across scopes (project/group/global) and against installed plugin operations (`library --json`); classify duplicates via `total-recall decision run` (typed decision with confidence gate) and merge or alias redundant commands.
  4. **Prune**: Identify unused, shadowed, or obsolete commands; gate via `total-recall decision run` (confidence >= `0.85`); soft-archive with full history and changelog entry before any destructive removal.
  5. **Promote**: Identify stable, tested (`last_test_ok: true`), `read`/`write` commands belonging to a `tr-plugin-*` target; promote into the owning plugin via `composable-cli promote` and verify via `total-recall code-quality plugin-check`.
  6. **Test & Sync**: Run `composable-cli test` (persisting `last_test` and `last_test_ok` on the `cli_command` SSSS document), trigger host instruction/preflight recompilation (`compileCommandMutation`), build a SHA-256 release bundle, and sync + reload across all reachable mesh nodes.
- Every run MUST persist a `cli_curation_run` SSSS record capturing per-stage counts, actions taken, Metaharness job IDs (if any), `decision` record IDs, and pass/fail evidence.

### FR-3: Auditable Change Records, Versioned Changelogs & Before/After Benchmarks (`A-001`, `A-003`)
- Every CLI mutation (`create`, `update`, `remove`, `rollback`, `promote`, `prune-archive`) MUST append an immutable `cli_change_record` SSSS document containing:
  - `change_id`, `command_name`, `scope`, `context_id`, `operation`, `from_version`, `to_version`, `before_sha256`, `after_sha256`, `unified_diff`, `reason`, `source_evidence` (e.g., Lesson Review session ref or operator request), `validation` (`test_ok`, `exit_code`, `compile_ok`), `outcome`, `actor`, `node_id`, and `timestamp`.
- `composable-cli history <name> --json` and `composable-cli changelog [<name>] [--context <id>] [--diff] [--json]` MUST return git-like version/diff history with backward compatibility for existing `versions: number[]` consumers.
- Before and after every material curation change (create, improve, deduplicate, promote), the curator MUST run a reproducible benchmark workload via `composable-cli benchmark run --context <id> --command <name> --phase before|after --workload <id> --json` and persist a `cli_benchmark_record` SSSS document containing:
  - `benchmark_id`, `context_id`, `command_name`, `command_version`, `node_id`, `method`, `workload_id`, `sample_size`, `before_metrics` (`duration_ms_p50`, `duration_ms_p95`, `steps_count`, `token_estimate`, `success_rate`), `after_metrics`, `delta` (percentage and absolute improvements), `repro_command`, and `shared_nodes`.
- Verified benchmark records and reusable workload definitions MUST be shareable across enrolled mesh nodes via `composable-cli benchmark share --id <benchmark-id> [--json]` and included in mesh sync bundles.

### FR-4: Automatic Surface Recompilation & Mesh Sync / Reload (`A-001`)
- Every `create`, `update`, `remove`, `rollback`, and `promote` MUST automatically recompile Total Recall context/instruction surfaces and preflight CLI indexes (`src/compile.mjs`) and emit a new release bundle (`src/release.mjs`).
- Reachable enrolled mesh nodes (`total-recall mesh nodes --json` where `online: true`) MUST receive verified SHA-256 bundle sync and trigger command-surface reload without manual intervention; unreachable nodes MUST be recorded as `pending_sync` and caught up automatically by the scheduled reconciliation task.
- Sync failures MUST be reported via `total-recall alerts send` when retries exhaust, never silently ignored.

### FR-5: `tr-plugin-automations` Scheduled Task Configuration (`A-005`)
- `plugin.json` MUST declare a `tasks` array compatible with `tr-plugin-automations` for:
  1. `curation-cycle`: Periodic 6-part autonomous CLI curation across active contexts (`placement: "selected-node"`).
  2. `benchmark-verify`: Scheduled before/after regression benchmark sweep (`placement: "selected-node"`).
  3. `mesh-sync-reconcile`: Periodic mesh bundle sync and reload reconciliation for recovering nodes (`placement: "selected-node"`).
- All schedules MUST be manageable via `total-recall automations place composable-cli --node <host>`, `total-recall automations schedule`, `total-recall automations run`, and `total-recall automations status`. No cron, `launchd`, or harness-native schedulers may be created.

### FR-6: CmdSmith Home UI (`ui/home.js`) Extensions (`A-011`, `A-013`)
- `<tr-composable-cli-home>` MUST remain a self-contained Web Component styled exclusively via root `DESIGN.md` tokens (`--color-*`, `--spacing-*`, `--radius-*`, `--typography-*`), with zero hardcoded colors or placeholder numbers.
- CmdSmith Home MUST render five integrated views backed by frozen CLI `--json` contracts:
  1. **Commands** (existing list + inspector, enhanced with `last_test_ok` badge, unified diff viewer in History, and Promote action).
  2. **Curation Contexts** (per-plugin and per-repo cards showing coverage, pending `command_gaps`, last 6-part run status, and on-demand "Run curation" trigger).
  3. **Changelog** (filterable auditable change stream with expandable git-like unified diffs and validation badges).
  4. **Benchmarks** (before/after efficiency metric cards, sample size, node provenance, delta badges, and mesh-shared status).
  5. **Mesh & Schedules** (enrolled node sync/reload matrix and `tr-plugin-automations` task placement/last-run status).
- Every panel MUST show `"Unavailable: <reason>"` when the host or underlying CLI operation fails.

### FR-7: Audit Finding Remediations (`A-006` through `A-012`)
- Persist `last_test` and `last_test_ok` to `cli_command` SSSS docs on `composable-cli test` (`A-006`).
- Resolve baseline `test/resolve-store.test.mjs` failure against `total-recall-brain` (`A-007`).
- Support `TR_PLUGIN_INVOKED_AS` in `src/native-command.mjs` before falling back to `/bin/ps` (`A-008`).
- Read version from `plugin.json` in `cli.mjs:115` (`A-009`).
- Reconcile `skills/composable-cli/SKILL.md` to remove nonexistent `upgrade` and document curation/changelog/benchmark verbs (`A-010`).
- Remove conflicting `ui/DESIGN.md` (`A-011`).
- Replace `Function()` metadata parsing in `src/compose.mjs:61-66` with `mod.meta` (`A-012`).

## 4. Non-Functional Requirements

- **SSSS Conformance**: All new document primitives (`cli_curation_context`, `cli_curation_run`, `cli_change_record`, `cli_benchmark_record`) MUST register in `src/ssss-documents.mjs` with `portability: 'tenant_private'`, pass `npm run validate` (`ssss conformance --engine`), and keep `vault/` sale exports free of tenant data.
- **No Harness/Model Pinning**: Curation orchestration calls to `total-recall meta-harness orchestrate` MUST NOT pass `--agent`, `--model`, or hardcoded harness flags.
- **Configuration Over Hardcoding**: Node placements, thresholds, and schedules MUST come from SSSS configuration or `plugin.json` defaults, never hardcoded hostnames or device names.
- **Atomic & Leased Writes**: All store mutations MUST hold `withCommandStoreLease` and use `atomicStoreWrite` + `assertStoreWrite`.
- **Parallel Implementability**: Backend CLI modules and CmdSmith Home UI MUST share frozen JSON schemas documented in `TR_PLUGIN_COMPOSABLE_CLI_MASTER_ARCHITECTURE.md` so both streams can be implemented and unit-tested concurrently.

## 5. Out of Scope

- Replacing Total Recall's core `post-mortem.mjs` LLM prompt or modifying other plugins' internal source code (unless fixing `A-007` at its source in `total-recall-brain`).
- Introducing any non-Total-Recall scheduler (`cron`, `launchd`, or Codex automations).
- Hardcoding paid LLM API keys or bypassing `tr-plugin-auth` / `tr-plugin-decision`.

## 6. Success Metrics & Acceptance Criteria

1. `npm test` passes 100% on `macmini.mesh.ultrachat.app` with zero skipped or failing tests, covering all 5 contract areas.
2. `npm run validate` (`ssss conformance --engine`) passes 100% including all new SSSS primitives.
3. Every installed `tr-plugin-*` plugin and active registered repo can be initialized as a scoped `cli_curation_context` and inspected via `composable-cli curation contexts --json`.
4. A full 6-part curation dry-run and live run produces a valid `cli_curation_run`, at least one `cli_change_record` with a unified diff, and a reproducible before/after `cli_benchmark_record`.
5. `total-recall automations list --source plugin-tasks --json` surfaces `composable-cli`'s declared tasks and supports `automations place`.
6. CmdSmith Home (`ui/home.js`) passes token-only conformance tests (`test/ui-chunks.test.mjs`) and DOM contract tests against all 5 frozen JSON payloads, including degraded `"Unavailable"` states.
