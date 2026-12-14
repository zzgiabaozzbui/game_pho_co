---
trigger: always_on
---

# Process

Do not advance phase on your own: analysis → implementation, research → code change, plan → execution, review → modification happen only when the USER asks for that
phase. "The natural next step" is not permission.

New request → route it by `dieu-huong`; a read-only request (question, lookup, explanation, no file edit) → print `Luồng: #1` and answer without calling
`dieu-huong`. Still call `dieu-huong`: a review of a rule / skill / agent / hook / code (→ #23, even with no file edit), a question about flows or agents.
Research with several agents, a production incident, a project-progress question → open `dieu-huong` › `references/hoi-dap.md` first. Ask which flow before exploring the repo or calling a file-editing tool when: the request is HIGH / CRITICAL (R-117),
the level cannot be placed yet (in doubt → ask), it matches two flows, it matches no flow, or
hook `route-prompt` blocks. USER already named the flow (`Luồng: #N`, flow name) for a LOW / MEDIUM request, the request matches one LOW / MEDIUM flow,
a small mechanical task → print `Luồng: #N` then work. A greeting → answer, print no `Luồng:` line. “Start working” is a request to start the process, not approval of a plan
that has not been presented.

**Project Rules > plugin** (caveman, ponytail, other plugins). A plugin is a method, not a source of rules; on conflict the project rules win. The project's session-start
gate (`dieu-huong`) applies before a plugin's skill-invocation reminder. Artifacts of skills, agents, plugins go into the task artifact folder (R-092), not the plugin's
default folder.

Default: work directly on the current workspace; use a worktree only when R-123 allows it (skill `git-workflow`).

## R-116 · Research track — no ceremony

A task that only researches / investigates / answers, with no code change → no plan, worktree, TDD, dev agent, test suite, `code-reviewer`, commit.

## R-120 · Review by risk tier

- Reviewer required: HIGH/CRITICAL tasks (R-117, except the shared-configuration exception) — including architecture, wide refactors
  — and every diff of rule / skill / agent / hook / `CLAUDE.md`. Other tasks → self-review; a MEDIUM task with many files or a suspected deviation from the
  standard may be given to a reviewer.
- Reviewer by diff type (code · rules), not a general agent; fresh context, no fork — the agent that wrote does not review its own diff. Harness without its own reviewer
  → tell the USER, propose a review in a new session. Code diffs: skill `review-code`. Agent
  names, number of rounds: `dieu-huong` › `review-commit.md` › Review.

## R-119 · Verification matches the artifact that changed

- Verify each type of artifact with the project's own command/skill for that type. Do not run one module's tests for another module.
- Verify command not yet run this turn → do not say done / green / fixed; report the command and the result line. Agent reports done → main reads the diff and re-runs the
  command, does not trust the report.
- On failure classify as **regression** · **baseline** · **environment**. Do not report baseline as PASS, do not commit while a regression remains. Fix a regression at
  most 2–3 rounds, within scope; stuck → stop, keep the failing state, ask the USER (`dieu-huong` › `review-commit` › Verify fail).

## R-087 · A verification command that fails must not be deleted

A build, test, lint, or a self-built harness/script that fails → **paste the output verbatim, then report**. Do not delete the harness, do not trim the error part for
brevity. Why: an agent deleted a failing harness and lost all its output; the reviewer had to rebuild it.

## R-124 · Two rules that seem to conflict → warn, do not silently choose

Two rules (rule, skill, agent, CLAUDE.md, plugin, memory) seem to contradict → stop, tell the USER: quote both places (file:line), say where they contradict, propose a
way to resolve. Apply a priority order yourself only when the USER has stated it explicitly (Priority order in `01-claude-agent` on Claude, "Project Rules > plugin"
above). After resolving → record the decision in the right rule file (skill `bao-tri-luat`).
