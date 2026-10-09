---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — Development Plan
description: Phased plan for extracting and hardening the composable CLI as a plugin.
timestamp: 2026-09-30T00:00:00Z
tags: [project-management, development-plan, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — Development Plan

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 🚧 In progress — corrections and acceptance pending
> **Author**: Claude (Opus 5.5) with Greg Iteen
> **Date**: 2026-09-28

---

## Phase 0 — Safety net (before any extraction)
Put the three live global commands under version control, and add characterization tests for today's `command.mjs` and dispatch order, so the extraction can prove it changed nothing.

## Phase 1 — Repo and extraction
Create `tr-plugin-composable-cli` (LICENSE: The Workshop Collective LLC; white-label grep gate). Move `generatePluginCommand`, `generateSkillConfigCommand` and the `command` verb. Core gets the thin loader with the legacy fallback. Characterization tests must pass unchanged.

## Phase 2 — Contract and composition
`contract.mjs` (help/json/exit codes/background) applied to every command, v1 wrapper, `tr()` helper. Port `project-id`, `group`, `vercel-rotate` to v2 using `tr()`.

## Phase 3 — Registry, scopes, shadowing
`cli_command` documents, `list/show --json`, group scope via `project_group`, shadow refusal (built-ins) and warning (project over group over global), history and rollback, optional git backing.

## Phase 4 — Risk gates
Risk classes, dry-run default, exit 3, nested inheritance. `vercel-rotate` drops its hand-written guard in favour of the gate.

## Phase 5 — Tests and promotion
`command test` on the Mac mini, `command promote --to-plugin`, `command upgrade` v1 → v2.

## Phase 6 — Rollout
Install into total-recall, Dabber CRM, festech-modular and UltraChat brains; verify every existing `.agent/commands` file in each still runs. Update the Total Recall skill and agent quickstart.

## Verification
Every phase: full suite on the Mac mini; white-label grep gate; a before/after run of every command found in tracked repos' `.agent/commands/`.

## 2026-09-30 evidence and correction scope

This reconciliation supersedes earlier readiness claims wherever they conflict. The five canonical documents remain tracked in this repository. Source inspection covered the manifest, CLI, relevant modules and tests at HEAD `d8e67d5` plus the current worktree; pre-existing concurrent implementation edits were preserved. No implementation changed and no external-repository tests ran during this documentation review. An implementation checkbox means code exists, not that live behavior has been certified.

The Total Recall host owns discovery, installation and dispatch; this repository owns the capability implementation, extension declarations and functional UI. Central static previews are currently unwired; their fabricated displays must not be attributed to a working plugin runtime. No product mock, stub, placeholder, fixed success or simulated metric is an acceptable delivered capability. Synthetic fixtures remain appropriate inside tests. Missing configuration and unavailable services must report non-success explicitly.

Coordination: [Total Recall correction tracker](/Users/greg/Github/total-recall/docs/projects/in-progress/PLUGIN_IMPLEMENTATION_CORRECTIONS/PLUGIN_IMPLEMENTATION_CORRECTIONS_PROJECT_TRACKER.md). Host showcase UI ownership is coordinated through the [showcase tracker](/Users/greg/Github/total-recall/docs/projects/in-progress/PLUGIN_SHOWCASE_UI/PLUGIN_SHOWCASE_UI_PROJECT_TRACKER.md); the correction tracker above is the canonical cross-repository handoff.

### Active correction work

- [ ] **PIC-042 (P1)** Recompute hash from restored bytes; retain stable identity/history metadata; route canonical registry mutations through declared SSSS operations, leaving command files as validated projections. Verify: Rollback to distinct bytes yields matching SHA-256 and stable identity; rejected/unauthorized operations cannot change files; interrupted update is atomic.
- [ ] **PIC-043 (P1)** Implement real Mac mini test execution and full manifest-aware promotion; create plugin-owned command catalog/editor/run/history UI using actual registry and risk controls. Verify: Failing command tests return failure with actual logs; promoted verb resolves from clean installation; UI executes real safe command and displays real output; protected risk defaults to a real dry run.

### Final verification and release closure

- [ ] Export this exact worktree to the Mac mini and run `npm test` plus configured conformance/quality gates as bounded background jobs; retain command, revision, counts and failure evidence.
- [ ] Install in a clean brain and verify declared commands/UI and extension registration against real host dispatch and persistence.
- [ ] Walk through actual UI actions, failure/recovery, state persistence after restart and real output provenance; eliminate central fake preview dependencies.
- [ ] Record any live provider probe separately from synthetic unit tests; verify durable records and remove synthetic runtime artifacts.
- [ ] Reconcile manifest/package/docs, document rollback and packaging excludes, and check each correction only after its acceptance evidence exists.

Verification log, 2026-09-30: source/doc inventory only; no fresh external HEAD suite or live certification.
