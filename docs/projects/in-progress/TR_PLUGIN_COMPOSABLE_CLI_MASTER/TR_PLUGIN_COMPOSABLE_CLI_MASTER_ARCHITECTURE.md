# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Architecture

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity (Metaharness worker)
> **Date**: 2026-12-07
> **Based on audit**: TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md (Complete, 0da57168c5e3ca469d2d246c050c6e8aae679323)

---

## 1. System Overview & Module Boundaries

`tr-plugin-composable-cli` (**CmdSmith**) extends its existing SSSS-backed command store (`<globalBrain>/plugin-state/composable-cli/commands`) with five cohesive domains while preserving full backward compatibility for existing `cli_command` records and native `total-recall command` alias behavior.

```mermaid
flowchart LR
  LR["Lesson Review (command_gaps)"] --> INTAKE["src/curation-intake.mjs"]
  AUTO["tr-plugin-automations (plugin.json tasks)"] --> CUR["src/curator.mjs (6-Part Lifecycle)"]
  INTAKE --> CUR
  CUR --> CTX["src/curation-context.mjs (per-plugin & per-repo)"]
  CUR --> DEC["tr-plugin-decision (typed gates)"]
  CUR --> MH["tr-plugin-meta-harness (orchestrate, no pinning)"]
  CUR --> CQ["tr-plugin-code-quality (plugin-check / gate)"]
  CUR --> REG["src/registry.mjs + src/changelog.mjs"]
  CUR --> BENCH["src/benchmark.mjs (before/after)"]
  REG --> COMP["src/compile.mjs (surfaces & preflight)"]
  REG --> REL["src/release.mjs + src/mesh-sync.mjs"]
  BENCH --> REL
  REL --> ALERTS["tr-plugin-operator-alerts (failure alerts)"]
  REL --> MESH["Enrolled Mesh Nodes (sync & reload)"]
  UI["CmdSmith Home (ui/home.js)"] --> CLI["cli.mjs (--json contracts)"]
  CLI --> CTX
  CLI --> CUR
  CLI --> REG
  CLI --> BENCH
  CLI --> REL
```

### Module Map (Existing + Planned)
- `src/ssss-documents.mjs`: Registers SSSS extension `composable-cli` (`version: "2.0.0"`) with five `tenant_private` document primitives: `cli_command`, `cli_curation_context`, `cli_curation_run`, `cli_change_record`, and `cli_benchmark_record`.
- `src/curation-context.mjs` *(new)*: CRUD, discovery, and validation of per-plugin (`tr-plugin-*`) and per-repo scoped curation contexts.
- `src/curation-intake.mjs` *(new)*: Reads Lesson Review `command_gaps` receipts and queues normalized gap candidates into their owning `cli_curation_context`.
- `src/curator.mjs` *(new)*: Orchestrates the 6-part autonomous curation lifecycle (`create`, `improve`, `deduplicate`, `prune`, `promote`, `test-sync`) using `decision`, `meta-harness` (never pinning harness/model), `code-quality`, and `operator-alerts`.
- `src/changelog.mjs` *(new)*: Generates git-like unified diffs, appends immutable `cli_change_record` SSSS documents on every mutation, and serves `changelog` and enriched `history` queries.
- `src/benchmark.mjs` *(new)*: Executes reproducible before/after command workloads, computes p50/p95 latency, step count, token estimates, and success-rate deltas, persists `cli_benchmark_record`, and exports shareable benchmark receipts across the mesh.
- `src/mesh-sync.mjs` *(new)*: Extends `src/release.mjs` (`composable-cli-commands/2` bundle format including benchmarks and changelogs) to push verified SHA-256 bundles to reachable online mesh nodes, trigger surface reload, and track per-node sync status.
- `ui/home.js` *(extended)*: CmdSmith Home Web Component consuming frozen CLI `--json` contracts using root `DESIGN.md` tokens only.

