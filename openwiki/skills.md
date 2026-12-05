---
title: Skills
description: Describes the composable-cli skill shipped by the plugin and where its text lives.
type: reference
tags: [skills, composable-cli]
---

# Skills

The plugin declares one skill, `composable-cli`, at [skills/composable-cli/SKILL.md](../skills/composable-cli/SKILL.md) (`skills[]` in [plugin.json](../plugin.json)). It documents the `total-recall composable-cli ...` and `total-recall command ...` verbs, project identity matching, `rekey`, `release` and `sync`, the v2 command contract, risk classes and the `tr()` composition helper ([src/compose.mjs](../src/compose.mjs)).

It also covers app CLIs: an app's CLI is declared in its `plugin.json` (`commands`, `app_cli`, `tasks`, `ssss_schemas`) rather than hand-rolled, and every UI or API action has a matching CLI command.

Known mismatch: the skill lists `composable-cli upgrade <name>`, which `cli.mjs` does not implement ([CLI reference](cli-reference.md)).

The earlier version of this page described the generic Total Recall skills library (cli-agents, code-mode, deploy and others); those skills are not part of this plugin's source. Command lookup is documented in [Resolution System](concepts/resolution.md).
