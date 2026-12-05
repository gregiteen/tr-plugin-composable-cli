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

## Native Home and portable SSSS UI chunks — 2026-11-08

Derived from audit findings CC-U01 to CC-U07.

**CC-R3 Native Home.** A native panel element (kind `panel`, not a card) is the plugin's Home and `ui.home` names it by string id. It reads only real CLI output through `this.host.run('<operation>', [..., '--json'])` and parses the actual result. It shows composed commands with scope, risk and description (`list`), the plugin's implemented operations and scope paths (`status`), a selected command's registry record and source (`show`) and version history (`history`). When the host is missing or an operation fails, it shows an explicit "unavailable" status with the error. It never invents data.

**CC-R4 User-triggered mutations only.** The Home runs `test`, `rollback` and `remove` only on an explicit click. `remove` needs a second confirming click. Nothing mutates on load or refresh. `create`, `update` and `promote` stay CLI operations because they take source code or a destination path.

**CC-R5 Portable chunks.** Every declared operation has one hand-written `ui/chunks/<id>.md` with the exact `ui-chunk:chunk` frontmatter (`type, plugin, id, title, description, timestamp: '2026-11-08T08:12:00Z', intents, surfaces: [page], operations`, optional `data` limited to 24 verified `operation:/path` strings, optional `panel`). The body is raw HTML that starts with `<`, with no fenced code. It runs in a scriptless iframe, so it contains no forms, controls or data-binding attributes. It describes the operation and its real fields; the functional UI lives in the Home panel.

**CC-R6 One design source.** Root `DESIGN.md` carries google/design.md-style YAML frontmatter tokens for the CmdSmith brand. `ui.design_tokens` is exactly `DESIGN.md`. Home and chunks use those tokens as CSS variables only, with no literal colors, and mark named recipes with `data-design-component`. The package ships `DESIGN.md` and `ui/`.

**CC-R7 Host surfaces.** The plugin exposes Home and portable blocks. Shared session verification stays with the bundled Auth owner.

**CC-R8 Host validation.** Declare bare token names in the manifest and use their CSS variable equivalents in the Home. The workspace host must accept the manifest and all 13 chunks.

**CC-R9 Command inventory.** Keep adjacent test modules out of command discovery and retain explicit test execution.

**CC-R10 Test outcome.** Render the real selected command's failed test receipt, including exit status and test output, through the current native bridge.
