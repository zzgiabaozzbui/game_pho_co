# Model choice — Claude part of R-007

When allowed to choose a model for a subagent: use the cheapest permitted model that meets the requirement and the checks; Opus only when the USER asks for it by name; an
agent with a pinned model still goes through the R-007 check. Do not turn on multi-agent orchestration just to increase reasoning. Do not run paid benchmarks on your own.
See `dieu-huong` › `review-commit.md` › Chọn model và effort.

# Agent delegation

Priority order: safety and hard boundaries (scope R-001..R-005, PII / credentials) → the roles and boundaries below → dev agent by stack (declared by the project) →
process skills (test, verify, review) → preferred way of working.

- General roles: `researcher` (read-only) · `quick-fix` (mechanical) · `code-reviewer` (code review) · `rule-reviewer` (rule review) · `verifier` (runs checks) ·
  `ux-tester` (tries the UI) · `design-critic`(`-web`) (UI critique). Dev agent by stack is declared in `00-project-<project>`; no package yet → local agent (`dieu-huong`
  › `project-context.md`). General roles other than `quick-fix` do not edit code.
- `main` edits on its own only when the task is LOW, ≤ 1 file, a few mechanical lines; coordination files / docs after the USER approves the content; or a plan task the
  USER chose to run inline (except tasks that need a dev agent below and HIGH/CRITICAL tasks, `subagent-driven-development` › 3c · Inline). Mechanical changes spread over
  many files or needing a clean context → `quick-fix`. Deep research over many files → `researcher`.
- Business logic, API contract, schema/SP, permissions, architecture (from MEDIUM) → must be given to the dev agent for the stack. HIGH/CRITICAL: dev agent → reviewer
  (R-120) → `verifier`. MEDIUM: review per R-120, main re-runs the check commands (R-119).
- Maximum depth 1: `main` → subagent. An agent does not call an agent, it only proposes the next turn in its report. Do not use an agent only for routing. Do not auto-run
  chains across several phases in place of the USER (`95-quy-trinh`).

## R-136 · Plugin agents go around the general roles

Do not use a plugin agent that pins a model forbidden by R-007, pins `haiku`, or reviews / investigates / edits on its own outside R-120, unless the USER calls that agent
by name. Calling by name does not waive R-007.
