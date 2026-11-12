---
type: command-system
title: Command System Architecture  
description: Describes the architecture and implementation of the CLI command system, including command creation, registration, versioning, and execution workflows.
tags: [cli, commands, registry]
sources:
  - id: openwiki-source-3daa3c0c2bfe00cb426cf459
    resource: repo://src/command.mjs
  - id: openwiki-source-f90d4cc4e5fe713bf843ecab
    resource: repo://src/registry.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-10T20:01:54.282Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-12T21:41:35.656Z
---

The Command System provides the core infrastructure for registering, managing, and executing CLI commands in Total Recall. It handles:

- Command creation and registration
- Version control and history tracking  
- Execution workflows
- Risk validation and lifecycle management

## Key Components

### Command Creation

Commands can be created from:

1. **Inline Code**: Direct JavaScript code snippets (`commandCreate`)
2. **Plugins**: References to plugin handlers (`generatePluginCommand`)
3. **Skill Configurations**: Skill-specific configuration commands (`generateSkillConfigCommand`)

Each command is validated for:
- Name format (lowercase kebab-case)
- File path safety
- Risk level compliance
- Background execution permissions

```javascript
// Example: Creating a command from inline code
commandCreate({
  name: 'custom-task',
  code: 'console.log("Hello World");',
  description: 'Example custom command',
  risk: 'write'  
});
```

### Command Registration

Every command is registered with a corresponding SSSS document containing:

```yaml
id: uuid
name: command-name
scope: project|group|global  
risk: read|write|money|etc
version: 1
description: Command purpose
background_allowed: true|false
code_sha256: hash
source: inline|plugin|skill
```

The registry persists command metadata and version history while maintaining integrity through SHA-256 verification.

### Version Control

The system provides built-in versioning through:

```javascript
// Snapshots current version before updates
snapshotForHistory('command-name', commandsDir);

// Lists available versions  
listHistory('command-name', commandsDir); 

// Rolls back to specific version
rollback('command-name', 2, commandsDir);
```

Each version is stored in a separate `.mjs` file under the command's history directory.

### Execution Workflow

Commands follow a standardized execution pattern:

```javascript
if (background) {
  // Fork process with I/O redirection
} else {
  // Run synchronously
  try {
    const result = await handler(args);
    handleExit(result?.exitCode || 0, result);
  } catch (error) {
    handleExit(error?.exitCode || 1, error);
  }
}
```

Supported features include:
- Background execution with PID tracking
- JSON output formatting
- Exit code handling
- Error propagation

## Architectural Considerations

Key design principles:

1. **Isolation**: Commands run in separate processes with controlled I/O
2. **Auditability**: Full version history with cryptographic verification
3. **Safety**: Rigorous validation of names, paths and risks
4. **Extensibility**: Support for plugins and skill configurations

The command system integrates with core components like:

- **[Resolution System](../concepts/resolution.md)**: For command discovery
<!-- openwiki: broken internal link [../architecture/registry.md] file "../architecture/registry.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- **[Registry Framework](../architecture/registry.md)**: For metadata storage
<!-- openwiki: broken internal link [../concepts/risk-management.md] file "../concepts/risk-management.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- **[Risk Management](../concepts/risk-management.md)**: For access control
