---
type: system-component
title: Command System
description: Defines how CLI commands are created, registered, executed, and versioned in the system.
tags: [CLI, commands, registry, versioning]
sources:
  - id: openwiki-source-3daa3c0c2bfe00cb426cf459
    resource: repo://src/command.mjs
  - id: openwiki-source-f90d4cc4e5fe713bf843ecab
    resource: repo://src/registry.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-09T21:37:00.248Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-10T23:01:02.489Z
---

## Command System
The command system provides a structured way to create, manage, and execute CLI commands within the system. Each command is backed by an `.mjs` file containing its logic and an `.md` file documenting its metadata and history.

### Key Components
1. **Command Definition**:
   - Commands are defined in `.mjs` files and can be:
     - Built-in (like `help`, `version`)
     - Custom (user-defined)
     - Plugin-based (from external plugins)
     - Skill-based (configuration for layered skills)
   - Command names must be lowercase kebab-case (1–64 characters).

2. **Command Execution**:
   - Commands expose a `run` or `default` function that accepts arguments.
   - Support for background execution (if enabled) via the `--background` flag.
   - JSON output support via the `--json` flag.

3. **Command Registry**:
   - Each command has an associated `.md` file describing:
     - Scope (project, group, global)
     - Risk level (e.g., `write`, `read`)
     - Version history
     - Owner, description, etc.
   - Metadata is managed via SSSS documents.

4. **Versioning and Rollback**:
   - Snapshots of command files are stored in `.history/<name>/v<version>.mjs`.
   - Supports rolling back to previous versions.

### Example Workflow
1. **Create a Command**:
   ```javascript
   commandCreate({
     name: "my-command",
     code: "console.log('Hello, world!');",
     description: "A simple greeting command",
     commandsDir: "/path/to/commands"
   });
   ```

2. **Register the Command**:
   ```javascript
   writeRegistry({
     name: "my-command",
     commandsDir: "/path/to/commands",
     scope: "project",
     description: "A simple greeting command"
   });
   ```

3. **Execute the Command**:
   ```bash
   total-recall my-command
   ```

4. **Rollback a Command**:
   ```javascript
   rollback("my-command", 1, "/path/to/commands");
   ```

### Built-in Commands
The system includes several built-in commands such as `help`, `version`, `status`, and `secret`. These commands cannot be overridden by custom or plugin commands.

```mermaid
graph TD
  A[Command Definition] --> B[Command Registry]
  B --> C[Execution]
  C --> D[Version History]
  D --> E[Rollback]
```

### Risks and Validations
- Commands can declare risks (e.g., `write`, `money`).
- Paths and plugin handlers are validated for safety.
- Built-in command names are reserved and cannot be reused.
