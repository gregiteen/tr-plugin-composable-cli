# COMPOSABLE_CLI_CARD — PRD

> **Project Prefix**: `COMPOSABLE_CLI_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Based on audit**: `COMPOSABLE_CLI_CARD_AUDIT.md` (Complete, `ace5dac79e98a8bb16cec9a9c21100d7f23a128c`)

---

## 1. Product Objective
Rebuild `tr-composable-cli-card` into a purpose-built Command Forge console. Eliminate template artifacts including `.telemetry-row` 3-metric strips, terminal readout boxes (`#card-out`), and phantom secret declarations identified in Audit findings A-001 through A-005.

## 2. Target Operator Experience
The developer or autonomous agent operator needs an interactive console for command pipelines:
- What custom composed commands are installed in project and global scopes?
- What are their declared risk levels (`read`, `write`, `destructive`, `send`)?
- What is their historical version lineage and rollback capability?
- Can commands be tested and inspected without raw stdout terminal dumps?

## 3. Functional Requirements
### FR-1: Composed Command Matrix
- Replace generic metric boxes with an interactive Command Matrix.
- Render each composed verb with its scope (project / global), risk classification badge, and execution status.

### FR-2: Command Inspector & Parameter Tester
- Replace raw `<pre id="card-out">` terminal dumps with a structured Command Inspector.
- Display command metadata, parameter schema, annotations, and formatted return objects.

### FR-3: Version History & Rollback Drawer
- Query `history` via `host.run('history', [commandName, '--json'])`.
- Display snapshot timestamps and diff previews with one-click rollback triggers.

### FR-4: Manifest Cleanup
- Remove phantom `COMPOSABLE_CLI_AUTH_TOKEN` from `plugin.json` to resolve Audit finding A-005.

## 4. Design & Compliance Constraints
- **Zero Templates:** Every control is custom-crafted specifically for command pipeline engineering.
- **Tokens Only:** Declare the `--face-*` custom property block, binding `--text-primary` and `--border`.
- **Ergonomics & Motion:** Minimum 44px touch targets on interactive buttons and complete `prefers-reduced-motion` compliance.
- **Copy Integrity:** Ensure zero sentences end with prepositions across all copy.

## Composable CLI backend and runtime acceptance — 2026-11-05

**CC-R1.** An advertised test execution must return actual outcomes with one JSON result and meaningful exits. If the operation only locates tests, name and document it as discovery. Promotion succeeds only after the resulting command is registered, discoverable and runnable with declared authority.

**CC-R2.** Prove project/group/global precedence, shadowing and denied effects, then validate create/update/remove/rollback, resulting digest, refreshed surfaces and restart behavior through real host dispatch.
