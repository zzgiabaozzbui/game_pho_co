<!-- Rút từ github.com/obra/superpowers · skills/using-git-worktrees/ (MIT, © 2025 Jesse Vincent), bản 6.4.1. -->

# Worktree — tạo, nhận, baseline

When to open a worktree: R-123 in `SKILL.md`.

## 1 · Đã ở worktree chưa

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
git rev-parse --show-superproject-working-tree   # in ra đường dẫn → đang ở submodule, coi như repo thường
```

`GIT_DIR` differs from `GIT_COMMON` and it is not a submodule → already in a worktree: do not create another, report the path and the branch (detached
HEAD: the harness manages the worktree, create a branch when the work is done), go to §4.

## 2 · Tạo — tool của harness trước

The harness has a worktree tool → use that tool (Claude: `Agent` with `isolation: "worktree"` for a subagent, `EnterWorktree` for
the main session). Running `git worktree add` when the harness already has a tool creates a state the harness cannot see and cannot clean up.
No tool → §3.

Claude: by default a worktree is created from the default branch of `origin`, not from `HEAD`. To continue on an unpushed commit →
set `"worktree": { "baseRef": "head" }` in `.claude/settings.local.json` (personal, not committed), or create it with git (§3).
Editing committed settings → ask the USER first (`40-security`).

## 3 · Tạo bằng git

1. Folder: the project declares it in the project info file (`00-project-<project>`) → use that folder. Not declared → `.worktrees/` if it already exists, then `worktrees/`;
   both exist → `.worktrees/`; neither exists → `.worktrees/`.
2. `git check-ignore -q <thư mục>`: not ignored yet → stop, ask the USER (R-123); do not edit `.gitignore` and commit on your own.
3. `git worktree add <thư mục>/<nhánh> -b <nhánh>`. A separate sub-repo → create it from that repo itself (R-123).
4. Blocked (sandbox, permissions): the reason for opening the worktree is the USER's unfinished changes (R-114) → stop, ask the USER. Any other reason → work in
   place, tell the USER that the worktree could not be created.

## 4 · Baseline

Do not install dependencies on your own; missing → tell the USER the install command. Run the verify command of the artifact (R-119) before editing. Red → report,
ask the USER whether to continue or investigate; an existing failure does not count against the task (baseline, R-119).
Report: the worktree path, the branch, the verify result line.

## Ngụy biện — không được, và vì sao

| Nghĩ | Thật |
|---|---|
| "Obviously not in a worktree, no need to check" | A harness-created worktree and a submodule both fool the eye; run §1 |
| "`git worktree add` is faster than finding the tool" | The harness cannot see a self-made worktree and cannot clean it up |
| "The folder is probably already ignored" | Run `git check-ignore`; if it is not ignored, the whole tree gets committed by mistake |
| "Add `.worktrees/` to `.gitignore` and commit right away" | `.gitignore` is a file outside the task: ask the USER (R-123, R-015) |
| "Baseline later" | A dirty baseline makes every later failure ambiguous |
| "Done, `worktree remove --force` / `branch -D` to clean up" | Clean up per `xong-nhanh.md` §5; `--force` and `-D` delete permanently |
