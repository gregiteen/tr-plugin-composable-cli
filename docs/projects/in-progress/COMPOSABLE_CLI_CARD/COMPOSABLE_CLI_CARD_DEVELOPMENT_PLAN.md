# COMPOSABLE_CLI_CARD — Development Plan

> **Project Prefix**: `COMPOSABLE_CLI_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Based on audit**: `COMPOSABLE_CLI_CARD_AUDIT.md` (Complete, `ace5dac79e98a8bb16cec9a9c21100d7f23a128c`)

---

## 1. Plan Overview
This plan implements the complete architectural overhaul of `tr-composable-cli-card`, resolving findings A-001 through A-005 across four phases.

## 2. Phased Execution

### Phase 1: Manifest Cleanup & Tokenization (Audit Fixes A-003, A-004, A-005)
- Remove unused phantom secret `COMPOSABLE_CLI_AUTH_TOKEN` from `plugin.json`.
- Declare standard `--face-*` token block in `ui/card.js` eliminating all 16 raw hex literals.
- Bind dashboard custom properties (`--text-primary`, `--border`, `--card-accent`, `--tone-ok`, `--tone-danger`, `--tone-warn`).
- Implement `prefers-reduced-motion` media queries and 44px minimum touch targets.

### Phase 2: Bespoke Command Matrix (Audit Fix A-001)
- Strip `.telemetry-row` 3-metric strip completely.
- Build the bespoke Command Matrix displaying composed verbs with scope badges and risk classifications.
- Render fail-closed `—` characters when no commands exist.

### Phase 3: Command Inspector & Parameter Testing (Audit Fix A-002)
- Eradicate `<pre id="card-out">` and `.terminal-deck` stdout text dumps.
- Build the structured Command Inspector displaying parameter schema, implementation details, and formatted results.
- Implement version history drawer displaying snapshots and rollback triggers.

### Phase 4: Final Testing & Validation
- Add unit test suite verifying custom element definition, template elimination, and risk classification rendering.
- Run `npm test` verifying all 28+ unit tests pass.
- Run `record.mjs` verifying zero errors and zero card warnings.
- Update Project Tracker Action Log with verification evidence.

## Composable CLI backend and runtime acceptance — 2026-11-05

1. Reproduce locator mixed output and unregistered promotion in a disposable command scope.
2. Implement the selected test semantics, native state and registration changes. Add coverage for canonical source digest, scope collisions, denied effects and compile failures that leave repairable state.
3. Verify the clean installed CLI and developer API using the same real disposable commands, then bind and inspect the card.