### On-Disk Store Layout (Under `storeRoot()`)
```text
<storeRoot>/
├── global/                          # Global commands (.mjs, .md, .test.mjs, .history/)
├── project-<sha256_16>/             # Repo-scoped commands
├── group-<groupId>/                 # Group-scoped commands
├── curation/
│   ├── contexts/<context_id>.md     # SSSS cli_curation_context
│   ├── runs/<run_id>.md             # SSSS cli_curation_run (append-only)
│   └── gaps/<context_id>.json       # Normalized Lesson Review command_gaps queue
├── changelog/
│   └── <YYYY-MM>/<change_id>.md     # SSSS cli_change_record (append-only)
├── benchmarks/
│   ├── workloads/<workload_id>.json # Reusable workload definitions
│   └── records/<benchmark_id>.md    # SSSS cli_benchmark_record (append-only)
├── mesh/
│   └── sync-state.json              # Per-node last synced bundle_sha256 & reload status
├── releases/
│   └── commands.bundle.json         # Latest signed SHA-256 bundle (format v2)
├── released -> .release-<uuid>/     # Atomic read-only synced generation
└── .leases/                         # SSSS FileLeaseStore
```

---

## 2. Exact Schemas & JSON Contracts

### Contract 1: Per-Plugin (`tr-plugin-*`) and Per-Repo Scoped Curation Contexts

