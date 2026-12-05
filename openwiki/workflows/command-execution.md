---
title: Command Execution Workflow
description: Step-by-step flow of how a composed command is resolved, gated and executed, including background runs and composition through tr().
type: guide
tags: [command, execution, workflow]
---

# Command Execution Workflow

Sources: [src/resolve.mjs](../../src/resolve.mjs), [src/compose.mjs](../../src/compose.mjs), [src/contract.mjs](../../src/contract.mjs), [src/risk.mjs](../../src/risk.mjs), [cli.mjs](../../cli.mjs).

## Plugin operations (`composable-cli ...`)

1. `run(argv)` in [cli.mjs:489](../../cli.mjs) detects native (`total-recall command`) versus plugin invocation, parses flags, and picks the subcommand (default `status`).
2. `--help` prints the manifest help; unknown subcommands exit 1 (native) or 2 (plugin).
3. Mutating subcommands run under a store lease ([CLI reference](../cli-reference.md)).
4. Result printing: strings are logged; `promote`, `migrate`, `rekey`, `release`, `sync` print a JSON envelope `{ ok, ... }` with `--json`. Errors print `{ ok: false, error }` (plugin form with `--json`) or `Error: <message>` and set the exit code (default 1).

## Running a composed command

1. Core resolves `total-recall <name>` using the directories from `storeCommandDirectories` and the legacy folders ([Resolution System](../concepts/resolution.md)).
2. The command's `run(argv)` or default export executes. Contract flags: `--json`, `--help`, `--background` (only when `background_allowed`).
3. Under `tr(verb, args)`: resolve; if the file is v2, import it, check the [risk gate](../concepts/risk-management.md), and call the handler with `{ tr, json, dryRun, log }`; otherwise built-ins run as a subprocess with `--json` and the last JSON line is parsed. Secrets go through stdin only.
4. Exit codes: 0, 1, 2, 3 ([contract.mjs](../../src/contract.mjs)).

## Testing

`test-path` locates `<name>.test.mjs`; `test` runs `node --test` on it with `NODE_TEST_CONTEXT` removed, a 120 s timeout, and returns `ok`, exit code, signal and output. Tests are executable code; read them first.

Related: [Command System](../concepts/command-system.md).
