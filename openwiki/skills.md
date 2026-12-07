---
title: Composable CLI skill
description: The plugin ships a Composable CLI skill and can generate configuration commands from project-layer skill schemas.
type: reference
tags: [skills, configuration, commands]
---

# Composable CLI skill

The manifest declares `composable-cli` as the plugin's skill ID and `./skills/composable-cli/SKILL.md` as its path. The skill describes command management, app CLI declarations, v2 composition, and bundle operations. Its `upgrade` example has no matching operation in the shipped handler. [Plugin manifest](../plugin.json) · [Composable CLI skill](../skills/composable-cli/SKILL.md) · [CLI handler](../cli.mjs)

To generate a configuration command, start in the project with its deployed `.agent/skills/<skill-id>/core/config.schema.json`:

```sh
total-recall command create <name> --config-for-skill <skill-id>
```

The native entry point rejects `--global` for this form. The generated command uses the running Total Recall package's `skill-config.mjs` when invoked through the host. It can also use the project-local runtime or the host module resolved at generation time. It passes the repository root and a usage prefix of `total-recall <name>` to `runSkillConfig`. [Native validation](../cli.mjs) · [Skill configuration generator](../src/command.mjs) · [Store-only skill configuration test](../test/resolve-store.test.mjs)
