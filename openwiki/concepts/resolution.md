---
title: Command resolution
description: Composable CLI resolves commands by project, group, and global scope using ownership, node targets, and legacy fallbacks.
type: concept
tags: [resolution, scope, projects, groups, nodes]
---

# Command resolution

The plugin reserves built-in Total Recall names. For other names its custom resolver checks the scopes in this order:

| Scope | Sources in search order |
| --- | --- |
| Project | Local store entry, released store entry, then `<project-root>/.agent/commands/`. |
| Group | Local entries for matching groups, released entries for matching groups, then `<agent-dir>/commands/groups/<id>/` for those groups. |
| Global | Local store entry, released store entry, `<agent-dir>/commands/`, `<project-root>/.agent/skills/total-recall/integrations/`, then `<agent-dir>/skills/total-recall/integrations/`. |

This order lets a project legacy command take precedence over a global store command. A legacy lookup emits at most one migration notice per process. The creation warning uses the second existing match, so one existing scoped match by itself is insufficient to trigger the shadow warning. The host handles built-in and plugin-manifest dispatch. When the plugin's composition helper finds no custom match, it calls the host. [Resolver](../../src/resolve.mjs) · [Store lookup](../../src/store.mjs) · [Scope and fallback tests](../../test/resolve-store.test.mjs) · [Composition helper](../../src/compose.mjs)

## Project and group identity

The project root is the Git top level when Git finds one. Otherwise the plugin walks up from the working directory looking for a brain configuration or a package with recognizable repository metadata, and falls back to the working directory. The project identity is selected in this order:

1. Git `origin`, normalized to host and repository path. For an unrecognized nonempty origin format, use `origin:<SHA-256 of origin>`.
2. The `repository` string or `repository.url` in `package.json`, normalized to the same format. The parser also recognizes `owner/repository` and `github:`, `gitlab:`, `bitbucket:`, and `gist:` shorthand.
3. `project_id` from `.agent/skills/total-recall/config/brain.json`.
4. `path:<canonical project root>`.

Normalization lowercases the host and strips trailing slashes and a trailing `.git`. A deployment with matching package repository metadata can use the same project registration as a Git checkout. [Project identity](../../src/project-identity.mjs) · [Identity tests](../../test/rekey.test.mjs)

Group definitions are read in filename order from `<agent-dir>/skills/total-recall/groups/*.md`. A group matches when an item in its `members` array equals the current normalized identity or brain project ID. The lookup uses direct membership and the filename's group ID. Within local or released entries, that group order controls precedence. [Group membership and filter](../../src/store.mjs)

## Node eligibility and host exposure

`nodes` is an optional array on the command record. An absent or empty array targets every node. The resolver uses an explicit node when provided by the caller, then `TR_NODE_ID`, then the system hostname. Only entries whose project or group owner and node metadata match are visible through the store lookup. Registry-backed discovery requires both a `cli_command` record and a regular source file. [Store filters](../../src/store.mjs)

The host directory provider applies an additional filter for `read` and `write` registrations whose files lack the v2 `meta` declaration. It returns directories with a `names` allowlist, so neighboring files outside the filter stay outside the provider even when they share a bucket. [Plugin manifest](../../plugin.json) · [Directory provider](../../src/store.mjs) · [Provider tests](../../test/resolve-store.test.mjs)

- [Command store paths](../architecture/command-store.md)
- [Rekey registrations after an identity change](../workflows/migrate-and-rekey.md)
