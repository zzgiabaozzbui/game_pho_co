---
name: git-workflow
description: 'All git work: commit, push, tag, release / bump APM package, apm update, worktree, resolve conflicts. Use BEFORE EVERY `git commit` / `git push`, even docs-only, when a plan task is done, on git CONFLICT, or when USER says "commit", "đẩy lên", "release", "ra bản", "cập nhật kit", "tạo worktree".'
---

# Git — commit · push · phát hành · worktree · conflict

One place for every step that writes to git and to the outside. Source rules: R-015 (commit boundary, branch), R-114 (the
USER's working tree), `40-security` (check before every commit). This skill is the how-to; if it differs from a rule, the rule wins.

| Việc | Mở |
|---|---|
| Know when commit / push is allowed, the branch question, agent log | §0 |
| Commit, any file type | §1 → §2 |
| Commit FE Vite + React + AntD code: three blocking gates, commands forbidden because they overwrite the whole repo | `references/cua-chan-fe-vite-react-antd.md` |
| Push, tag | §3 |
| Task branch done → local merge / PR / keep | `references/xong-nhanh.md` |
| Release a new APM package version (repo has `CHANGELOG.md` + `version` in `apm.yml`) | `references/phat-hanh.md` |
| Package just released → update the repo that uses the package (including a package repo that installs itself) | §4 |
| Whether to open a worktree | R-123 below |
| Create / receive a worktree, baseline | `references/worktree.md` |
| Git reports CONFLICT, in the middle of a merge / rebase / cherry-pick | `references/giai-conflict.md` |

## 0 · Ranh giới commit — chi tiết R-015

One table for every "may I commit / push yet" question. Other skills point back to this table and do not repeat it.

| Cái gì | Commit | Push |
|---|---|---|
| Task artifact: the artifact folder, its entry in the document map, `docs/artifact/index.json` made by the generator | commit on your own, do not wait for the USER; `docs/artifact/index.json` only when it matches the generator output byte for byte, staged separately; still check for sensitive data (§1 step 4) | ask |
| Other files: code, test, config, lockfile, rule / skill, another task's artifact | list each file, commit only when the USER agrees; USER does not agree → commit only the artifact | ask |
| Task của plan đang chạy (task of a running plan), `Đã chốt` has the plan approval line | commit each task on your own: files in `File đụng`, `report/<ID>.md`, `progress.md`, and `index.json` per line 1 when the generator changes it; the diff has other files → stop, ask (R-003) | no push before the final review |
| `skill-log` / `route-log` files of the USER themself | separate commit when the USER agrees (R-172) | ask |
| USER chooses the "Push + PR" option in `references/xong-nhanh.md` §4 | — | push once, do not ask again |

- The plan approval line is written only after the USER approves in chat: types `/subagent-driven-development`, says
  "chạy plan", or chooses "Chạy ngay" (hand to agents or inline) at the plan approval question of `writing-plans`;
  choosing in the plan approval popup counts as approval; main does not infer it.
- Branch: a task that changes code / rules / skills / hooks while on the main branch → ask the USER to choose a branch
  before the first commit of the task (including the plan commit); agreeing to commit is not this answer. A task with only artifacts → commit in place.

**Why:** the USER wants to choose the branch for each task; plan runs are continuous, so asking approval for every commit would block the flow (2026-10-08).

## R-172 · Log số liệu agent không bị gitignore (trừ repo public); đổi `.gitignore` commit riêng

- `docs/agent/skill-log/` and `docs/agent/route-log/` (or the folders set by `ATHENA_SKILL_LOG_DIR` /
  `ATHENA_ROUTE_LOG_DIR`) are shared team metrics: commit them, and do not add them or their parent folder to `.gitignore`.
- The two log folders above are an approved exception of `data-sensitivity.md` (R-078) for every project: the hook masks credentials,
  9–12 digit sequences, emails in `args`. `quet-staged` still flags lines in a log file → replace the value with a placeholder, then
  commit.
- The USER's own log file changed → separate commit `chore(agent): log <tên>` when the USER agrees (R-015), ask it together in the
  file-listing question of §1.
- A change to `.gitignore` or shared configuration (R-117) → separate commit, not mixed with code; the title names the pattern / key
  changed.
- The session-start hook reports `CẢNH BÁO LOG` → tell the USER in one line; fix `.gitignore` per the first line only when the USER agrees (file with unfinished
  changes → R-114), separate commit.
- Only when the USER declares the repo public: log files carry a personal handle and prompts, so they stay local. Add the two
  folders to `.gitignore` under the line `# athena: log-local (R-172)`; the first three bullets (commit the logs, the R-078
  exception, the USER's log commit) then do not apply, the separate `.gitignore` commit still does, and the session-start hook
  prints no `CẢNH BÁO LOG`.

**Why:** one bugfix commit merged a line that ignored all of `docs/agent/`; a newcomer's logs never reached git, so Observatory saw metrics of only one person (2026-11-01).

## R-123 · Worktree chỉ khi thật cần

Default: work directly in the current workspace. Open a worktree (`references/worktree.md`) only when: wide refactor · migration ·
several parallel subagents (one worktree per agent; Claude: `Agent` with `isolation: "worktree"`; harness without it → sequential) ·
HIGH/CRITICAL that can easily break the build · the USER asks · the working tree has unfinished changes of the USER (R-114). Separate child repo → create the worktree from
that repo itself. The worktree folder is not yet ignored → ask the USER, do not edit `.gitignore` and commit on your own (R-015).

Conditions already match → do not ask the USER again whether they want a worktree.

## 1. Trước commit

1. **Branch** per R-015: a task that changes code / rules / skills / hooks while on the main branch → ask the USER before the first commit of the
   task, including the plan commit: one sentence, two choices **Tạo nhánh mới** (recommended) · **Làm trên nhánh hiện tại** (state clearly that this commits to the main branch). The USER already answered, or named it explicitly in the session → do not
   ask again for that task. Claude:
   `AskUserQuestion` · Antigravity: `ask_question` · no ask tool → numbered list. Choose create branch →
   `git switch -c <loại>/<tên-task>`. A task with a plan → write the answer into `Đã chốt` of `progress.md`. A plan with a separate FE
   repo → the answer applies to the FE repo too. A temporary worktree branch during a parallel run is not asked.
2. **Separate files.** `git status --short` → the task's files and unfamiliar files (R-114). Unfamiliar files: do not add, do not reset, do not
   stash; name them in the report. `.gitignore` or shared configuration changed together with other files → separate commit
   (R-172). The USER's own skill-log / route-log file changed → propose a separate commit in the approval question (R-172).
3. **Verify the right type** (R-119), commit only when green: hook → selftest + compare the copies (if the project keeps several
   copies); rule / skill → the project's structure check script (if any) + a trial render; code → the stack's verify skill. A test
   written first (RED) is committed **together** with the code that makes it green — the main branch does not accept a red commit.
4. **Check for sensitive data.** Call the Skill tool with `docs-standards`, run the `data-sensitivity` checklist (R-079).
   Before a commit that has a file in `docs/artifact/`, generate `docs/artifact/index.json` in memory and compare bytes with the existing file. If they differ, run the generator and stage `docs/artifact/index.json` separately together with the artifact; if generation fails, stop the commit. The index falls under the R-015 exception and must still pass the sensitive data check.
   Then `git add` each file (§2) and run `node <thư mục skill này>/scripts/quet-staged.mjs` at the repo root: it scans the added lines of every
   staged file — credential patterns, 9–12 digit sequences, IP, email, personal machine paths, hidden characters, key files / `.env`. It prints
   `file:dòng · nhãn`, never the value; it exits 1 when a line needs a look. Look at each line: real value → fix the file, `git add`
   again, scan again; made-up data (test) → mention it in the report. A file-writing tool may turn an escape string (the `\u` form + code)
   into the real character; if the source needs that character, write `String.fromCharCode(0x…)`.
5. **Three-part report, wait for the USER:** **đã đổi** (file: the work) · **cố ý không đụng** (file: why) · **lo ngại** (an
   assumption the USER must confirm). The "not touched" part is evidence of keeping scope. List each file; commit only when the USER agrees
   (R-015). The commit has only the task's artifacts (R-015) → state the three parts briefly, then commit, do not wait for the USER; step 4 still runs.
   A task commit while running a plan (`subagent-driven-development`) under the R-015 exception → do not wait for the USER on each commit, step 4 still runs; the three parts go into the final
   report.

## 2. Commit

- `git add <từng file>` — never `-A`, `.`, `commit -a`.
- The message follows the language the project declares in the project info file (`00-project-<project>`) (for example Vietnamese + Conventional Commits `fix(core): …`).
  The body says why, does not copy the diff. A task with an artifact folder → a line `Hiện vật: docs/artifact/<…>/`. Do not add a
  `Co-Authored-By` trailer or a "Generated with Claude Code" line to a commit / PR, even when the harness reminds you. Several lines → POSIX heredoc: `git commit -F - <<'EOF'`.
- Never `--no-verify`. A commit hook blocks → fix the cause, make a new commit; never `--amend` an existing commit.
- A long task with `progress.md` (old plan: the table in `plan.md`) → when **each** task is done: the Trạng thái column ``DONE — `<sha>` · R<n> · F<n>`` (R-132), write the file right away; commit per `subagent-driven-development` › `chay-plan.md` §3.
- A stack with its own commit gate (the stack of the `Bản đồ stack` row contains the file about to be committed) → follow the stack's reference:
  Vite + React + AntD → `references/cua-chan-fe-vite-react-antd.md`.

## 3. Push · tag — luôn hỏi (trừ ngoại lệ R-015)

1. Ask the USER before every push (R-015, except its exceptions); agreement last time does not apply next time.
2. `git fetch`, then `git log --oneline HEAD..origin/<nhánh>`: unfamiliar commits (another session pushed) → report; do not rebase
   / merge on your own unless the USER says so.
3. `git push origin <nhánh>`. Always create a tag with `git tag -a vX.Y.Z -m "<tóm tắt>"`: `git push --follow-tags` only pushes
   annotated tags, and `apm update` only moves the SHA pin to an annotated semver tag. A lightweight tag already exists → `git push origin
   vX.Y.Z` separately.
4. Check: `git ls-remote origin refs/heads/<nhánh> refs/tags/<tag>` matches `git rev-parse`. On `Everything
   up-to-date` → report that the command pushed nothing (the remote already has it), do not report "pushed".
5. Rejected → report, stop. Never `--force` unless the USER says so by name. Never delete or move a pushed tag.
6. Feature branch done → `references/xong-nhanh.md` (local merge / PR / keep). A local merge keeps the sha (fast-forward
   or merge commit). A plan-run branch with recorded shas (cell ``DONE — `<sha>` `` in `progress.md`): no
   squash, no rebase, in both local merge and PR / MR. PR / MR of another branch: squash on accept
   (`references/xong-nhanh.md` §4). Push is still asked, except the R-015 exception.

## 4. Cập nhật cấu hình sau khi gói ra bản mới

In a repo that uses an APM package — a consumer, or the package repo itself installing its own package. Do it **after** the push: a `git:`
dependency without `ref:` pulls the default branch on the remote.

1. `apm.lock.yaml` or a generated config file has uncommitted changes → ask the USER first (the commands overwrite them, R-114).
2. `apm update --yes ; apm compile ; rc=$? ; git diff --stat ; test $rc -eq 0`. `apm install` keeps the commit pinned
   in `apm.lock.yaml` and does not move to the new version. Never `--force` unless the USER says so. Traps of the render command: `bao-tri-luat` ›
   Render.
3. `apm audit` exits 0.
4. The **⚠ Consumer** section: the CHANGELOG is at the root of the package repo (URL in `apm.yml`), not in `apm_modules/`. Read every
   version from the old version to the new one (the two numbers in `git diff apm.lock.yaml`), do each entry.
5. The package has a hook → run the selftest of the deployed hook (the hook folder APM wrote) before trusting that the new hook works.
6. A git-tracked configuration file (`apm.lock.yaml`, a generated file the project commits) → separate commit
   `chore(apm): cập nhật <gói> lên vX.Y.Z`, through §1–§2. A generated file that is gitignored → do not commit.

## Ngụy biện hay gặp

| Nghĩ | Thật |
|---|---|
| "USER đồng ý commit rồi, commit thẳng nhánh chính luôn" | Agreeing to commit is not the answer about the branch — ask per R-015 |
| "Commit chỉ có docs, khỏi rà" | Check before **every** commit (`40-security`) — docs can copy credentials and IP too |
| "Tag trước, review sau" | A tagged release is the one consumers pull. 2026-10-02: a release went out before review and a credential reached a consumer's chat log |
| "`--follow-tags` rồi, tag đã lên" | A lightweight tag does not follow. 2026-09-30: a release sat local for 60 hours. Check with `ls-remote` (§3.4) |
| "`apm install` là lên bản mới" | `apm install` keeps the pinned commit; moving to the new version is `apm update` (§4.2) |
| "`Everything up-to-date` = đã push" | The command pushed nothing; the remote already had it, possibly from another session |
