<!-- Rút từ github.com/obra/superpowers · skills/finishing-a-development-branch/ (MIT, © 2025 Jesse Vincent), bản 6.4.1. -->

# Xong nhánh — merge, PR, giữ

Use when the work on the task branch is done and you must decide where it goes. Source rules: R-015 (push and the "Push + PR" exception), R-114,
R-119. Do not use when running a plan (`subagent-driven-development`) before the final review.

## 1 · Verify

Run the full verify command of the artifact (R-119) on the tree about to be merged. Red → report, stop; do not ask for a choice yet.

## 2 · Môi trường

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
WORKTREE_PATH=$(git rev-parse --show-toplevel)
```

Record these three values before changing directory; §5 needs them.

| Trạng thái | Lựa chọn | Dọn |
|---|---|---|
| `GIT_DIR` = `GIT_COMMON` (normal repo) | Merge cục bộ · Push + PR · Giữ nguyên | no worktree |
| different, on a branch | Merge cục bộ · Push + PR · Giữ nguyên | §5 |
| different, detached HEAD | Push + PR · Giữ nguyên | do not clean — the harness manages it |

On the main branch → drop the **Push + PR** option; ask about push separately (R-015).

## 3 · Nhánh gốc

The base branch is written in the plan, in `Đã chốt`, or is the branch's upstream. Not sure → ask the USER to confirm; merging into the wrong base is hard to undo.

## 4 · Hỏi, rồi làm

One question with the ask tool (R-138; Claude `AskUserQuestion` · Antigravity `ask_question` · no ask tool → numbered
list): **Merge cục bộ vào `<gốc>`** · **Push + PR** · **Giữ nguyên**. Never add a delete option. Wait for the USER to choose.

**Merge cục bộ**
1. Go to the root directory of the main repo: `cd "$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)"`.
2. `git status --short` there: unfamiliar changes → stop, ask the USER (R-114). Clean → `git switch <gốc>`.
3. `git fetch`; `git log --oneline <gốc>..origin/<gốc>` shows commits → report, do not pull / rebase on your own (`SKILL.md` §3).
4. `git merge --ff-only <nhánh>` or `git merge --no-ff <nhánh>` — keep the sha; no squash / rebase when the plan already recorded shas.
5. Run verify again on the merge result. Red → stop, keep the branch and the worktree, investigate (a local merge can still be undone).
6. Green → clean the worktree (§5), `git branch -d <nhánh>`. Pushing the base branch is still asked separately (R-015).

**Push + PR** — the only exception to "always ask before push" (R-015): the USER chooses this option in that same turn. It covers one `git push`
of the task branch (not the main branch) to the configured remote and one PR / MR of that branch; no `--force`, no tag,
does not apply when running a plan before the final review.
1. `git push -u origin <nhánh>`; detached HEAD: `git push origin HEAD:refs/heads/<nhánh mới>`.
2. Create the PR / MR into `<gốc>` with the forge CLI (for example `gh pr create`, `glab mr create`) or the forge URL printed on push;
   follow the repo's PR template if there is one. Set the merge type for acceptance right when you create it:
   - Normal branch → squash: on GitLab add `--squash-before-merge` to `glab mr create` (creating via URL: tick the box "Squash
     commits when merge request is accepted"); GitHub has no flag at creation → write the line `Merge: Squash and merge` in the
     PR description.
   - Plan-run branch (the task's `progress.md` has a ``DONE — `<sha>` `` cell) → no squash, no rebase; the description says
     `Merge: giữ commit (không squash, không rebase)` so the sha in `progress.md` stays on the base branch.
   - The forge rejects the flag or the repo turned that merge type off → tell the USER, do not change project settings on your own. Never turn on auto-merge on your own.
   Report the URL together with the merge type to choose on acceptance.
3. Keep the worktree: PR review fixes are made there.
4. Push rejected → report, stop (`SKILL.md` §3).

**Giữ nguyên** — report: keeping branch `<tên>`, worktree at `<đường dẫn>`.

**The USER demands to drop the work** (not a choice in the question): list the branch, the commits and the worktree that would be lost; do it only when the USER
types exactly `discard`. Then clean (§5) and `git branch -D <nhánh>`.

## 5 · Dọn worktree

Only after a green local merge, or after `discard`. Run from outside the worktree, using the values recorded in §2.
- `GIT_DIR` = `GIT_COMMON` → nothing to clean.
- Worktree created with git per `worktree.md` §3 → `git worktree remove "$WORKTREE_PATH"`, then `git worktree prune`.
- Refused because of uncommitted files → `git -C "$WORKTREE_PATH" status --porcelain -uall`, ask the USER: commit to the branch ·
  move to the main repo · delete. Never `--force` before the USER chooses delete.
- Worktree created by the harness (for example `isolation: "worktree"`, `EnterWorktree`) → let the harness clean it (Claude: `ExitWorktree`).

## Ngụy biện — không được, và vì sao

| Nghĩ | Thật |
|---|---|
| "Test xanh lúc nãy rồi" | That run only proved the tree at that time; run again on the tree about to be merged (R-119) |
| "Rõ là USER muốn merge" | Where to merge is the USER's choice; ask, then wait |
| "USER đồng ý commit, push luôn" | Agreeing to commit is not agreeing to push; only the "Push + PR" option counts as agreement, once (R-015) |
| "Nhánh gốc chắc là main" | Confirm or ask; merging into the wrong base is hard to undo |
| "`branch -D` cho gọn" | `-D` deletes unmerged commits too; only after the USER types `discard` |
| "`worktree remove --force` cho xong" | A refusal means files exist only there; `--force` deletes them permanently |
| "Push bị từ chối, `--force` là xong" | The remote changed; investigate, use `--force` only when the USER says so by name |
| "PR lên rồi, xoá worktree" | PR review fixes are made in that worktree; keep it until the merge is done |
| "Squash nhánh plan cho lịch sử gọn" | The task shas in `progress.md` become orphan shas on the base branch; a plan branch keeps its commits |
