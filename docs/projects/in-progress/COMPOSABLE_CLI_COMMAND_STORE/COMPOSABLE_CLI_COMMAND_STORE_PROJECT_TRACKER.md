# COMPOSABLE_CLI_COMMAND_STORE — Project Tracker

- [x] Store root, identity and metadata (plan 1). Verified in `test/store.test.mjs` and `test/compile.test.mjs`.
- [x] Metadata resolution with legacy fallback (plan 2). Verified in `test/resolve-store.test.mjs`.
- [x] `migrate` (plan 3). Verified in `test/migrate.test.mjs`.
- [x] `release` and `sync` (plan 4). Verified in `test/release-sync.test.mjs` and through the native CLI in `test/compile.test.mjs`.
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
