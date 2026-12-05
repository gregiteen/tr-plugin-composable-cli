---
title: Project identity
description: Explains how a project is identified for command ownership, the matching order, and the rekey operation that moves older registrations.
type: concept
tags: [project, identity, rekey]
---

# Project identity

Sources: [src/project-identity.mjs](../../src/project-identity.mjs), [src/rekey.mjs](../../src/rekey.mjs).

## Matching order

`projectIdentities(cwd)` computes `current` as the first available of:

1. The normalized `git remote get-url origin` (host lowercased, trailing slashes and `.git` removed; an unparseable origin becomes `origin:<sha256>`).
2. The normalized `repository` field of the root `package.json` (supports `github:`, `gitlab:`, `bitbucket:`, `gist:` and `owner/repo` shorthand).
3. The brain `project_id` from `.agent/skills/total-recall/config/brain.json`.
4. `path:<realpath of project root>`.

The project root is `git rev-parse --show-toplevel`, else the nearest ancestor with a brain config or `package.json` repository. Because the package repository is consulted, a deployed package can match commands made from its Git checkout. The brain id and the path identity are returned as `previous` when different from `current`.

The identity is hashed into the project bucket name ([Command store](../architecture/command-store.md)).

## Rekey

`total-recall command rekey [--from <previous-identity>] [--json]` moves local registrations from each previous identity (brain id, path, and `--from`) into the current project bucket ([rekey.mjs:91-108](../../src/rekey.mjs)). For each project-scoped document it copies source, test and history, verifies the source hash, writes a `rekey-<sha>.json` receipt in history, writes the new document with `project` set to the current identity, then removes the old files. Conflicts (a different document, file content, or receipt at the destination) leave both entries intact and are listed in `errors`; the command exits 1 when any error occurred. Output: `{ to, moved, errors[] }`. An interrupted move can be resumed because the source document is deleted last.

See also [Resolution System](resolution.md) and [Store maintenance](../workflows/store-maintenance.md).
