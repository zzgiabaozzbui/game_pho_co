# Thông tin project trước hành động theo stack

Read the consumer's `.apm/instructions/00-project-<project>.instructions.md` file (template in the kit README). Use only one project info file; several files claiming this role → report the conflict before any config-dependent action. No file yet → continue read-only or with mechanical work the rules allow; before stack-dependent implementation, report what is missing, do not guess.

Match the stack/renderer, module paths, implementing agent, standard skill/library/test/review/CRUD/permission/schema skills, verify commands and integration conditions against the real project. A field that does not apply is written `không có`; do not use that value to skip a mandatory gate. Call only an agent/skill/tool that exists in the harness or in a source the harness supports; seeing the name in the file is not enough. When missing, report the exact dependency or mapping to add and stop that step. Do not move work that requires a dev agent over to main or general-purpose on your own.

The profile only chooses project-specific parts: it does not loosen scope, the R-007 forbidden-model rule, CodeGraph/fallback R-008, credential/MCP R-017, red test before fixing (bugfix, behavior change from MEDIUM) (R-139), R-120 (`dieu-huong` › `review-commit` › Review) or the data check before every commit. Do not store credentials, connection strings, internal DB/host/IP names. MCP declares only the logical door names by role; do not create another connection on your own when a door is missing.

The executor opens the standard skill before code, the skill that guards an operation before that operation, and the full verify command before reporting done. Main hands off a prompt carrying the mapping and the matching gates. Keep the manual/agent-availability conditions per the package's target; do not infer that a rendered agent means the harness can dispatch it.

**Xong khi** the mapping for the upcoming step (agent, skill, verify command) is stated, or the missing part is reported and that step stopped.

## Repo nhiều stack

A repo with two or more stack packages loaded on the same file kind (e.g. `react-antd`, `nextjs`, `mobile-expo` all on `**/*.ts*`) → the project
info file must have a `Bản đồ stack` table: one row per root folder, stack, dev agent, standard skill, verify command (column headers: Folder · Stack · Dev agent · Standard skill · Verify).

- A file's stack = the row with the longest root folder containing that file. The standard skill and dev agent come from this row, not from
  another stack of the repo.
- A file in no row → tell the USER the row is missing, do not guess the stack. Shared non-UI code (e.g. a type library, API
  client) declares its own row with the matching dev agent (e.g. `node-dev`).
- A task touching files of two or more stacks → split by stack: each part gets one dev agent, one verify command of that stack. The part
  changing shared code goes first, the stack parts after.
- A multi-stack repo without the table → tell the USER the table is missing (template in the kit README › File thông tin dự án), stop the stack-dependent
  step. A single-stack repo → no table needed.

## Agent dev local khi chưa có gói

The kit rule requires handing logic from MEDIUM to the stack's dev agent (the stack dev agent for business logic, API contract, schema/SP, permissions, architecture from MEDIUM; `quick-fix` for mechanical work), not to `main` or `general-purpose`.
Stack with no package → the project creates `.apm/agents/<project>-<loai>-dev.agent.md` and declares the name in the project info file. No
agent yet → show the USER the template below, do not do it for them.

```md
---
name: <project>-be-dev
description: BE dev agent for <project> (<stack>). MANDATORY for business logic, API, schema from MEDIUM. Takes a task naming the files, returns the diff + verify command output.
model: sonnet
---
Read the project info file first. Call the project's standard skill (if any) before the first line of code.
Bugfix and behavior change from MEDIUM: red test first (R-139). Edit only the assigned files; when done run the full declared verify command.
Do not commit, do not call other agents.
```

The pinned model must be a permitted model (R-007). A local agent still goes through a reviewer per R-120.
