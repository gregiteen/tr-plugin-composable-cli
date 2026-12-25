# TR_PLUGIN_COMPOSABLE_CLI_MASTER — Development Plan

> **Project Prefix**: `TR_PLUGIN_COMPOSABLE_CLI_MASTER`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-12-05
> **Based on audit**: [TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md](TR_PLUGIN_COMPOSABLE_CLI_MASTER_AUDIT.md) (Complete, `0da57168c5e3ca469d2d246c050c6e8aae679323` plus existing worktree edits)

## Phase 0 · Reconcile the evidence

- **M-00, Audit and disposition.** Compare source plans, code and gate evidence. Record every open source task once and separate historical receipts from current acceptance.

## Phase 1 · Restore the host gate and close contract gaps

1. **M-01, Core unknown-command diagnostic.** The Total Recall owner investigates the pinned 3.52.22 failure and delivers a fixed host. Run the provider test through the isolated CLI, checking the diagnostic and that all four exclusion cases run. The owner suite must pass without loosening expectations.
2. **M-02, Core fixture acceptance.** After M-01, exercise the core command, skill-config and plugin-import suites. Isolate the global agent directory, assert the store paths and absence of project runtime writes. Verify the owner-aware duplicate lookup and ensure failure handling cannot remove a pre-existing registration.
3. **M-03, Mutation projection refresh.** Use the host's provider-aware catalog path for real post-mutation refresh. Agree with core on scope, failure and repair behavior, covering create/update/remove/rollback/promotion and lifecycle operations that change discovery. Check both CLI contracts and status version consistency. Design and owner tests can proceed while M-01 and M-02 wait.
4. **M-04, Lifecycle and restart acceptance.** Pin down locate versus run, actual JSON output and exits, promotion dispatch from the installed destination, and rollback source, history and digest after host restart. Extend owner fixture coverage first. Final installed evidence follows the compatible host and M-03.
5. **M-06, Home command targeting.** Bind group rows to an eligible group owner. Make real actions respect the selected registration when local/released/legacy rows share a name, and make shadowed/read-only status clear. Cover show, history, test, rollback and removal against existing commands and preserve scope and native CLI compatibility.
6. **M-07, Deployed project identity.** Verify deployment owners' package repository values and artifact identity against their checkout origins. Use staging or non-mutating inspection to prove canonical resolution where `.git` is absent. Inventory former brain/path bucket identities and conflicts before a production rekey. This stream can proceed independently of M-01–M-06.

## Phase 2 · Verify installed behavior

1. **M-05, Installed runtime and developer API acceptance.** After M-01–M-04, prove precedence, ownership, denied effects and projection refresh through real CLI and authenticated developer API calls on disposable registrations. Capture help/list, dispatch, failure and restart receipts without changing live command state.
2. **M-08, Native Home acceptance.** After M-05 and M-06, run the Mac mini full gate, validate the installed host manifest and check the current catalog for all declared operations. Mount the real Home at 360, 768 and 1280 px in the dark dashboard, using real disposable commands including group and shadowed entries, and prove real test failures, rollback, confirmed remove, empty/unavailable states and accessibility.

## Phase 3 · Authorize release and verify actual rollout

1. **M-09, Operator release approval.** Explicit authorization for the runtime Git push and npm publication is required after release candidate and Home acceptance. Keep the hold until the operator decision is recorded.
2. **M-10, Release and install.** After M-07, M-08 and M-09, run the repository-approved checks and release path and install compatible versions on each enrolled node. Record Git, package and installed-node receipts. Bundle local command artifacts only after owner inventory and local migration/rekey validation. Use the release digest to pin sync on every targeted node.
3. **M-11, Fleet migration and cleanup.** Stage non-destructive inventory, migration previews and cloud-only conflict reconciliation before the final bundle. After M-07 and M-10, rekey old node-local identities as needed, reconcile local and released results, and verify each real Jobs/JSN, portfolio and Festech binding from the deployed working directory. Verify the Automations runner path and MacBook Pro. Keep the legacy fallback until service and digest receipts prove safe removal and preserved extras. Then update generated instruction and catalog references through their owners.

## Phase 4 · Verification

- **M-12, Personal preset live acceptance.** Independent of shared fleet release. Keep both presets registered locally. Preserve verified preview/settings evidence and wait for an operator-authorized launch of each preset. Record both job IDs, exact native planner settings and terminal watch results. Managed retries and preview-only receipts leave the hold open.
- **M-13, Consolidation verification.** Check the ledger against exact tracker counts before moving the three folders. Verify all archived bytes and the screenshot, local links, the active project index and the final docs-only diff. Record the repository gate result separately from the documentation checks.

D3: Exercise explicit, missing and invalid declarations in disposable directories. Verify owner gates and distinguish legacy installations.

## Phase 5 · Current Strategy Alignment & Mesh-Sync Hardening (2026-12-24)

1. **M-14, SSSS metadata fallback in `commandList()`.** Read sibling `.md` frontmatter (`description`, `risk`) via `parseDocument()` when `.mjs` header tags are absent, eliminating `null` metadata on migrated Cloud commands without breaking local-over-released precedence or existing tests.
2. **M-15, `mesh-sync` manifest & UI chunk parity.** Declare `mesh-sync` in `plugin.json` and add `ui/chunks/mesh-sync.md` so manifest, help, semantic CLI index, and CmdSmith Home chunk contracts stay in 1:1 parity.
3. **M-16, Reconcile M-01 and update PM trackers.** Mark M-01 verified resolved on `total-recall-brain@3.52.42` (100/100 owner tests passing) and keep `TR_PLUGIN_COMPOSABLE_CLI_MASTER` aligned with the single Cloud server + thin CLI client architecture.

## Phase 6 · Rich CLI Responses, Status Telemetry & Predictions (2026-12-25)

1. **M-17, Maximum-data CLI responses and next-action predictions.** Add `src/enrich.mjs` and upgrade `cli.mjs` plus `src/library.mjs` so all `composable-cli` subcommands (`status`, `list`, `show`, `history`, `test`, `test-path`, `create`, `update`, `remove`, `rollback`, `promote`, `migrate`, `rekey`, `release`, `sync`, `mesh-sync`, `library`) return rich structured telemetry (real plugin version, node/project identity, scope/risk/health/test-coverage breakdowns, release bundle and generation status, digest verification, file metrics, snapshot details, execution duration, warnings, and context-aware `predictions`) in both `--json` and human-readable modes while preserving `total-recall command` native compatibility and CmdSmith Home contracts.
