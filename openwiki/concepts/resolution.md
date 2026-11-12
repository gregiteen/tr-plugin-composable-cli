---
type: system
title: Resolution System
description: Explains the resolution system, including how dependencies and configurations are resolved.
tags: [system, resolution, dependencies]
sources:
  - id: openwiki-source-c27eca0aff49be318cf0ed1f
    resource: repo://src/resolve.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-09T21:37:00.248Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-10T23:01:02.489Z
---

## Resolution System

The resolution system in OpenWiki is responsible for resolving commands, dependencies, and configurations across different scopes. It ensures that commands and resources are located and loaded in a predictable order, with higher-priority scopes taking precedence over lower-priority ones.

### Key Responsibilities

1. **Scope Resolution**: Determines the order in which scopes are searched for commands and resources.
2. **Shadow Detection**: Prevents name conflicts by detecting and warning about shadowed commands.
3. **Group Scope Search**: Resolves commands and resources from group memberships.
4. **Provenance Tracking**: Tracks the source and scope of resolved commands for auditing and debugging.

### Resolution Order

Commands and resources are resolved in the following priority order:

1. **Built-in Commands**: Provided by the OpenWiki core.
2. **Project Custom Commands**: Located in `<repo>/.agent/commands/`.
3. **Group Commands**: Resolved through project group memberships, with the nearest group taking precedence.
4. **Global Custom Commands**: Located in `~/.agent/commands/`.
5. **VFS Integrations**: Located in `<agentDir>/skills/total-recall/integrations/`.
6. **Plugin Manifests**: Matched by their `cli.command` field.

### Shadow Detection

The system detects and warns about shadowed commands to prevent unintended behavior. A command in a higher-priority scope will shadow a command of the same name in a lower-priority scope. Built-in command names are strictly reserved and cannot be shadowed.

### Group Scope Search

Group commands are resolved by checking the project's group memberships. The system reads group definitions from `~/.agent/skills/total-recall/groups/` and resolves the appropriate command directories for each group the project belongs to.

### Example Workflow

1. **Command Resolution**: When a command is invoked, the system searches for it in the resolution order until it finds a match.
2. **Shadow Check**: Before registering a new command, the system checks for shadowing to avoid conflicts.
3. **Group Resolution**: For projects in groups, the system resolves group-specific commands and resources.

### Functions and APIs

- **`getCommandTargets`**: Returns an ordered list of command directories for scoped resolution.
- **`resolveGroupDirs`**: Resolves group command directories based on project group memberships.
- **`detectShadow`**: Detects and warns about shadowed commands.
- **`resolveCommand`**: Resolves a command verb through the full scope chain and returns its path and source.

### Configuration

The resolution system can be configured via environment variables and project-specific settings, such as:

- `HOME` or `USERPROFILE`: Determines the location of global command directories.
- Project group memberships: Defined in `~/.agent/skills/total-recall/groups/`.

### Error Handling

The system provides clear error messages for common issues, such as:

- Attempting to register a built-in command name.
- Shadowing a command in a lower-priority scope.
- Missing or inaccessible command directories.