#### SSSS Primitive: `cli_curation_context` (`schemas/cli_curation_context.schema.json`)
- `family: "capability"`, `append_only: false`, `portability: "tenant_private"`, `immutable_fields: ["id", "context_id", "target_kind", "target_id"]`.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://github.com/gregiteen/tr-plugin-composable-cli/schemas/cli_curation_context.schema.json",
  "title": "CLI Curation Context",
  "type": "object",
  "required": [
    "type", "id", "context_id", "target_kind", "target_id",
    "display_name", "scope", "enabled", "policy", "created", "updated"
  ],
  "additionalProperties": false,
  "properties": {
    "type": { "type": "string", "const": "cli_curation_context" },
    "id": { "type": "string", "format": "uuid" },
    "context_id": {
      "type": "string",
      "pattern": "^(plugin|repo):[a-z0-9][a-z0-9._:/-]{1,160}$",
      "description": "Stable scoped key, e.g. plugin:tr-plugin-composable-cli or repo:github.com/gregiteen/tr-plugin-composable-cli"
    },
    "target_kind": { "type": "string", "enum": ["plugin", "repo"] },
    "target_id": { "type": "string", "minLength": 1 },
    "plugin_id": { "type": "string", "pattern": "^[a-z][a-z0-9-]{0,63}$" },
    "repo_identity": { "type": "string", "minLength": 1 },
    "workspace_path": { "type": "string", "minLength": 1 },
    "display_name": { "type": "string", "minLength": 1 },
    "scope": { "type": "string", "enum": ["project", "group", "global"] },
    "group": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$" },
    "enabled": { "type": "boolean" },
    "policy": {
      "type": "object",
      "required": [
        "auto_create_from_gaps",
        "auto_improve",
        "dedupe_confidence_min",
        "prune_confidence_min",
        "prune_inactive_days",
        "auto_promote",
        "benchmark_before_after",
        "max_regression_pct",
        "auto_mesh_sync"
      ],
      "additionalProperties": false,
      "properties": {
        "auto_create_from_gaps": { "type": "boolean", "default": true },
        "auto_improve": { "type": "boolean", "default": true },
        "dedupe_confidence_min": { "type": "number", "minimum": 0.5, "maximum": 1.0, "default": 0.85 },
        "prune_confidence_min": { "type": "number", "minimum": 0.5, "maximum": 1.0, "default": 0.85 },
        "prune_inactive_days": { "type": "integer", "minimum": 1, "default": 30 },
        "auto_promote": { "type": "boolean", "default": false },
        "benchmark_before_after": { "type": "boolean", "default": true },
        "max_regression_pct": { "type": "number", "minimum": 0, "default": 10 },
        "auto_mesh_sync": { "type": "boolean", "default": true }
      }
    },
    "curation_suite": {
      "type": "object",
      "description": "Peer curator bindings for this plugin or repository",
      "additionalProperties": false,
      "properties": {
        "cli_curator": { "type": "string", "const": "composable-cli" },
        "skill_curator": { "type": "string", "default": "skill-manager" },
        "rule_curator": { "type": "string", "default": "lessons" },
        "project_coordinator": { "type": "string", "default": "project-manager" },
        "docs_curator": { "type": "string", "default": "openwiki" },
        "failure_curator": { "type": "string", "default": "operator-alerts" }
      }
    },
    "last_run_id": { "type": ["string", "null"] },
    "last_run_at": { "type": ["string", "null"], "format": "date-time" },
    "last_run_status": { "type": ["string", "null"], "enum": ["ok", "partial", "failed", "skipped", null] },
    "created": { "type": "string", "format": "date-time" },
    "updated": { "type": "string", "format": "date-time" }
  }
}
```

#### CLI Contract: `composable-cli curation contexts [--kind plugin|repo] [--missing] [--json]`
```json
{
  "ok": true,
  "contexts": [
    {
      "context_id": "plugin:tr-plugin-composable-cli",
      "target_kind": "plugin",
      "target_id": "composable-cli",
      "display_name": "Composable CLI (tr-plugin-composable-cli)",
      "scope": "project",
      "enabled": true,
      "command_count": 17,
      "pending_gaps": 2,
      "failing_tests": 0,
      "last_run_id": "run-20261207-001",
      "last_run_at": "2026-12-07T09:00:00.000Z",
      "last_run_status": "ok",
      "last_benchmark_delta_pct": -28.4
    }
  ],
  "missing_targets": [
    {
      "target_kind": "repo",
      "target_id": "github.com/gregiteen/example-repo",
      "workspace_path": "/Users/gregoryiteen/github/example-repo"
    }
  ]
}
```

---

### Contract 2: 6-Part Autonomous CLI Curation Lifecycle

#### Lifecycle Stages (Strict Execution Order)
| # | Stage ID | Responsibility | External Plugin Contract Used | Gate / Safety Rule |
|---|---|---|---|---|
| 1 | `create` | Ingest Lesson Review `command_gaps` (`{ name, description, evidence }`), skip built-ins/existing names, scaffold or orchestrate command creation + unit test. | `total-recall lessons` (`command_gaps`), `total-recall meta-harness orchestrate "<brief>" --execute --wait --json` (no harness/model pinning) | Requires exact transcript evidence; rejects built-in shadowing (`builtinCommandNames()`). |
| 2 | `improve` | Identify commands with `last_test_ok === false`, missing tests, missing descriptions, or legacy v1 format; update to v2 contract and re-test. | `total-recall meta-harness orchestrate` (for non-trivial code fixes), `total-recall code-quality gate` | Snapshots `.history/v<N>.mjs` and appends `cli_change_record` before/after. |
| 3 | `deduplicate` | Detect overlapping composed commands across scopes or commands duplicating installed plugin operations (`library --json`). | `total-recall decision run --questions <json> --json` | Acts only when `decision` confidence >= `policy.dedupe_confidence_min` (default `0.85`). |
| 4 | `prune` | Identify unused or shadowed commands past `policy.prune_inactive_days`. | `total-recall decision run --questions <json> --json` | Soft-archives (`archived: true`) when confidence >= `policy.prune_confidence_min`; never hard-deletes autonomously. |
| 5 | `promote` | Identify stable, tested (`last_test_ok === true`), `read`/`write` commands owned by a `tr-plugin-*` context and promote into plugin `commands/` + `plugin.json`. | `composable-cli promote`, `total-recall code-quality plugin-check --json` | Requires `policy.auto_promote === true` or explicit `--approve-promote`; gated risk classes (`money`, `dns-cert`, `production-deploy`, `secret-revoke`) are never auto-promoted. |
| 6 | `test-sync` | Run `composable-cli test` (updating `last_test` & `last_test_ok`), run after-benchmarks, recompile instruction surfaces & preflight index (`src/compile.mjs`), release SHA-256 bundle, and sync + reload reachable mesh nodes. | `src/compile.mjs`, `src/release.mjs`, `total-recall mesh nodes --json`, `total-recall alerts send` (on failure) | Blocks sync if any test fails or benchmark regression exceeds `policy.max_regression_pct`; sends alert on failure. |

#### SSSS Primitive: `cli_curation_run` (`schemas/cli_curation_run.schema.json`)
- `family: "event"`, `append_only: true`, `portability: "tenant_private"`.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://github.com/gregiteen/tr-plugin-composable-cli/schemas/cli_curation_run.schema.json",
  "title": "CLI Curation Run",
  "type": "object",
  "required": [
    "type", "id", "run_id", "context_id", "trigger", "node_id",
    "dry_run", "status", "started_at", "finished_at", "stages"
  ],
  "additionalProperties": false,
  "properties": {
    "type": { "type": "string", "const": "cli_curation_run" },
    "id": { "type": "string", "format": "uuid" },
    "run_id": { "type": "string", "pattern": "^run-[0-9]{8}-[a-z0-9-]+$" },
    "context_id": { "type": "string", "minLength": 1 },
    "trigger": { "type": "string", "enum": ["automation", "manual", "lesson-review", "mutation-hook"] },
    "node_id": { "type": "string", "minLength": 1 },
    "dry_run": { "type": "boolean" },
    "status": { "type": "string", "enum": ["ok", "partial", "failed", "skipped"] },
    "started_at": { "type": "string", "format": "date-time" },
    "finished_at": { "type": "string", "format": "date-time" },
    "stages": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["stage", "status", "examined", "changed", "skipped", "errors"],
        "additionalProperties": false,
        "properties": {
          "stage": { "type": "string", "enum": ["create", "improve", "deduplicate", "prune", "promote", "test-sync"] },
          "status": { "type": "string", "enum": ["ok", "partial", "failed", "skipped"] },
          "examined": { "type": "integer", "minimum": 0 },
          "changed": { "type": "integer", "minimum": 0 },
          "skipped": { "type": "integer", "minimum": 0 },
          "errors": { "type": "array", "items": { "type": "string" } },
          "change_ids": { "type": "array", "items": { "type": "string" } },
          "decision_ids": { "type": "array", "items": { "type": "string" } },
          "metaharness_job_ids": { "type": "array", "items": { "type": "string" } },
          "benchmark_ids": { "type": "array", "items": { "type": "string" } }
        }
      }
    },
    "summary": { "type": "string" }
  }
}
```

