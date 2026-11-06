# COMPOSABLE_CLI_CARD — Audit

> **Project Prefix**: `COMPOSABLE_CLI_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Status**: Complete
> **Audited commit**: ace5dac79e98a8bb16cec9a9c21100d7f23a128c

---

## Process note
None. Audit is written first before any subsequent documents or code modifications.

## 1. Scope and method
- **Request being audited for:** Eradicate legacy card template containing copied 3-box metric strips (`.telemetry-row`), terminal output stdout text sinks (`#card-out` / `.terminal-deck`), unreferenced dashboard tokens, and phantom secret declarations. Replace with an authentic, purpose-built command pipeline forge console.
- **Repositories / paths in scope:** `/Users/gregoryiteen/github/tr-plugin-composable-cli/ui/card.js`, `/Users/gregoryiteen/github/tr-plugin-composable-cli/ui/DESIGN.md`, `/Users/gregoryiteen/github/tr-plugin-composable-cli/plugin.json`, `/Users/gregoryiteen/github/tr-plugin-composable-cli/test/`.
- **Out of scope:** Core composed CLI engine logic (`src/index.mjs`, `src/compiler.mjs`).
- **Audit method:** Full source reading, AST pattern search, CLI execution tests, and `record.mjs` validator analysis.

## 2. Inventory
| Area | Path | Size | Authored / generated | Tracked in git |
|---|---|---|---|---|
| Card Face | `ui/card.js` | 13.9 KB | Authored (legacy template) | Tracked |
| Design Tokens | `ui/DESIGN.md` | 512 B | Authored | Tracked |
| Plugin Manifest | `plugin.json` | 4.6 KB | Authored | Tracked |
| Engine Core | `src/index.mjs` | 8.2 KB | Authored | Tracked |
| Test Suite | `test/composable-cli.test.mjs` | 11.4 KB | Authored | Tracked |

- **Entry points:** `cli.mjs` (CLI command), `ui/card.js` (Web Component `<tr-composable-cli-card>`).
- **Tracked but should not be:** None.

## 3. Runtime surface
### Routes / commands
| Route or command | Method | Who can call it | File:line | Notes |
|---|---|---|---|---|
| `status` | CLI | Operator / UI | `cli.mjs:12` | Subcommand implementation status |
| `list` | CLI | Operator / UI | `cli.mjs:12` | Lists registered composed commands |
| `library` | CLI | Operator / UI | `cli.mjs:12` | Returns JSON library of composed verbs |
| `history` | CLI | Operator / UI | `cli.mjs:12` | Version snapshots of composed commands |
| `create` / `update` / `remove` | CLI | Operator | `cli.mjs:12` | Command lifecycle mutations |

### Scheduled jobs and background processes
None. Engine executes synchronously on invocation.

### Environment variables
None required.

## 4. Data and state
| State | Location | Format | Writer | Personal data? | Deployed / synced? |
|---|---|---|---|---|---|
| Composed Commands | `.agent/commands/*.mjs` | JavaScript modules | Engine | No | Project git or global brain |
| Version Snapshots | `.agent/commands/history/` | Filesystem snapshots | Engine | No | Local filesystem only |

## 5. Integrations
| Service | Account / credential | Where the credential comes from | Used at |
|---|---|---|---|
| None | N/A | No third-party APIs used | Standalone local command composition |

## 6. Security and privacy
- **Authentication:** Local CLI and host-mediated execution.
- **Risk Posture:** Composed commands execute with explicit `@risk` annotations (`read`, `write`, `destructive`, `send`).
- **Phantom Secret:** `plugin.json` declares `COMPOSABLE_CLI_AUTH_TOKEN`, but no code reads or uses it. Triggers validator failure.

