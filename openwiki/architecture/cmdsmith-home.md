---
title: CmdSmith Home
description: CmdSmith Home uses the host operation bridge to list commands, inspect records, and run selected management actions.
type: reference
tags: [ui, cmdsmith, catalog]
---

# CmdSmith Home

The manifest declares the `home` panel as `<tr-composable-cli-home>` from `ui/home.js`. The panel calls the host's `run(operation, args)` bridge. It loads `status --json` and `list --json` and uses the plugin list's per-match source paths. Selecting a row requests `show` and `history`. [Plugin manifest](../../plugin.json) · [Home panel](../../ui/home.js) · [List chunk](../../ui/chunks/list.md)

The panel offers a test action and shows the resulting output and exit status. Rollback uses a displayed history version. Remove needs a second click on **Confirm remove**. The panel reloads after rollback or removal and displays unavailable states for failed lookups or missing host access. [Home panel](../../ui/home.js)

The row path is used as part of its UI identity. The operations themselves are called with the command name and scope flags. Group addressing expects a legacy `groups/<id>` path segment, so a normal `group-<id>` store bucket cannot be addressed by that panel logic. Where multiple rows share the same name and scope, CLI resolution selects the entry for the lookup and the operation's write path still targets the local owner bucket. [Home scope arguments](../../ui/home.js) · [CLI read and write paths](../../cli.mjs) · [Store buckets](../../src/store-paths.mjs)

The `ui/chunks/` reference panels include [migrate](../../ui/chunks/migrate.md), [rekey](../../ui/chunks/rekey.md), [release](../../ui/chunks/release.md), and [sync](../../ui/chunks/sync.md). Browse [command management](../workflows/command-management.md) for the CLI operations those panels describe.
