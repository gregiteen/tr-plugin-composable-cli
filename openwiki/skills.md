---
type: "Reference"
title: "Skills"
openwiki_generated: true
sources:
  - id: openwiki-source-1e89fafbaf0a783647a298fa
    resource: repo://.agent/skills/cli-agents/SKILL.md
  - id: openwiki-source-0a25264acd77c72aa4eafdd7
    resource: repo://src/library.mjs
  - id: openwiki-source-f90d4cc4e5fe713bf843ecab
    resource: repo://src/registry.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-09T21:37:00.248Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-12T20:58:43.061Z
---

## Skills System

You have access to a skills library that provides specialized capabilities and domain knowledge.

**Skills Locations**:
- **Primary Skills Path**: `/skills/` (higher priority)
- **Agent Skills Path**: `/.agent/skills/`

**Available Skills**:

Skills are organized into directories, each containing a `SKILL.md` file with detailed instructions and additional resources like scripts, evals, and references. Here are some of the available skills:

- **cli-agents**: Manage CLI agents.
- **code-mode**: Work with code mode.
- **code-quality**: Ensure code quality.
- **database**: Perform database-related tasks.
- **deploy**: Handle deployment tasks.

**How to Use Skills (Progressive Disclosure)**:

Skills follow a **progressive disclosure** pattern - you know they exist (name + description above), but you only read the full instructions when needed:

1. **Recognize when a skill applies**: Check if the user's task matches any skill's description.
2. **Read the skill's full instructions**: Use `read_file` on the path shown in the skill list above. Pass `limit=1000` since the default of 100 lines is too small for most skill files.
3. **Follow the skill's instructions**: `SKILL.md` contains step-by-step workflows, best practices, and examples.
4. **Access supporting files**: Skills may include scripts, configs, or reference docs - use absolute paths.

**When to Use Skills**:
- When the user's request matches a skill's domain (e.g., "deploy" skill for deployment tasks).
- When you need specialized knowledge or structured workflows.
- When a skill provides proven patterns for complex tasks.

**Skills are Self-Documenting**:
- Each `SKILL.md` tells you exactly what the skill does and how to use it.
- The skill list above shows the full path for each skill's `SKILL.md` file.

**Executing Skill Scripts**:
Skills may contain scripts or other executable files. Always use absolute paths from the skill list.

**Example Workflow**:

User: "Can you deploy the application?"

1. Check available skills above → See "deploy" skill with its full path.
2. Read the full skill file: `read_file(file_path, limit=1000)`.
3. Follow the skill's deployment workflow.
4. Use any helper scripts with absolute paths.

Remember: Skills are tools to make you more capable and consistent. When in doubt, check if a skill exists for the task!
