---
title: Risk management
description: Composable CLI uses declared risk to filter host dispatch and request confirmation during v2 composition.
type: concept
tags: [risk, composition, dry-run]
---

# Risk management

| Risk class | Host directory provider | v2 composition with a parsed `meta.risk` |
| --- | --- | --- |
| `read`, `write` | Eligible for argv-style registered files that pass scope and node checks. | Runs without confirmation. |
| `money`, `dns-cert`, `production-deploy`, `secret-revoke` | Excluded. | Requires `--yes` for normal execution. Without it the helper calls the handler with `dryRun: true` to get a plan. |

Risk metadata has two readers. For host exposure, the directory provider reads the registration's risk. For v2 composition, `tr()` parses the object literal in source under `export const meta = { … };` and uses its `risk` when parsing succeeds. The dry-run path invokes the handler, whose implementation must honor the flag. It prints the plan and sets process exit code 3, and `tr()` returns a result with `ok: false`, `exitCode: 3`, and `_riskGated: true`. [Store provider](../../src/store.mjs) · [Composition helper](../../src/compose.mjs) · [Risk module](../../src/risk.mjs)

`promote` accepts registered inline commands with matching source digests and a registry risk of `read` or `write`. The handler rejects gated classes at promotion. [Promotion handler](../../cli.mjs) · [Promotion tests](../../test/compile.test.mjs)

See [command execution](../workflows/command-execution.md) for composition arguments and output.
