---
name: subagent-driven-development
description: 'Runs an approved plan that has plan.md and progress.md when the USER types /subagent-driven-development, says "chạy plan", or chooses to run now at the plan approval step, delegating to agents or inline. Do not use when the plan is not approved.'
---

<!-- Thay hai skill chạy plan của github.com/obra/superpowers (MIT, © 2025 Jesse Vincent), bản 6.4.1. -->

# Chạy plan

**Run only when the USER explicitly asks to run the plan** (the commit exception when running an approved plan is in R-015). Do not load this skill on your own when the USER has not asked.
A request to run = a request for the whole execution phase, including fixes after review within the R-120 cap.

Two ways to run, fixed in `Đã chốt` (`references/chay-plan.md` §1): **delegate to agents** per `Ai làm` · **inline** (main does the work itself).
Read `references/chay-plan.md` first and follow it; the two sections below are step 3c of that framework, per the chosen way to run. Templates
for delegating and review: `references/giao-viec.md`.

Applies to both ways to run:

- A task that writes a rule / skill / agent / hook / `CLAUDE.md` whose wording is not verbatim in the plan → stop the task and wait for the USER
  to approve the wording before writing (`bao-tri-luat`), in every mode.
- **Mandatory dev agent line:** the dev agent for the stack handles business logic, API contract, schema/SP, permissions, and architecture
  from MEDIUM; `quick-fix` handles mechanical work.

## 3c · Giao agent

Per `references/giao-viec.md` › Implementer.

- `Ai làm` is a dev agent or `quick-fix` → delegate to that agent; the agent does not pin a model → set `model` per R-007.
- `Ai làm` = `design-critic`(`-web`) / `ux-tester` → delegate to that agent after the code task it checks; `general-purpose` → always pass `model` per R-007.
- `Ai làm` = `main` → main does it itself when the task is LOW, ≤ 1 file, a few lines, or a coordination file whose wording is verbatim in the approved
  plan.
- Several LOW tasks of the same mechanical kind → batch them into one `quick-fix` delegation, one report named after the first ID; never batch CRITICAL tasks.
- A task the USER chose to run inline (`Đã chốt`) that is not in the mandatory dev agent line and not HIGH/CRITICAL → main does it itself per 3c · Inline.

## 3c · Inline

- Step 2 (check before running) finds a task in the mandatory dev agent line or a HIGH/CRITICAL task → stop and run the whole plan the delegate-to-agents way (for a task the USER chose inline that is not in this group, that way to run still tells main to do it itself).
- Main does the task itself and writes `report/<ID>.md` itself.
- The separate review, the final review, and tasks whose `Ai làm` is `verifier` / `ux-tester` are still subagents (R-120). Findings
  of an inline task: main fixes them, then re-runs "Xong khi"; a task that changes rules with a CRITICAL/HIGH finding gets a confirmation round (R-120); other tasks get no confirmation round (R-120).
- Check the diff and commit per the `git-workflow` §0 table, row "Task của plan đang chạy".
