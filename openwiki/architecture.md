---
type: "Reference"
title: "Architecture Overview"
description: "High-level overview of the system's architecture, including major components and their interactions."
tags: [architecture, components, cli]
verified:
  - by: openwiki/0.7.3
    at: 2026-11-10T21:31:04.343Z
sources:
  - id: openwiki-source-1e89fafbaf0a783647a298fa
    resource: repo://.agent/skills/cli-agents/SKILL.md
  - id: openwiki-source-13bed262a4a0a0fc641751fd
    resource: repo://.agent/skills/code-mode/scripts/verify-sandbox.sh
  - id: openwiki-source-fa5fb06bb81f1189e771fd4c
    resource: repo://.agent/skills/project-management/references/github_issue_mapping.md
  - id: openwiki-source-35db4dec4e17162505eff81f
    resource: repo://.agent/skills/start/references/runtime-contract.md
  - id: openwiki-source-75cbfb591123839220a5eca4
    resource: repo://.agent/skills/start/SKILL.md
  - id: openwiki-source-425bf5584636352d451c1f09
    resource: repo://.agent/skills/total-recall/memory-vault/index.md
  - id: openwiki-source-3daa3c0c2bfe00cb426cf459
    resource: repo://src/command.mjs
  - id: openwiki-source-f90d4cc4e5fe713bf843ecab
    resource: repo://src/registry.mjs
  - id: openwiki-source-c27eca0aff49be318cf0ed1f
    resource: repo://src/resolve.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-10T21:00:42.953Z" }
---

# Architecture Overview

The system architecture is built around a core CLI command system with extensible components for command creation, registration, resolution, and execution. Key components work together to provide a secure, versioned command execution environment.

## Core Components

### 1. Command System

The command system provides the foundation for creating, managing, and executing CLI commands. Key aspects include:

- **Command Creation**: Supports multiple sources including inline code, plugins, and skill configurations
- **Validation**: Enforces naming conventions, path safety, and risk levels
- **Execution**: Standardized workflow with background execution and JSON output support

```mermaid
graph TD
  A[Command Creation] --> B[Validation]
  B --> C[Registration]
  C --> D[Execution]
  D --> E[Version History]
```

### 2. Registry System

The registry maintains metadata and version history for all commands:

- **SSSS Documents**: Each command has an associated `.md` file with metadata
- **Version Control**: Snapshots are stored in `.history/<name>/` directories
- **Rollback Support**: Commands can be reverted to previous versions

### 3. Resolution System

Determines command execution precedence through a well-defined scope chain:

1. Built-in commands (highest priority)
2. Project custom commands
3. Group commands (resolved through project membership)
4. Global custom commands
5. VFS integrations
6. Plugin manifests

```mermaid
graph LR
  A[Built-in] --> B[Project]
  B --> C[Group]
  C --> D[Global]
  D --> E[VFS]
  E --> F[Plugins]
```

## Key Interactions

1. **Command Lifecycle**:
   - Creation → Registration → Execution → Versioning
2. **Shadow Detection**: Prevents command name conflicts across scopes
3. **Risk Management**: Validates command permissions against declared risks

## Extension Points

The system supports extensibility through:

- **Plugins**: External command handlers via plugin manifests
- **Skills**: Layered configurations with their own command interfaces
- **Custom Commands**: Project-specific functionality

## Design Principles

1. **Isolation**: Commands run in separate processes with controlled I/O
2. **Auditability**: Full version history with cryptographic verification
3. **Safety**: Rigorous validation of names, paths and risks
4. **Extensibility**: Support for plugins and skill configurations
