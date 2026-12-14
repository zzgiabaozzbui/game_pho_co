---
name: writing-plans
description: Write plan.md + progress.md for a task whose intent (and spec, if any) is settled, so the USER can approve and then run it. Use when you need to "viết plan", "lập kế hoạch", "chia task", for HIGH/CRITICAL tasks (R-117), or multi-step features. Do not use when the request is still vague.
---
<!-- Rút từ github.com/obra/superpowers · skills/writing-plans/ (MIT, © 2025 Jesse Vincent), bản 6.4.1; §2 task code và §6 mục 8 theo bản 6.4.2. -->

# Viết plan

Input: `intent.md` (and `spec.md` if any), already settled in the artifact folder (R-092). The request is still vague → clarify first,
do not write the plan yet. The file structure is defined in `docs-standards` › `style.md` (rows `plan.md`, `progress.md`, R-132); this skill is
the method and does not redefine it.

## 1 · Bản đồ file

Before splitting tasks, list the files to create / edit and the job of each file. One file, one responsibility; files that change together live
together; follow the repo's existing structure.

## 2 · Chia task

- Task size follows `style.md` (one purpose, one verify command, ≤ 3 files). Add this test: split where a reviewer could reject this
  task and still approve the next one; setup, config and docs merge into the task that needs them.
- Each task: a section `### <ID>: <tên>`, a pointer to the spec section or acceptance line, `Ai làm` by role (the dev agent for the stack for business logic, API contract, schema/SP, permissions, architecture from MEDIUM; `quick-fix` for mechanical work; `design-critic`(`-web`) / `ux-tester` as a separate task after the code task when a screen changes per `dieu-huong` › `fe.md` › UI step 6; bulk text work with no code (translate, rewrite docs; rules / skills stay with main per `bao-tri-luat`) that fits no role → `general-purpose` with `model` set in the task per R-007, never in place of a dev agent; rule / skill diffs still go through R-120), and a **Xong khi** command
  that runs without a human (exit 0 = pass).
- `spec.md` has a new container or a new arrow in the contract table (`brainstorming` › `kien-truc.md` level 2) → the plan opens with a **vertical
  slice group**: the thinnest main flow that runs through every such container (with login if the flow needs it), sample data, no
  polish. Each task in the group has one stack and one `Ai làm`, and passes the contract gate (`subagent-driven-development` ›
  `chay-plan.md` §6); the last task of the group has a **Xong khi** that runs the flow's e2e. Later tasks build on this group. No new container
  / arrow → do not require it.
- The plan has a vertical slice group → the last task of each main flow (sequence in `spec.md`) carries the flow's e2e in its
  **Xong khi**. The e2e command follows the verify command the project declares; write web e2e tests per skill `kiem-thu` › `e2e.md`; not yet declared → the vertical slice group builds the e2e infrastructure, and a new dependency
  is stated in the lead-in to the plan approval question (§7). A system with no UI → API-level e2e. The e2e command is re-run by `verifier` or main (R-119).
- The **Interfaces** block (meaning in `style.md`): the implementer reads only its own task; this block is where it learns the name of the
  neighboring task.
- Code task: the signature in Interfaces (name, parameters, return type), the file that holds it, the values the spec fixes + the Xong khi command. Do not copy
  code bodies into the plan, except an algorithm that the signature and tests do not determine — state the reason right on the code block.
- Test step: test name + assertion, carrying the exact values from the spec.
- Rule / skill / agent / hook / `CLAUDE.md` task: the wording verbatim (`style.md`); if it is missing, `subagent-driven-development` stops the task and waits for the
  USER to approve the wording.

## 3 · Mục đầu plan

Front-matter `tao_boi` / `tao_luc` (R-132) · Goal (one sentence) · Architecture (2–3 sentences) · Spec · **Global Constraints** ·
**Review Focus**, meaning and cap in `style.md`. Review Focus: the most likely item goes first.

The artifact folder has `decision.md` → each `accepted` ADR in it gets one `Global Constraints` line: the decision sentence + the ADR
link. An ADR still `proposed` → add an **ADR** question to the plan approval question (§7). Approving the plan is not settling the ADR.

The plan has code tasks → one `Global Constraints` line: "New code follows R-169 (`30-claude-coding`): concise, each business rule in one place,
run the 5-question review before reporting done."

## 4 · Không để chỗ trống

These patterns are plan errors: "TBD", "làm sau" / "do later" · "thêm xử lý lỗi phù hợp" / "add appropriate error handling", "xử lý edge case" / "handle edge cases" · "tương tự Task N" / "similar to Task N" · type or
function names that no task defines.

## 5 · Ghi file

`progress.md` first (the R-132 table, every cell `TODO`, sections `Đã chốt`, `Đã thử, không được`), then `plan.md`: the table-check hook reports
an error when the order is reversed. No progress checkboxes, no Commit step inside a task (R-118).

## 6 · Tự rà

