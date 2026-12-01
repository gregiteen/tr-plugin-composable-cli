# COMPOSABLE_CLI_QUICKSTART — Architecture

> **Project Prefix**: `COMPOSABLE_CLI_QUICKSTART`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-11-21
> **Based on audit**: COMPOSABLE_CLI_QUICKSTART_AUDIT.md (Complete, 9c97f61)

---

## Ownership

The plugin manifest and installed CLI define the command surface. The owner README documents it. The observed output is rendered locally into one evidence asset, [Local CLI screenshot](quickstart.png).

## Boundaries

Installed operations and custom commands use distinct metadata. The test runner executes code in a bounded subprocess. Creating, updating, promoting or rolling back a command changes its authorized scope.

The delivery changes documentation and evidence files. It leaves the plugin runtime, installed bundle, and generated wiki allocation under their existing owners.
