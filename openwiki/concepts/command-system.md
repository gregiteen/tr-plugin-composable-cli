---
title: Command System
description: Composed commands pair executable JavaScript modules with scoped registry records in the command store.
type: concept
tags: [cli, command-files, registry, versioning]
---

# Command System

A registered command has a `<name>.mjs` module and a sibling `<name>.md` record. The command name must match `^[a-z][a-z0-9-]{0,63}$`, and built-in names from the host are reserved. A source file can come from inline code, a plugin handler declaration (`--from-plugin`), or a project-layer skill schema (`--config-for-skill`). [Command source generator](../../src/command.mjs) · [Registry](../../src/registry.mjs)

## Source formats

- `total-recall command create` and `update` wrap a snippet in `run(argv)` with `args = argv.slice(3)` unless the snippet already declares `args`. If a line begins with `import` or `export` followed by whitespace, the native generator preserves the supplied module beneath its generated header. [Source generator](../../src/command.mjs)
- The `composable-cli` namespace wraps inline code in both `run(argv)` and a default function accepting `args`. Use the native spelling for complete modules. [Source generator](../../src/command.mjs)
- The v2 composition path identifies `export const meta = …` in source and calls the module's default export or `main` with `(args, context)`. The direct host directory provider excludes these files. [v2 detection](../../src/contract.mjs) · [Composition helper](../../src/compose.mjs) · [Store provider](../../src/store.mjs)

`--description` and `--risk` add `// @description` and `// @risk` tags to generated inline source when supplied. Update keeps existing tags when the flags are omitted. The registry stores metadata independently from those tags. For example, creation defaults the registry risk to `write` even when the native source lacks a `// @risk` tag. [Source generator](../../src/command.mjs) · [Create and update handlers](../../cli.mjs)

See [command management](../workflows/command-management.md) for CLI examples and [command store and registry](../architecture/command-store.md) for versions and record fields.
