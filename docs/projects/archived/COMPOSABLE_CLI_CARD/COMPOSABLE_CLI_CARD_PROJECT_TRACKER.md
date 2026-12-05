# COMPOSABLE_CLI_CARD — Project Tracker

> **Project Prefix**: `COMPOSABLE_CLI_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Based on audit**: `COMPOSABLE_CLI_CARD_AUDIT.md` (Complete, `ace5dac79e98a8bb16cec9a9c21100d7f23a128c`)

---

## ✅ Phase 0: Audit & Baseline Verification
Goal: Establish verified baseline and complete comprehensive repository audit.

- [x] Complete comprehensive audit covering sections 1–14 in [COMPOSABLE_CLI_CARD_AUDIT.md](COMPOSABLE_CLI_CARD_AUDIT.md)
- [x] Run baseline test suite (28/28 tests pass)
- [x] Run record validator (17 pass, 1 fail, 5 warnings logged as A-001 through A-005)

## ✅ Phase 1: Manifest Cleanup & Tokenization (Audit Fixes A-003, A-004, A-005)
Goal: Remove phantom secret declaration, tokenize styling, and implement accessibility rules.

- [x] Remove unused `COMPOSABLE_CLI_AUTH_TOKEN` from `plugin.json`
- [x] Replace 16 raw hex color literals with `--face-*` CSS token block
- [x] Bind dashboard `--text-primary` and `--border` custom properties
- [x] Implement `prefers-reduced-motion` media queries and 44px minimum touch targets

## ✅ Phase 2: Bespoke Command Matrix (Audit Fix A-001)
Goal: Replace copied 3-metric strip with bespoke Command Matrix.

- [x] Strip `.telemetry-row` 3-box metric strip and copied container styling
- [x] Implement interactive Command Matrix with scope badges and risk level indicators
- [x] Bind fail-closed state rendering em dashes (`—`) when no commands exist

## ✅ Phase 3: Structured Command Inspector (Audit Fix A-002)
Goal: Replace terminal readout with structured command inspector and history viewer.

- [x] Eradicate `<pre id="card-out">` and `.terminal-deck` text sinks
- [x] Implement structured Command Inspector displaying parameters and return data
- [x] Add version history viewer displaying snapshot timelines and rollback triggers
- [x] Add unit test suite verifying card rendering and parsing

## ✅ Phase 4: Final Testing & Validation
Goal: Verify all unit tests pass, record validator passes with zero warnings, and clean build.

- [x] Run `npm test` verifying all unit tests pass (29/29 pass)
- [x] Run `record.mjs` verifying zero errors and zero card warnings (18 pass, 0 fail, 1 scaffold warning)
- [x] Update Action Log with final verification evidence

---

## ⏳ Phase 5: Live Visual Inspection & Release Gate
Goal: Verify live visual rendering on dark dashboard and obtain release approval.

- [ ] Inspect card rendering on dark dashboard at 360px mobile viewport
- [ ] Inspect card rendering on dark dashboard at 768px tablet viewport
- [ ] Inspect card rendering on dark dashboard at 1280px desktop viewport
- [ ] Confirm complete eradication of legacy template code and simulated state
- [ ] Await operator authorization for git push and npm package publication

---

## Verification Log

- 2026-10-25: `npm test` — 28 passed, 0 failed.
- 2026-10-25: `record.mjs` — 17 passed, 1 failed (`A-005`), 5 warnings (`A-001` through `A-004`).
- 2026-10-25: `record.mjs` (post-rebuild) — 18 passed, 0 failed, 1 scaffold warning (zero card warnings, zero errors).
- 2026-10-25: `npm test` (with `card-logic.test.mjs`) — 29 passed, 0 failed.

---

## Composable CLI backend and runtime acceptance — 2026-11-05

- [ ] CC-B01. Reconcile test discovery/execution and the JSON contract. Verify promotion dispatch and rollback source/digest consistency after restart.
- [ ] CC-B02. Test project/group/global precedence, owner permissions, child effects and auto-compiled inventories through installed CLI and developer API. Verify real card operations after this evidence exists.
- [ ] CC-U05. `list` reports `<name>.test.mjs` as a command named `<name>.test` (`src/command.mjs:298`). Fix with CC-B01 test-discovery work and add coverage.

## Native Home and portable SSSS UI chunks — 2026-11-08

- [x] CC-U-P7. Corrected manifest token names and verified with the workspace host (CC-U08).
- [x] CC-U-P8. Retired the card and excluded test modules at the source (CC-U05, CC-U09). All 46 owner tests and 21 manifest/Home checks passed. Linked the package into the candidate and confirmed all 13 operations in the block catalog.

- [x] CC-U-P1. Root `DESIGN.md` with CmdSmith frontmatter tokens and recipes
- [x] CC-U-P2. Native Home `ui/home.js` (`<tr-composable-cli-home>`, kind `panel`)
- [x] CC-U-P3. 13 hand-written `ui/chunks/<operation>.md`
- [x] CC-U-P4. Manifest `home` element, `ui.home`, `ui.design_tokens`; package ships `DESIGN.md`
- [x] CC-U-P5. `test/ui-chunks.test.mjs` written (not yet run, see Action Log)
- [ ] CC-U-P6. Parent validation: Mac mini `npm test`, installed-host manifest validation, live Home mount

## Action Log

2026-11-08T23:22Z · Codex · Installed authenticated library returned real plugin operations, composed commands and a fingerprint. List returned seven commands. Catalog contains 13 page blocks for 13/13 operations and 56 bindings. Command execution and writes are outside these verified reads.

2026-11-08T23:29Z · Codex · Audited and planned CC-TEST-RESULT in the five owner files before editing. Current bridge and native test-result parsing disagree about where a failed test's structured output is carried.

2026-11-08T23:34Z · Codex · CC-TEST-RESULT verified. Native Home listed and opened a disposable composed command, ran its genuine failing adjacent Node test through the installed owner and displayed the structured exit and test output. Owner suite 46/46. Catalog remains 13 page blocks, 13/13 operations and 56 bindings.

| Timestamp (UTC) | Agent | Action / files or commands | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2026-10-25T18:56Z | Antigravity | Audited `tr-plugin-composable-cli` codebase, ran test baseline and validator | 28 tests pass, 1 failure (phantom secret), 5 warnings logged | `COMPOSABLE_CLI_CARD_AUDIT.md` |
| 2026-10-25T18:57Z | Antigravity | Authored PRD derived from audit findings | Objective and requirements defined | `COMPOSABLE_CLI_CARD_PRD.md` |
| 2026-10-25T18:57Z | Antigravity | Authored Architecture specification | Component schema and tokens specified | `COMPOSABLE_CLI_CARD_ARCHITECTURE.md` |
| 2026-10-25T18:57Z | Antigravity | Authored phased Development Plan | Four phases scheduled | `COMPOSABLE_CLI_CARD_DEVELOPMENT_PLAN.md` |
| 2026-10-25T18:57Z | Antigravity | Initialized Project Tracker with Phase 0 complete | Tracking active | `COMPOSABLE_CLI_CARD_PROJECT_TRACKER.md` |
| 2026-10-25T18:58Z | Antigravity | Removed phantom secret from `plugin.json` and rebuilt `ui/card.js` with bespoke Command Matrix, Inspector, and `--face-*` token block | 18 passed, 0 failed, 0 card warnings | `record.mjs` log |
| 2026-10-25T18:58Z | Antigravity | Added unit test `test/card-logic.test.mjs` and verified full test suite | 29/29 tests pass | `npm test` output |
| 2026-11-05T12:58Z | Antigravity | Audited live CLI integration: status/list, verified 8 authentic custom commands (`next-action`, `tr-first`, etc.), 29/29 tests pass | Verified live card renders genuine command inventory and source code inspector | `npm test` (29/29 passed) |
| 2026-11-05T22:29:09Z | Codex | Audited the current plugin backend and CLI, ran the owner suite on the Mac mini, and updated the five project documents in order | 29 Node tests passed, exit 0. Runtime acceptance remains open. | [Audit](COMPOSABLE_CLI_CARD_AUDIT.md) |
| 2026-11-05T23:48:21Z | Codex | Separated read-only test location from bounded Node execution. Register promoted inline handlers in a validated manifest with digest verification, explicit duplicate and risk-gate rejection and native child dispatch. | Composable CLI 0.2.4, disposable Mac mini `npm test` exit 0. 31 tests passed. Developer API scope and restart acceptance remain open. | `cli.mjs`, `test/compile.test.mjs` |
| 2026-11-05T23:53Z | Codex | Reused the host's canonical document parser for group membership in the bundled CLI. | Owner suite again passed 31 tests. The isolated host CLI returned its composed inventory before separate plugin dependency provisioning, with Auth locked. | `src/resolve.mjs`, Total Recall `src/cli/locked-auth-local.spec.mjs` |
| 2026-11-08T08:12Z | Claude Code | Audited the UI surface and operation output contract, then appended the native Home and SSSS chunk workstream to all five project documents in order. | Findings CC-U01 to CC-U07 recorded. | Audit, PRD, Architecture, Plan sections dated 2026-11-08 |
| 2026-11-08T08:12Z | Claude Code | Wrote `DESIGN.md`, `ui/home.js`, 13 `ui/chunks/*.md` (one per manifest operation), `test/ui-chunks.test.mjs`; added the `home` element, `ui.home` and `ui.design_tokens` to `plugin.json` and `DESIGN.md` to `package.json` `files`. Legacy `card` element and `ui/card.js` unchanged. | Static check: every `var(--…)` in `ui/home.js` is declared in the element's `tokens`, and no literal colors in Home or chunks. No tests run: the session had file tools only, with no shell. No web research possible either; the token contract comes from the bundled plugins skill. | Worktree `tr-plugin-composable-cli-sssschunks`, uncommitted |
