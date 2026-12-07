# COMPOSABLE_CLI_CARD — Architecture

> **Project Prefix**: `COMPOSABLE_CLI_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Based on audit**: `COMPOSABLE_CLI_CARD_AUDIT.md` (Complete, `ace5dac79e98a8bb16cec9a9c21100d7f23a128c`)

---

## 1. System Overview
The Composable CLI Card (`<tr-composable-cli-card>`) runs inside an isolated iframe sandbox managed by Total Recall. It communicates with the host system via `host.run()`, loading structured command definitions, metadata, and history directly from Total Recall CLI operations.

```
┌─────────────────────────────────────────────────────────────┐
│ Total Recall Host (PluginPanel iframe sandbox)              │
│                                                             │
│  <tr-composable-cli-card> Custom Element                    │
│  ┌─────────────────────────┐  ┌──────────────────────────┐  │
│  │ Composed Command Matrix │  │ Command Inspector View   │  │
│  │ (Scope, Risk, Name)     │  │ (Code, Arguments, Notes) │  │
│  └────────────┬────────────┘  └─────────────┬────────────┘  │
│               │                             │               │
│  ┌────────────┴────────────┐  ┌─────────────┴────────────┐  │
│  │ Parameter Tester        │  │ Version History Drawer   │  │
│  │ (Interactive Runner)    │  │ (Snapshots, Rollback)    │  │
│  └────────────┬────────────┘  └─────────────┬────────────┘  │
└───────────────┼─────────────────────────────┼───────────────┘
                │ host.run('library', ['--json'])
                ▼
┌─────────────────────────────────────────────────────────────┐
│ Total Recall CLI Composed Engine                            │
│  - src/index.mjs (Registry, Snapshots, Risk Analysis)       │
│  - .agent/commands/*.mjs (Executable Composed Verbs)        │
└─────────────────────────────────────────────────────────────┘
```

## 2. Component Structure
The Web Component uses open Shadow DOM:
1. **Brand Header:** Bespoke typographic badge (`[PIPE//DREAM]`), active scope indicator, and command inventory count.
2. **Command Matrix:** Grid of active composed commands displaying name, scope badge (`project` / `global`), and color-coded risk badge (`read` green, `write` yellow, `destructive` red, `send` blue).
3. **Command Inspector:** Interactive drawer displaying selected command implementation, argument declarations, and metadata annotations.
4. **Interactive Action Bar:** Direct test trigger, copy definition button, and version history toggle.

## 3. Data Flow & Contract Parsing
The card queries commands via:
```javascript
const library = await this.host.run('library', ['--json']);
```
The incoming JSON structure follows:
```typescript
interface ComposedLibrary {
  commands: Array<{
    name: string;
    scope: 'project' | 'global';
    risk: 'read' | 'write' | 'destructive' | 'send';
    description?: string;
    updated_at?: string;
  }>;
}
```
If operations fail, the interface renders fail-closed dashes (`—`) without fabricating mock commands.

## 4. Design System Tokens
All styling binds directly to standard theme properties:
- Background: `var(--bg-secondary, #09090b)`
- Text Primary: `var(--text-primary, #f4f4f5)`
- Text Secondary: `var(--text-secondary, #a1a1aa)`
- Border Line: `var(--border, #27272a)`
- Accent Brand: `var(--card-accent, #a855f7)`
- Success / Read Tone: `var(--tone-ok, #22c55e)`
- Warning / Write Tone: `var(--tone-warn, #eab308)`
- Danger / Destructive Tone: `var(--tone-danger, #ef4444)`
All interactive elements maintain 44px minimum touch targets and respond to `prefers-reduced-motion` media queries.

## Composable CLI backend and runtime acceptance — 2026-11-05

Use the same scoped resolver and operation contract for CLI, authenticated developer API and card. Discovery reads metadata without importing executable command code. Mutations write through validated SSSS state and publish refreshed command inventories only after verified completion. Child effects cannot exceed the parent's grants. Treat history, native registry and executable source as a consistency boundary.

## Native Home and portable SSSS UI chunks — 2026-11-08

```
plugin.json
  ui.home = "home"                       ui.design_tokens = "DESIGN.md"
  ui.elements: home (panel, ui/home.js)   card (legacy, ui/card.js)
DESIGN.md        YAML frontmatter tokens + component recipes (CmdSmith)
ui/home.js       <tr-composable-cli-home>, imports nothing, tokens only
ui/chunks/*.md   one ui-chunk:chunk per manifest operation (13), raw HTML body
```

**Home data flow.** On connect: `status --json` and `list --json` in parallel. Selecting a command runs `show <name> [scope flag] --json` and `history <name> [scope flag] --json`. The scope flag is derived from the list item: `--global` for `global`, `--group <id>` for `group` (id = parent directory name of `path`), none for `project`. `host.run` results are normalized: an object is used as-is, a string is parsed as JSON, and an object with a string `stdout` is parsed from `stdout`. A result with `ok: false` or a parse failure becomes an explicit error state for that region. With no host, every region reads "Unavailable: no Total Recall host connection."

**Mutations.** `test <name> --json` shows `ok`, `exitCode`, `signal`, `testFile` and the captured `stdout`/`stderr`. `rollback <name> <version> [scope]` takes a version chosen from history. `remove <name> [scope]` arms on first click and runs on the second. After any mutation the Home re-reads `list`, and `show`/`history` for the selection, instead of patching local state.

**Tokens.** Frontmatter groups map to CSS variables as the plugins skill describes: `colors.<n>` → `--color-<n>`, `spacing.<n>` → `--spacing-<n>`, `rounded.<n>` → `--radius-<n>`, `typography.<style>.<prop>` → `--typography-<style>-<prop>` (kebab case), `font-family.<n>` → `--font-family-<n>`. The Home declares the tokens it needs in `ui.elements[].tokens`. Recipes in `components` (`forge-header`, `verb-row`, `risk-badge`, `inspector`, `action-primary`, `action-danger`, `status-line`, `op-sheet`, `field-list`) are applied with `data-design-component`.

**Chunk contract.** Each chunk's `operations` lists one exact manifest subcommand name. `data` entries use `operation:` followed by a JSON Pointer into verified `--json` output; `*` marks every element of an array (for example `list:/*/risk`). Chunks for operations without JSON output omit `data`. `panel: home` appears only where the Home really performs that operation.

The manifest lists names such as `color-background`. Styles use `var(--color-background)` from the compiled design.

`commandList` provides the same inventory to Home, CLI and the agent library. It skips files ending in `.test.mjs`. The manifest registers Home only.

Native Home accepts the existing structured CLI result on both exit paths. The bridge carries structured failure output in the error message and Home parses it before rendering the outcome. Ordinary transport errors still display as errors.
