# Sửa nhỏ · bugfix

> Before a stack-dependent step, apply `project-context.md`; agent/skill names in examples are used only when the project maps them correctly and availability is checked.

## Cơ học (typo, format, rename nội bộ)

Level LOW (R-117). Behavior changes → the Bugfix section below.

1. ≤ 1 file, a few lines → `main` edits itself. Spread over many files → agent `quick-fix`.
2. Light verify: BE build or lint of the exact FE file per stack.

## Bugfix

1. Call the Skill tool with `systematic-debugging`, find the root cause; do not edit files yet.
2. Score the level by **content**: a bug touching PII, auth, DB, SP → HIGH/CRITICAL, goes through the full process even with a one-line diff (R-117).
   Then open the matching case's reference in `rui-ro-cao.md`, stop this section.
3. Choose the fixer, hand off at step 5: cause 100% clear, one line → `quick-fix`. Unclear or touching business logic → the dev agent mapped for that kind of work and availability-checked (project-context.md).
4. A silently wrong BE bug (API succeeds but data is missing or overwritten) → call the data/BE review skill the project declares and has availability-checked before fixing; a BSSA project uses reviewing-backend-code when installed. A mandatory skill missing → report the blocker, do not skip the data check.
5. The person chosen at step 3 does: regression test per skill `kiem-thu` (R-139) → **see it red → write the test path into `.test-lock`** (Claude: a hook blocks editing that file;
   `.test-lock` already exists → ask the USER to add the line) → fix → green → tell the USER to delete the line in `.test-lock`.
6. Verify and handle failure per R-119; R-120 review (`dieu-huong` › `review-commit` › Review).
