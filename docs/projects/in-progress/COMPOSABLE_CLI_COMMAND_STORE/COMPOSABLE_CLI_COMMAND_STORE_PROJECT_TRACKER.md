# COMPOSABLE_CLI_COMMAND_STORE — Project Tracker

- [x] Store root, identity and metadata (plan 1). Verified in `test/store.test.mjs` and `test/compile.test.mjs`.
- [x] Metadata resolution with legacy fallback (plan 2). Verified in `test/resolve-store.test.mjs`.
- [x] `migrate` (plan 3). Verified in `test/migrate.test.mjs`.
- [x] `release` and `sync` (plan 4). Verified in `test/release-sync.test.mjs` and through the native CLI in `test/compile.test.mjs`.
- [x] Restore native CLI help, list JSON, input exits, built-in refusal and the two-match shadow warning. Verified in `test/native-command-compatibility.test.mjs`.
- [x] Restore native JSON error streams and the plugin's default path-bearing list through both host CLI spellings. Verified in `test/native-command-compatibility.test.mjs` and `test/compile.test.mjs`.
- [x] Restore active-plugin help, bare status and unknown-operation exit. Compare both entry points with `e845891` for every verb's help, JSON success and errors, and exit code. See the comparison table in the audit.
- [ ] Restore inactive-plugin nested help. The isolated manifest comparison in the audit identifies `cli.answers_help` as the cause and records the native parity lost by either plugin-only toggle.
- [ ] Core `composedCommandDirectories` and `commandScopeDirectories` consume `storeCommandDirectories` in Total Recall (blocks plan 5)
- [ ] Gates, release, install on every node (plan 5)
- [ ] Fleet migration and cloud service verification (plan 6)

## Action Log
- `2026-12-01T00:32Z` | Claude Code (Opus 5.5) | Audit, PRD, architecture and plan written from Greg's decision `composable-cli-single-command-store`; rule `app-cli-via-tr-composable-cli` now names the store. |
- `2026-12-01T00:39Z` | Codex | Read the five project documents and recorded owner buckets, global-state containment and the core resolver dependency before implementation. |
- `2026-12-01T00:46Z` | Codex | Initial `npm test` run had 42 passes and 7 failures. Fixed macOS path canonicalization, fixture isolation and the new manifest argument names. |
- `2026-12-01T00:49Z` | Codex | Follow-up `npm test` run had 61 passes and 1 failure. Fixed a test helper name collision. The next run passed 62 of 62. |
- `2026-12-01T01:02Z` | Codex | Recovered the timeout session's edits onto `composable-cli-command-store`. Added the `command` alias and verified native management, including no repository `.agent` writes, with temporary homes and stores. |
- `2026-12-01T01:04Z` | Codex | `npm test` passed 64 tests with 0 failures and 0 skips using the checkout's installed Total Recall 3.52.9. `total-recall code-quality plugin-check` passed. |
- `2026-12-01T01:05Z` | Codex | `npm run validate` exited 0. Counts were 24/24 engine fixtures, 12/12 runtime, 8/8 operation regression, 9/9 asset pointer, 7/7 extension registry, 12/12 semantic/multilingual, 128/128 kernel/adapter/UI, 42/42 bundle/provisioning, 17/17 CLI smoke, 24/24 HTTP and 24/24 bridge. Release, sync and migration tests used fixtures only. |
- `2026-12-01T01:09Z` | Codex | The goal audit found native compatibility regressions at `b6e0129`. Recorded the fix against PRD requirement 7 and checked the native handler, alias transport, built-in registry and list projection in the installed host package. |
- `2026-12-01T01:11Z` | Codex | Ran the new native CLI regression suite against the `b6e0129` implementation. Node reported 11 tests, 0 passes and 11 failures. |
- `2026-12-01T01:13Z` | Codex | Reused the host's help, built-in inventory and command description reader. Restored list JSON, native input exits and the second-match warning. The same focused suite reported 11 tests and 11 passes. The Home panel requests the separate path-bearing view with `--paths`. |
- `2026-12-01T01:15Z` | Codex | `npm test` passed 75 of 75 tests with 0 failures, cancellations or skips. `npm run validate` exited 0 with 307 of 307 counted checks passed across the same eleven suites listed above. `total-recall code-quality plugin-check` passed. All command exercises used isolated fixtures. |
- `2026-12-01T01:20Z` | Codex | Reproduced missing path fields and native stdout errors through the host CLI at `17f5a41`. With the new regression tests, the focused suite reported 14 tests, 11 passes and 3 failures. |
- `2026-12-01T01:23Z` | Codex | Restored both default list contracts and native stderr for JSON failures. The focused native and compiler suites passed 20 of 20, including both spellings through a symlinked host executable. |
- `2026-12-01T01:23Z` | Codex | On the Mac mini with the checkout's installed Total Recall 3.52.9, `npm test` reported 78 tests, 78 passes and 0 failures, cancellations or skips. `npm run validate` exited 0 with 307 of 307 counted checks passed across the eleven conformance suites above. `total-recall code-quality plugin-check` passed. All command-store operations used isolated fixtures. |
- `2026-12-01T01:27Z` | Codex | Reviewed the five project documents and identified the plugin entry-point failures against `e845891`. The three focused regressions all failed on `aa5e88c`. |
- `2026-12-01T01:32Z` | Codex | Compared 118 CLI cases between the archived `e845891` and the job branch. The first full run reported 81 tests, 79 passes and 2 failures. Updated the assertions for the baseline plugin built-in message and native nullable risk, then added coverage for plugin validation and native mutation output and source. The focused suites passed 23 of 23. |
- `2026-12-01T01:32Z` | Codex | Recorded the comparison table in the audit. Verified that the current host rejects nested help before reaching an inactive plugin. Namespace help works. Tracked the host dependency without changing the live runner. |
- `2026-12-01T01:33Z` | Codex | On the Mac mini with Total Recall 3.52.9, `npm test` reported 83 tests, 83 passes, 0 failures, 0 cancellations and 0 skips. `npm run validate` exited 0 with 307 of 307 counted checks passed across the eleven conformance suites. All lifecycle operations used isolated fixtures. |
- `2026-12-01T01:44Z` | Codex | Reproduced inactive nested help on `e861066`. Four isolated manifest trials showed that `cli.answers_help: true` suppresses manifest help before activation. Omitting only the alias preserved the inactive rejection and lost native store status. Omitting only `answers_help` restored inactive help and changed the native help contract. Recorded the results in the audit. |
- `2026-12-01T01:45Z` | Codex | Added an isolated inactive-help regression marked TODO. It fails with exit 1 in the current manifest. In an archived trial that omitted `answers_help`, its assertions passed and the existing native namespace help test failed. Preserved both routing settings pending a choice between changing the host's help dispatch and accepting different native help. |
- `2026-12-01T01:45Z` | Codex | `npm test` exited 0 with 84 tests, 83 passed, 0 counted failures, 0 skipped, and 1 TODO reproducing the inactive-help failure. `npm run validate` exited 0 with 307 of 307 counted checks passed. `total-recall code-quality plugin-check` passed. |
