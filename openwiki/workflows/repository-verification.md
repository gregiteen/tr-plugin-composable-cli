---
title: Repository verification
description: The repository configures SSSS conformance and plugin compliance as fast gates and Node tests as a full gate.
type: reference
tags: [verification, code-quality, ssss, tests]
---

# Repository verification

The repository's Code Quality configuration defines these gates:

| Tier | Gate ID | Command |
| --- | --- | --- |
| Fast | `ssss-validate` | `npm run validate` |
| Fast | `plugin-compliance` | `total-recall code-quality plugin-check` |
| Full | `test` | `npm run test` |

`validate` runs `ssss conformance --engine`. `test` runs `node --test test/*.test.mjs`. The gate configuration uses the `javascript` toolchain, enables a global lock and sets its stale interval to 45 minutes. [Code Quality configuration](../../.agent/skills/code-quality/config.json) · [Package scripts](../../package.json)

The suite includes the [native entry-point contract](../../test/native-command-compatibility.test.mjs), [store and directory provider](../../test/resolve-store.test.mjs), [legacy migration](../../test/migrate.test.mjs), [project rekey](../../test/rekey.test.mjs), [release and sync](../../test/release-sync.test.mjs), and [UI chunk declarations](../../test/ui-chunks.test.mjs).