## 7. Standing-rule conflicts
| Rule (source) | Conflict found | Evidence | Finding |
|---|---|---|---|
| `invariants-297721bb` (No templates) | Stamped-out 3-metric strip and terminal readout box | `ui/card.js:196,403` | `A-001` |
| `invariants-4f742f48` (Bespoke design) | Raw terminal stdout text sink (`#card-out`) | `ui/card.js:70,408` | `A-002` |
| Design Tokens | 16 raw hex codes outside token declarations | `record.mjs` warning | `A-003` |
| Motion Invariant | Missing `prefers-reduced-motion` media queries | `ui/card.js:150` | `A-004` |
| Secrets Invariant | Declared unused secret failing auth resolution | `plugin.json:15` | `A-005` |

## 8. Quality baseline
- **Host and command:** Mac mini (`darwin-arm64`), `npm test`.
- **Result:** 28 tests pass, 0 fail.
- **Record Validator:** 17 passed, 1 failed (`A-005`), 5 warnings (`A-001` to `A-004`).

## 9. Debt and dead code
The `#card-out` element is used as an untyped text dump for multiple actions, failing to render structured command definitions, pipeline steps, or version history.

## 10. Deploy and operations
- Shipped as standard Total Recall plugin package via npm (`tr-plugin-composable-cli`).
- Rebuilding card face has zero breaking impact on CLI commands.

## 11. Content and product fit
Card claims to be "CmdSmith Pipeline Forge" but renders a generic 3-box metric strip and terminal box instead of an interactive command forge, risk badge roster, and pipeline inspector.

## 12. Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| A-001 | P0-critical | Template layout using `.telemetry-row` metric strip | `ui/card.js:196` | Violates no-template rule | Replace with bespoke Command Forge Matrix | fix in this project |
| A-002 | P0-critical | Raw terminal output box dumping CLI stdout | `ui/card.js:408` | Unusable text dump | Replace with structured Command Inspector | fix in this project |
| A-003 | P1-high | 16 raw hex values outside token declarations | `record.mjs` | Inconsistent styling | Declare `--face-*` token block | fix in this project |
| A-004 | P1-high | Missing reduced motion accessibility rules | `record.mjs` | Accessibility failure | Implement `prefers-reduced-motion` | fix in this project |
| A-005 | P1-high | Phantom unused secret `COMPOSABLE_CLI_AUTH_TOKEN` | `plugin.json:15` | Validator failure | Remove unused secret declaration | fix in this project |

## 13. Impact on the requested change
Resolving findings A-001 through A-005 delivers a completely bespoke, highly functional command forge console.

## 14. Decisions
| Question | Recommended default | Answer |
|---|---|---|
| What structured data should the card display? | Live composed verbs, risk levels, parameter inputs, and version histories | Adopted |
| Should phantom secret be removed? | Yes, `composable-cli` is local-only with no external token dependency | Adopted |

## Completion checklist
- [x] Sections 1–14 filled
- [x] Baseline tests run before any change (28/28 pass)
- [x] Every finding has a severity and disposition
- [x] `Audit Status` set to Complete on audited commit `ace5dac79e98a8bb16cec9a9c21100d7f23a128c`

## Composable CLI backend and runtime acceptance — 2026-11-05

Current Mac mini baseline from a disposable copy of the working source (base `ace5dac` with local changes) and already installed dependencies. `npm test` exited 0. 29 Node tests passed. Installed-host, hardware and provider receipts remain separate.

**CC-B01 (P1, PIC-043)**. `cli.mjs:266–279` locates a test file and prints prose even under `--json`. It does not execute the test. `cli.mjs:281–311` copies promotion files without establishing manifest discoverability or verified dispatch. `src/registry.mjs:191` now recomputes the restored code digest, so the prior stale-digest claim in PIC-042 is superseded by source evidence. Native operation, failure recovery and compiled registry consistency still require proof.

**CC-B02 (P1)**. `plugin.json` declares the installed CLI and no standalone capability. Scope resolution, verified parent/child effects and compiler refresh need acceptance through normal host and authenticated developer API entry points (Total Recall DEV-API-06). A library list or card inspector proves discovery only.

Reviewed [Node's test runner](https://nodejs.org/api/test.html) and [child process exit/error contract](https://nodejs.org/api/child_process.html) on November 5.
