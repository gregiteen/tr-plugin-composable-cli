---
title: Resolution System
description: Explains how a command name is resolved across scopes, the command store, released copies and legacy folders, and how shadowing is detected.
type: concept
tags: [resolution, scope, shadowing, legacy]
---

# Resolution System

Sources: [src/resolve.mjs](../../src/resolve.mjs), [src/store.mjs](../../src/store.mjs).

## Order

`getCommandTargets` returns targets grouped by scope in the order project, group, global. Inside each scope, store targets come first, then legacy folders ([resolve.mjs:33-43](../../src/resolve.mjs)). Within the store, local entries precede released entries ([Command store](../architecture/command-store.md)). `resolveCommand` returns the first target containing `<name>.mjs`; it returns `{ path: null, scope: null }` for invalid names and built-in names.

Legacy folders (`legacyCommandTargets`, [resolve.mjs:21-31](../../src/resolve.mjs)), used only if they exist:

| Scope | Directory |
| --- | --- |
| project | `<project root>/.agent/commands` |
| group | `<global agent dir>/commands/groups/<id>` |
| global | `<global agent dir>/commands`, `<project root>/.agent/skills/total-recall/integrations`, `<global brain>/integrations` |

Using a legacy folder with `.mjs` files prints once: "Using a legacy command folder. Run total-recall command migrate to import it."

The earlier wiki listed built-ins, VFS integrations and plugin manifests as resolution levels. In this repository only built-in-name rejection and the integrations folders above remain visible; plugin manifests are not searched here.

## Filtering

A store entry is visible only when its scope matches, its `nodes` include the current node (`--node`, `TR_NODE_ID`, or hostname), project entries match the current [project identity](project-identity.md), and group entries name a group the project belongs to. Groups come from `<global brain>/groups/<id>.md` files whose `members` list contains the brain project id or the identity.

## Shadowing

`detectShadow(name)` throws exit 2 for built-in names (or returns `level: 'builtin'` with `throwOnBuiltin: false`). For other names it reports a shadow when the first matching target is not the first target in order. `shadowWarning` prints "Warning: '<name>' exists in scope '<scope>' but will be shadowed by a higher-priority scope." `create` prints this warning to stderr and continues.

## Core exposure

`storeCommandDirectories` hands core the read/write non-v2 command directories ([architecture](../architecture.md)).
