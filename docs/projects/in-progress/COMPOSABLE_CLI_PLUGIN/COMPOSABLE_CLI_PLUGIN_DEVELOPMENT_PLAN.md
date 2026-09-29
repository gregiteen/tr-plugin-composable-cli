---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — Development Plan
description: Phased plan for extracting and hardening the composable CLI as a plugin.
timestamp: 2026-09-28T00:00:00Z
tags: [project-management, development-plan, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — Development Plan

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 📋 Planned — **PRIORITY 1**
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
