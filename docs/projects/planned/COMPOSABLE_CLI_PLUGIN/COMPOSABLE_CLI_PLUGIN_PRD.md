---
type: project_document
title: COMPOSABLE_CLI_PLUGIN — PRD
description: Requirements for the white-label composable-CLI plugin — the mechanism every Total Recall plugin and agent uses to grow new verbs.
timestamp: 2026-09-28T00:00:00Z
tags: [project-management, prd, total-recall, plugins, composable-cli]
---

# COMPOSABLE_CLI_PLUGIN — PRD

> **Project Prefix**: `COMPOSABLE_CLI_PLUGIN`
> **Kanban State**: 📋 Planned — **PRIORITY 1**
> **Author**: Claude (Opus 5.5) with Greg Iteen
> **Date**: 2026-09-28

---

## Product context

Total Recall is a desktop / in-IDE app in the same shape as Dabber CRM: a local daemon, CLI-first for agents, with a UI opened in the IDE's browser pane and a mobile UI for people. Its core is **SSSS Markdown files, the vector index over them, and files**. Everything else — domains, phone, text, secrets, stripe, mailcow, asterisk, supabase, ssss, openwiki, code-quality — is a white-label plugin.

The composable CLI is the plugin that makes the rest possible: an agent that needs a capability twice turns it into a verb, and every later agent on every machine calls it as `total-recall <verb>`. Plugins expose their capabilities through the same mechanism.

## Publisher

White-label plugin published by **The Workshop Collective LLC** (user direction 2026-09-28), like all other Total Recall plugins. The shipped plugin carries no operator identity beyond the license holder; installing apps supply their own product name and branding.

## Problem

See [audit](COMPOSABLE_CLI_PLUGIN_AUDIT.md). The mechanism works but lives inside core, gives hand-written commands no contract, has no composition helper, no provenance, no risk gating, no group scope, and leaves global commands unversioned.

## Goal

One open-source plugin repository (`tr-plugin-composable-cli`) that owns creating, composing, listing, testing, versioning and safely running custom verbs, with core keeping only a thin loader.

## Scope

### In scope
1. **Command lifecycle:** `command create|read|update|remove|list|show|history|test|promote` with `--json`.
2. **Contract for every command** (inline or plugin): `--help`, `--json` envelope `{ok, exit_code, data|error}`, documented exit codes (0 ok, 1 failure, 2 usage, 3 refused by risk gate), optional `--background` with report files, never print secret values.
3. **Composition helper:** `tr(verb, args, {stdin}) → {ok, exitCode, data}` injected into command bodies; runs in-process when possible, subprocess otherwise; always parses the `--json` envelope, never scraped text.
4. **Registry with provenance:** each command has an SSSS `cli_command` document (id, name, scope `project|group|global`, owner project UUID, group id, author agent, version, risk class, created/updated) next to its code.
5. **Scopes:** project, group (via `total-recall group`), global. Resolution project → group(s) → global, and `create` refuses or warns on any shadowing, including built-ins.
6. **Risk classes:** `read`, `write`, `money`, `dns-cert`, `production-deploy`, `secret-revoke`. Anything above `write` runs as a dry run unless `--yes` is passed, and prints what it would change.
7. **Versioning:** every `update` keeps the previous version; `history` and `rollback`. Global and group commands are backed by a git repository the operator chooses (not the plugin repo).
8. **Tests:** `command test <name>` runs a sibling `<name>.test.mjs` (node:test) on the Mac mini through the mesh.
9. **Instructions are composable too (user direction 2026-09-28):** the instruction surfaces carry a **Composable Commands** section that every compile rewrites from the command files themselves (project, then global; description and risk from `// @description` / `// @risk` tags or the file's header comment), and every `create`, `update`, `remove` and generated command triggers that recompile. One line per command, never duplicated, gone with the file, cannot drift from the code. **Shipped in core 2026-09-28** (`src/core/command-surface.mjs`); moves into the plugin with the rest.
10. **Nicknames — everything becomes a verb (user direction 2026-09-28):** anything runnable the agent can already see — npm scripts, repo launchers (`./dabber`, `./crm`), Makefile targets, integration actions, scheduled automations (launchd/cron/daemon tasks), plugin commands — can be tagged with a nickname and is then callable as `total-recall <nickname>` with the standard contract (`--help`, `--json`, exit codes, risk gate), listed in the instruction surfaces like any other command. No wrapper code is written by hand; the tag is the command. Goal: the agent knows its domain and can explore and run every integration, automation and command freely through one CLI.
11. **Promotion:** `command promote <name> --to-plugin <dir>` moves a proven inline command into a plugin manifest with its tests.

### Out of scope
- New runtime languages (Python commands are a later adapter).
- Remote command marketplace / P2P sharing (belongs to `PLUGIN_P2P`).
- The commands themselves (`project-id`, `group`, `vercel-rotate` move to their owning plugins after promotion; this plugin only hosts them until then).

## Success criteria
- Core `bin/total-recall.mjs` dispatch for custom commands is a thin call into the plugin; with the plugin absent, core still runs built-ins and prints how to install it.
- `project-id`, `group` and `vercel-rotate` run unchanged through the plugin and compose each other with `tr()` instead of subprocess scraping.
- `command list --json` shows provenance for every command; `command create` refuses a name that shadows a built-in.
- After `command create|update|remove`, the compiled instruction surfaces (CLAUDE.md, AGENTS.md, GEMINI.md…) show the change with exactly one rule per command.
- A `money`/`dns-cert`/`production-deploy`/`secret-revoke` command without `--yes` exits 3 after printing its plan.
- Full suite green on the Mac mini; white-label grep gate passes.

## Dependencies & risks
- Plugin contract (`metadata.plugin.schema.json`, `plugin-loader.mjs`) from `CAPABILITY_DEPLOYMENT_PLUGINS`.
- `TR_CORE_PLUGIN_SPLIT` (core must shrink to a loader without breaking existing `.agent/commands` files).
- **Backward compatibility:** existing `.agent/commands/*.mjs` in every repo must keep working with no edits.
- **Legal entity:** the plugin names The Workshop Collective LLC as publisher. The same business is currently registered with carriers as a sole proprietorship with no EIN; the LICENSE holder must match the entity that actually exists at release time.
