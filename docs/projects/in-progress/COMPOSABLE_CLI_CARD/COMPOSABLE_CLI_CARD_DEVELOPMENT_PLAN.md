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

## Native Home and portable SSSS UI chunks — 2026-11-08

1. **CC-U-P1 Design source.** Author root `DESIGN.md` with CmdSmith frontmatter tokens and component recipes (CC-U02, CC-U03).
2. **CC-U-P2 Native Home.** Hand-write `ui/home.js` (`<tr-composable-cli-home>`, kind `panel`) per the architecture data flow, mutations and token rules (CC-U01, CC-U04, CC-U05).
3. **CC-U-P3 Chunks.** Hand-write 13 `ui/chunks/<operation>.md` files, one at a time, from the verified output table (CC-U01, CC-U07).
4. **CC-U-P4 Manifest and package.** Add the `home` element, `ui.home: "home"`, `ui.design_tokens: "DESIGN.md"`; add `DESIGN.md` to `package.json` `files` (CC-U01, CC-U06). Keep `card`.
5. **CC-U-P5 Tests.** Add `test/ui-chunks.test.mjs`: chunk frontmatter shape, ids match filenames, operations match manifest names, `data` count and operation prefixes, raw-HTML body without forms, inputs, scripts or fences; Home defines its element once, imports nothing, has no literal colors, and the manifest wiring holds.
6. **CC-U-P6 Validation (parent).** Run `npm test` on the Mac mini owner checkout, validate the manifest with the installed host schema and `total-recall plugin info composable-cli`, then mount the Home in the host against real commands.
7. **CC-U-P7 Token declaration repair.** Remove the CSS prefix from the manifest names, update the contract assertion, and run the owner suite with `TR_PACKAGE_ROOT` pointing to the preview host.
8. **CC-U-P8 Retire card and fix discovery.** Remove card metadata, module and obsolete smoke test. Filter test modules from `commandList`, drop the duplicate Home filter and extend the enumeration test.

9. **CC-TEST-RESULT.** Parse the structured bridge failure receipt, avoid the duplicate startup read and verify with a genuine failing adjacent Node test.
