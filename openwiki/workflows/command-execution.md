---
title: Command Execution Workflow
description: Run an argv-style command through the Total Recall host or invoke a v2 command with the composition helper.
type: guide
tags: [execution, composition, background]
---

# Command Execution Workflow

For direct execution, call `total-recall <name> [args…]` from the project where the command is visible. The plugin's directory provider exposes eligible registered `read` and `write` modules without v2 metadata. In a command created from an inline snippet, `run(argv)` makes the tokens after the verb available as `args`. The snippet controls its output. Use `total-recall <name> --help` to inspect the host's discovered command. [Store directory provider](../../src/store.mjs) · [Source generator](../../src/command.mjs) · [Direct dispatch test](../../test/resolve-store.test.mjs)

## Compose with `tr()`

Import `tr` from `tr-plugin-composable-cli/src/compose.mjs` in a JavaScript caller using the Total Recall CLI as its entry point:

```js
import { tr } from 'tr-plugin-composable-cli/src/compose.mjs';

const result = await tr('project-id', [], { json: true });
```

`tr(verb, args, options)` defaults `args` to `[]`, `json` to `true`, and `dryRun` to `false`. It resolves project, group, global, released and legacy sources using the [scope order](../concepts/resolution.md). A resolved module must declare `export const meta` to run here. It loads in-process, selects the default export or `main`, and passes `(args, { tr, json, dryRun, log })`. `handlerResult.exitCode` defaults to `0` and `handlerResult.data`, or the full result, becomes `data`. For gated risks, consult [risk management](../concepts/risk-management.md). [Composition helper](../../src/compose.mjs) · [v2 example](../../examples/commands/project-id.mjs)

For a verb without a custom match, the fallback runs the host script in a Node subprocess, appending `--json` when requested and piping optional `stdin`. The helper returns `{ ok, exitCode, data }` on success with the last parseable stdout JSON line supplying `result`, `data` or the parsed object. When JSON parsing yields no match it returns captured stdout as `data` and stderr as `stderr`. Execution errors can return an `error` field. [Composition helper](../../src/compose.mjs)

## Wrapped commands and background reports

`wrapCommandExecution` provides `--help` / `-h`, optional `--json`, and optional `--background` for handlers that use it. Foreground JSON uses `ok`, `exit_code` and `result`, or an `error` on failure. Background is enabled by `backgroundAllowed: true`. The generated `--from-plugin` wrapper uses the manifest command's `background: true` setting. Both return a PID and report path, re-run the entry point without `--background`, and send stdout and stderr to a private `<bucket>/reports/<name>-<uuid>.log`. The contract wrapper defaults to the current project bucket when no owner is provided. The generated plugin wrapper writes to the corresponding local bucket when launched from a synced generation. [Execution contract](../../src/contract.mjs) · [Plugin wrapper generator](../../src/command.mjs)