1. Spec coverage: each requirement points to a task; missing → add a task.
2. Gaps: scan for the patterns in §4.
3. Consistency: names and signatures in Interfaces match across tasks.
4. Review Focus: each line has a test in the task that owns it.
5. HIGH / CRITICAL: the plan states the reason, the risk (R-117) and has `rollback*` (R-133).
6. ADR: each `accepted` ADR in `decision.md` has a `Global Constraints` line.
7. Vertical slice, e2e: if `spec.md` has a new container / arrow then the plan opens with a vertical slice group; each main flow has a
   task that carries the e2e.
8. Proportion: the plan is many times longer than the spec (the intent if there is no spec), or code blocks take up most of the plan → the plan is copying code;
   replace code bodies with signatures, test names and assertions.

Fix in place, do not do a second review pass.

Plan is HIGH / CRITICAL (R-117), has both BE and FE tasks, or changes a contract → hand it to a reviewer by type (code plan →
`code-reviewer`, rule plan → `rule-reviewer`), template in skill `review-hien-vat` › Mẫu plan; one
pass covers both `spec.md` and `plan.md`. Reviewing a plan is not reviewing a diff, so it is outside the R-120 cap: one round, no
confirmation round. Fix findings in the plan before presenting it. A finding that demands a spec change, or a finding left unfixed → name it explicitly in
the lead-in before the Duyệt plan question (§7); the USER approving the plan approves the whole changed spec passage. Other plans are not handed off.

## 7 · Duyệt và chạy

The lead-in (chat text right before the question tool) states: unfixed plan review findings and the changed spec passage (§6), the new e2e
dependency (§2).

One call to the question tool (R-138; Claude `AskUserQuestion` · Antigravity `ask_question` · no question tool → numbered
list), ≤ 3 questions, plus the ADR and Dò ADR questions if any (> 4 questions → parallel calls, R-138), plus the **Luồng** question when the session is still on a read-only flow (`subagent-driven-development` › `chay-plan.md` §1):

- **Duyệt plan:** Chạy ngay, giao agent theo `Ai làm` (recommended) · Chạy ngay inline · Duyệt, chạy sau · Sửa plan.
- **Chế độ hỏi** (`subagent-driven-development` › `chay-plan.md` §5): 3 · Tự quyết (recommended) · 2 · Gom cuối · 1 · Hỏi ngay · Bỏ qua.
- **Nhánh** — only when on the main branch (R-015): Tạo nhánh mới (recommended) · Làm trên nhánh hiện tại (commit to the main
  branch) · Bỏ qua.
- **ADR** — only when `decision.md` has a `proposed` ADR, one question per ADR: Chốt `accepted` (recommended) · Giữ `proposed`.
  Settle → edit `trang_thai` and the index line (commit per R-015: `docs/adr/` is not a task artifact, list the files and wait for the
  USER to agree); add the `Global Constraints` line for that ADR to `plan.md` before committing the artifact. Keep `proposed` →
  the plan does not run right away: write `Đã chốt` as `Duyệt, chạy sau`, even if the Duyệt plan question chose to run right away.
- **Dò ADR** — one question per candidate (`grilling` › `adr.md` › Dò ADR): Ghi ADR `proposed` (recommended) · Không cần.

After the answers:
- `Sửa plan` → edit per the USER's words, ask again; the other answers are not used.
- Approved (every choice except `Sửa plan`) → write the `Đã chốt` section of `progress.md`: the plan approval line, how to run, mode, branch and the result of the ADR question
  (a question that chose `Bỏ qua` is not written). Commit the artifact per `git-workflow` (branch question `Bỏ qua` while on the main branch → ask the
  branch at the commit step), then write `plan_duyet` = `HEAD` into the `progress.md` front-matter and commit (R-132).
- No ADR chose Giữ `proposed` and the choice is "Chạy ngay, giao agent" → call the Skill tool with `subagent-driven-development`; "Chạy ngay inline" → `subagent-driven-development` (inline way of running). Run later → stop and state how to call it: `/subagent-driven-development <thư mục>` or say
  "chạy plan".

## Ngụy biện

| Nghĩ | Thật |
|---|---|
| "Copy the code into the plan to be safe" | A code task carries the signature + the check command; the code body is the implementer's job, except an algorithm that the signature and tests do not determine (§2) |
| "This task is like task 3, just reference it" | Write it in full; the implementer may read only this task |
| "The USER approved, just run it" | Run only when the USER chose to run at the approval question (exception: commit while running an approved plan, R-015) |
| "Ask for approval, then ask how to run" | One call to the question tool; a chained question costs one extra step |

## R-118 · Commit và cách chạy plan

- Skills and agents do not commit on their own: verify done → stop → tell the USER → commit per R-015. Green verify and GREEN tests ≠ permission to commit.
  The `Commit` step in a plan is done by main per R-015; the implementer skips it.
- Planning / execution workflow: the agent makes a **proposal** (`/subagent-driven-development`, hand to agents or inline), and the USER
  chooses how to run the plan (the plan approval question of this skill).
- Artifacts are written into the task artifact folder (R-092), **not** into the plugin's default folder (`95-quy-trinh`).
