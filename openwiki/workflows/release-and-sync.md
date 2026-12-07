---
title: Release and sync commands
description: Build a local SHA-256 command bundle and install its node-eligible contents as a read-only released generation.
type: guide
tags: [release, sync, nodes, sha256]
---

# Release and sync commands

## Build the bundle

```sh
total-recall command release --json
```

`release` writes `<store>/releases/commands.bundle.json` in `composable-cli-commands/1` format. It includes registered local source and SSSS records and their optional adjacent tests, with SHA-256 hashes for every included file. Entries marked `released: false` are also included. The bundle digest covers the serialized payload before `bundle_sha256` is appended. Its result includes `bundle`, `bundle_sha256`, `commands` and `published: false`. Deliver the local file and expected digest to the target node before syncing. [Bundle format and output](../../src/release.mjs) · [CLI handler](../../cli.mjs)

## Install a released generation

```sh
total-recall command sync <bundle> --sha256 <digest> --json
```

Run `sync` on the installation node. The target selector defaults to `TR_NODE_ID` or the system hostname. Use `--node <id>` to select another node ID for filtering while still writing to the local command store. `--sha256` pins the bundle to the supplied lowercase 64-character digest. [Sync handler](../../cli.mjs) · [Node selection](../../src/store.mjs)

Sync validates the bundle format, bundle hash, file hashes, registration metadata and source digest before applying node filtering. It validates entries even when they do not target the selected node. Eligible files are installed with mode `0444` in staged buckets. An atomic pointer replacement makes the new `.release-<uuid>` generation active at `released`, and the preceding generation is retained for readers that already resolved its paths. Results include `bundle_sha256`, `node` and `installed`. [Sync implementation](../../src/release.mjs) · [Release and sync tests](../../test/release-sync.test.mjs)

Inspect the new inventory with `total-recall composable-cli list --json`. A matching local command has precedence over the released copy within its scope. The synced generation contains the files listed in the bundle. Local history and reports live in their store buckets. [Resolution](../concepts/resolution.md) · [Store filters](../../src/store.mjs) · [Bundle contents](../../src/release.mjs)
