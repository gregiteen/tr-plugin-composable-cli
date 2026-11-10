---
type: cli
title: Agent System
description: Architecture of the agent system for managing composable CLI commands, including command creation, execution, and lifecycle management.
tags: [cli, commands, agent]
verified:
  - by: openwiki/0.7.3
    at: 2026-11-09T21:37:00.248Z
---

## Agent System

The agent system provides a framework for creating, managing, and executing composable CLI commands. It handles command lifecycle operations and ensures safe execution through risk controls.

### Key Components

#### Command Creation
- New commands are created via the `create` subcommand
- Commands support description and risk classification metadata
- Commands can be created at project or global scope

```javascript
await IMPLEMENTED.create(['new-command', 'console.log("hello")', '--description', 'Sample command', '--risk', 'write']);
```

#### Command Execution
- Commands can be executed directly via their name 
- Execution is scoped to project or global context

```javascript
await IMPLEMENTED.read(['existing-command']);
```

#### Command Lifecycle
- Commands support full lifecycle operations:
  - Creation (`create`)
  - Reading (`read`)
  - Updates (`update`)
  - Removal (`remove`)
  - Version history (`history`)
  - Rollback (`rollback`)
  
```javascript
await IMPLEMENTED.history(['existing-command']);
```

### Risk Management

Commands are classified by risk level:
- `read`: Read-only operations 
- `write`: Modify state
- Advanced risks can be gated through additional controls

Risk classification enables:
- Safe command promotion
- Execution controls  
- Auditability

### Scope Management

Commands operate within scoped contexts:
- Project: Commands specific to current project  
- Global: Commands available system-wide
## Group: Shared commands across related projects

Scope is determined at command creation and preserved throughout the lifecycle.

See also:
- [CLI Usage](../workflows/cli-usage.md)
- [Skills Concepts](../concepts/skills.md)