#### Lesson Review `command_gaps` Intake Contract (`composable-cli curation ingest-gaps --stdin --json`)
Accepts the exact `command_gaps` shape produced by `node_modules/total-recall-brain/src/core/post-mortem.mjs:71`:
```json
{
  "source_session": "session-uuid-or-slug",
  "cwd": "/Users/gregoryiteen/github/tr-plugin-composable-cli",
  "command_gaps": [
    {
      "name": "verify-plugin-release",
      "description": "Run white-label scan, manifest check, and test suite for a plugin",
      "evidence": "exact quote from transcript (<= 600 chars)"
    }
  ]
}
```
Returns:
```json
{
  "ok": true,
  "context_id": "plugin:tr-plugin-composable-cli",
  "accepted": ["verify-plugin-release"],
  "rejected": [{ "name": "status", "reason": "built-in command name" }]
}
```

---

### Contract 3: Auditable Change Records, Versioned Changelogs & Before/After Benchmarks

#### SSSS Primitive: `cli_change_record` (`schemas/cli_change_record.schema.json`)
- `family: "event"`, `append_only: true`, `portability: "tenant_private"`.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://github.com/gregiteen/tr-plugin-composable-cli/schemas/cli_change_record.schema.json",
  "title": "CLI Change Record",
  "type": "object",
  "required": [
    "type", "id", "change_id", "command_name", "scope", "operation",
    "to_version", "after_sha256", "reason", "validation", "outcome",
    "actor", "node_id", "timestamp"
  ],
  "additionalProperties": false,
  "properties": {
    "type": { "type": "string", "const": "cli_change_record" },
    "id": { "type": "string", "format": "uuid" },
    "change_id": { "type": "string", "pattern": "^chg-[0-9]{8}-[a-z0-9-]+$" },
    "command_name": { "type": "string", "pattern": "^[a-z][a-z0-9-]{0,63}$" },
    "scope": { "type": "string", "enum": ["project", "group", "global"] },
    "context_id": { "type": ["string", "null"] },
    "run_id": { "type": ["string", "null"] },
    "operation": {
      "type": "string",
      "enum": ["create", "update", "remove", "rollback", "promote", "prune-archive", "deduplicate"]
    },
    "from_version": { "type": ["integer", "null"], "minimum": 1 },
    "to_version": { "type": ["integer", "null"], "minimum": 1 },
    "before_sha256": { "type": ["string", "null"], "pattern": "^[0-9a-f]{64}$" },
    "after_sha256": { "type": ["string", "null"], "pattern": "^[0-9a-f]{64}$" },
    "unified_diff": { "type": "string", "description": "Git-style unified diff between before and after .mjs source" },
    "diff_stats": {
      "type": "object",
      "required": ["additions", "deletions"],
      "additionalProperties": false,
      "properties": {
        "additions": { "type": "integer", "minimum": 0 },
        "deletions": { "type": "integer", "minimum": 0 }
      }
    },
    "reason": { "type": "string", "minLength": 1 },
    "source_evidence": { "type": ["string", "null"] },
    "validation": {
      "type": "object",
      "required": ["test_ran", "test_ok", "compile_ok", "mesh_synced"],
      "additionalProperties": false,
      "properties": {
        "test_ran": { "type": "boolean" },
        "test_ok": { "type": ["boolean", "null"] },
        "exit_code": { "type": ["integer", "null"] },
        "compile_ok": { "type": "boolean" },
        "mesh_synced": { "type": "boolean" }
      }
    },
    "outcome": { "type": "string", "enum": ["applied", "rolled-back", "rejected", "failed"] },
    "actor": { "type": "string", "minLength": 1 },
    "node_id": { "type": "string", "minLength": 1 },
    "timestamp": { "type": "string", "format": "date-time" }
  }
}
```

#### SSSS Primitive: `cli_benchmark_record` (`schemas/cli_benchmark_record.schema.json`)
- `family: "event"`, `append_only: true`, `portability: "tenant_private"`.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://github.com/gregiteen/tr-plugin-composable-cli/schemas/cli_benchmark_record.schema.json",
  "title": "CLI Benchmark Record",
  "type": "object",
  "required": [
    "type", "id", "benchmark_id", "context_id", "command_name",
    "command_version", "node_id", "method", "workload_id", "sample_size",
    "before_metrics", "after_metrics", "delta", "repro_command", "timestamp"
  ],
  "additionalProperties": false,
  "properties": {
    "type": { "type": "string", "const": "cli_benchmark_record" },
    "id": { "type": "string", "format": "uuid" },
    "benchmark_id": { "type": "string", "pattern": "^bench-[0-9]{8}-[a-z0-9-]+$" },
    "context_id": { "type": "string", "minLength": 1 },
    "change_id": { "type": ["string", "null"] },
    "command_name": { "type": "string", "pattern": "^[a-z][a-z0-9-]{0,63}$" },
    "command_version": { "type": "integer", "minimum": 1 },
    "node_id": { "type": "string", "minLength": 1 },
    "method": { "type": "string", "enum": ["direct-cli-replay", "composed-pipeline-replay", "fixture-harness"] },
    "workload_id": { "type": "string", "minLength": 1 },
    "sample_size": { "type": "integer", "minimum": 1 },
    "before_metrics": { "$ref": "#/definitions/metrics" },
    "after_metrics": { "$ref": "#/definitions/metrics" },
    "delta": {
      "type": "object",
      "required": ["duration_p50_pct", "duration_p95_pct", "steps_delta", "token_delta_pct", "success_rate_delta", "verdict"],
      "additionalProperties": false,
      "properties": {
        "duration_p50_pct": { "type": "number" },
        "duration_p95_pct": { "type": "number" },
        "steps_delta": { "type": "number" },
        "token_delta_pct": { "type": "number" },
        "success_rate_delta": { "type": "number" },
        "verdict": { "type": "string", "enum": ["improved", "neutral", "regressed"] }
      }
    },
    "repro_command": { "type": "string", "minLength": 1 },
    "shared_nodes": { "type": "array", "items": { "type": "string" } },
    "timestamp": { "type": "string", "format": "date-time" }
  },
  "definitions": {
    "metrics": {
      "type": "object",
      "required": ["duration_ms_p50", "duration_ms_p95", "steps_count", "token_estimate", "success_rate"],
      "additionalProperties": false,
      "properties": {
        "duration_ms_p50": { "type": "number", "minimum": 0 },
        "duration_ms_p95": { "type": "number", "minimum": 0 },
        "steps_count": { "type": "number", "minimum": 0 },
        "token_estimate": { "type": "integer", "minimum": 0 },
        "success_rate": { "type": "number", "minimum": 0, "maximum": 1 }
      }
    }
  }
}
```

