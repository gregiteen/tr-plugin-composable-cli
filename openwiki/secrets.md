---
title: Secrets and authentication
description: The plugin declares no secrets and uses the host's Auth plugin for session verification.
type: reference
tags: [auth, secrets, composition]
---

# Secrets and authentication

The planned secret-management CLI previously described on this page is absent from Composable CLI. Its manifest declares an empty `secrets` array and an `auth` dependency with `session_verification: true` and methods `passkey` and `google-oauth2`. [Plugin manifest](../plugin.json)

The [`tr()` composition helper](workflows/command-execution.md) accepts an optional `stdin` value for its host subprocess fallback. It passes that value as subprocess input, separate from the verb's argument array. The in-process v2 handler context consists of `tr`, `json`, `dryRun` and `log`. [Composition helper](../src/compose.mjs)
