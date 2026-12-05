---
title: Risk management
description: Describes risk classes, the --yes gate and how nested calls inherit dry-run behavior.
type: concept
tags: [risk, safety, gate]
---

# Risk management

Sources: [src/risk.mjs](../../src/risk.mjs), [src/compose.mjs](../../src/compose.mjs), [src/contract.mjs](../../src/contract.mjs).

| Class | Default behavior |
| --- | --- |
| `read`, `write` | Runs without confirmation. |
| `money`, `dns-cert`, `production-deploy`, `secret-revoke` | Gated: without `--yes` the command prints its plan and exits 3. |

A v2 command declares its class in `export const meta = { risk }`. `tr()` checks the class before calling the handler; a gated call without `--yes` returns `{ ok: false, exitCode: 3, data: <plan> }`. Nested `tr()` calls inherit `dryRun`, and a gated nested call without `--yes` fails the parent with exit 3.

Registration validates the class (`validateRisk`); `create --risk` and `update --risk` reject unknown values with exit 2. Core exposes only `read` and `write` non-v2 commands as store directories ([architecture](../architecture.md)), and `promote` refuses gated commands because the destination plugin must preserve the confirmation boundary ([CLI reference](../cli-reference.md)).