#### Release Bundle v2 (`composable-cli-commands/2`)
Extends `composable-cli-commands/1` (`src/release.mjs:11`) with optional `changelogs` and `benchmarks` arrays (each entry SHA-256 verified inside `bundle_sha256`) while keeping `syncCommands` backward-compatible with `composable-cli-commands/1` bundles.

---

### Contract 4: `tr-plugin-automations` Scheduled Task Configuration

#### `plugin.json#tasks` Declaration
```json
"tasks": [
  {
    "id": "curation-cycle",
    "command": "total-recall composable-cli curation run --all-contexts --json",
    "cron": "15 */6 * * *",
    "placement": "selected-node",
    "description": "Run the 6-part autonomous CLI curation lifecycle across all enabled plugin and repo contexts",
    "timeout_ms": 600000
  },
  {
    "id": "benchmark-verify",
    "command": "total-recall composable-cli benchmark sweep --share --json",
    "cron": "45 3 * * *",
    "placement": "selected-node",
    "description": "Run reproducible CLI curation benchmarks and share verified efficiency receipts across the mesh",
    "timeout_ms": 600000
  },
  {
    "id": "mesh-sync-reconcile",
    "command": "total-recall composable-cli mesh-sync --reconcile --json",
    "cron": "*/15 * * * *",
    "placement": "selected-node",
    "description": "Sync verified command bundles and trigger surface reloads on reachable mesh nodes",
    "timeout_ms": 180000
  }
]
```

#### Operator Placement & Verification Commands (`tr-plugin-automations` Live Contract)
- Place on sanctioned node:
  - `total-recall automations place composable-cli --node macmini.mesh.ultrachat.app --task "curation-cycle"`
  - `total-recall automations place composable-cli --node macmini.mesh.ultrachat.app --task "benchmark-verify"`
  - `total-recall automations place composable-cli --node cloud.mesh.ultrachat.app --task "mesh-sync-reconcile"`
- Verify live placement and observed outcomes:
  - `total-recall automations list --source plugin-tasks --json`
  - `total-recall automations status --json`

---

### Contract 5: CmdSmith Home UI (`ui/home.js`) Frozen Data Shapes

All calls flow through `this.host.run(<operation>, [..., '--json'])`. No new tokens outside root `DESIGN.md` are permitted. Every region renders `"Unavailable: <reason>"` on error.

1. **`status --json`** *(extended backward-compatibly)*:
```json
{
  "plugin": "composable-cli",
  "version": "0.5.0",
  "implemented": ["status", "library", "create", "read", "update", "remove", "list", "show", "history", "rollback", "test-path", "test", "promote", "migrate", "rekey", "release", "sync", "curation", "changelog", "benchmark", "mesh-sync"],
  "store": "<storeRoot>",
  "scope": { "project": "<dir>", "global": "<dir>" },
  "summary": {
    "contexts_total": 12,
    "contexts_missing": 0,
    "pending_gaps": 3,
    "recent_changes_24h": 5,
    "mesh_nodes_online": 3,
    "mesh_nodes_synced": 3
  }
}
```

2. **`history <name> --json`** *(extended backward-compatibly)*:
```json
{
  "name": "verify-plugin-release",
  "versions": [1, 2],
  "entries": [
    {
      "change_id": "chg-20261207-a1b2c3",
      "operation": "update",
      "from_version": 1,
      "to_version": 2,
      "reason": "Add manifest schema check",
      "actor": "curator",
      "timestamp": "2026-12-07T09:12:00.000Z",
      "diff_stats": { "additions": 8, "deletions": 2 },
      "unified_diff": "@@ -1,4 +1,10 @@\n...",
      "validation": { "test_ran": true, "test_ok": true, "compile_ok": true, "mesh_synced": true }
    }
  ]
}
```

3. **`curation contexts --json`**: Returns `{ ok, contexts: [...], missing_targets: [...] }` (see Contract 1).

4. **`changelog --limit 50 --json`**:
```json
{
  "ok": true,
  "records": [
    {
      "change_id": "chg-20261207-a1b2c3",
      "command_name": "verify-plugin-release",
      "scope": "project",
      "context_id": "plugin:tr-plugin-composable-cli",
      "operation": "update",
      "from_version": 1,
      "to_version": 2,
      "reason": "Add manifest schema check",
      "diff_stats": { "additions": 8, "deletions": 2 },
      "unified_diff": "...",
      "validation": { "test_ran": true, "test_ok": true, "compile_ok": true, "mesh_synced": true },
      "outcome": "applied",
      "actor": "curator",
      "node_id": "macmini.mesh.ultrachat.app",
      "timestamp": "2026-12-07T09:12:00.000Z"
    }
  ]
}
```

5. **`benchmark list --limit 25 --json`**:
```json
{
  "ok": true,
  "records": [
    {
      "benchmark_id": "bench-20261207-x9y8z7",
      "context_id": "plugin:tr-plugin-composable-cli",
      "command_name": "verify-plugin-release",
      "command_version": 2,
      "node_id": "macmini.mesh.ultrachat.app",
      "method": "direct-cli-replay",
      "workload_id": "plugin-release-gate",
      "sample_size": 5,
      "before_metrics": { "duration_ms_p50": 4200, "duration_ms_p95": 4900, "steps_count": 6, "token_estimate": 3200, "success_rate": 0.8 },
      "after_metrics": { "duration_ms_p50": 1450, "duration_ms_p95": 1680, "steps_count": 1, "token_estimate": 420, "success_rate": 1.0 },
      "delta": { "duration_p50_pct": -65.5, "duration_p95_pct": -65.7, "steps_delta": -5, "token_delta_pct": -86.9, "success_rate_delta": 0.2, "verdict": "improved" },
      "repro_command": "total-recall composable-cli benchmark run --context plugin:tr-plugin-composable-cli --command verify-plugin-release --workload plugin-release-gate --sample-size 5 --json",
      "shared_nodes": ["macmini.mesh.ultrachat.app", "cloud.mesh.ultrachat.app"],
      "timestamp": "2026-12-07T09:15:00.000Z"
    }
  ]
}
```

6. **`mesh-sync --status --json`**:
```json
{
  "ok": true,
  "local_node": "macmini.mesh.ultrachat.app",
  "latest_bundle_sha256": "<64-hex>",
  "nodes": [
    {
      "node_id": "cloud.mesh.ultrachat.app",
      "online": true,
      "sync_state": "synced",
      "bundle_sha256": "<64-hex>",
      "reloaded_at": "2026-12-07T09:15:30.000Z",
      "last_error": null
    }
  ],
  "schedules": [
    {
      "task_id": "curation-cycle",
      "cron": "15 */6 * * *",
      "placement_node": "macmini.mesh.ultrachat.app",
      "last_state": "ok",
      "last_run_at": "2026-12-07T06:15:00.000Z"
    }
  ]
}
```

---

## 3. Architectural Invariants & Security Boundaries

1. **No Repository `.agent` Writes**: Every new store path (`curation/`, `changelog/`, `benchmarks/`, `mesh/`) MUST pass `assertStoreWrite()` and `assertOutsideRepoAgent()`.
2. **Tenant Portability Isolation**: All four new SSSS primitives declare `portability: "tenant_private"`, ensuring `npm run export` (`sale` bundle) never leaks private repo paths, change records, or hostnames.
3. **No Harness or Model Pinning**: `src/curator.mjs` invokes `total-recall meta-harness orchestrate` with task brief, priority, and workspace only — never `--agent` or `--model`.
4. **Fail-Closed Gates**: Any `decision` call below confidence threshold, any failed test, or any benchmark regression exceeding `max_regression_pct` aborts promotion/pruning/sync and logs an explicit failure record plus `operator-alerts` notification.
5. **Parallel Backend & UI Delivery**: Because Section 2 freezes every JSON envelope, the CmdSmith Home UI stream (`ui/home.js` + `ui/chunks/*.md` + UI tests) can build against mock host responses matching Section 2 while backend modules implement the exact same schemas.
