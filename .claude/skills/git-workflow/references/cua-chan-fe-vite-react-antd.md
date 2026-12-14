# Cửa chặn commit — FE Vite + React + AntD

The FE may live in a **separate git repo** (for example `app/fe/` if the project splits FE from BE) — use
`git -C <đường dẫn FE>`. Never `git add` FE code from the root repo if they are two different repos.

A commit-message skill from a plugin (for example `caveman-commit`) only drafts the title — the commit must still pass all three
gates below and commitlint; the message it generates must also follow the repo's commitlint standard.

## Quy trình

```bash
cd <đường dẫn FE>

git add <đúng các file của task>   # KHÔNG dùng -A / .
pnpm pre-commit                    # chạy đúng 3 cửa mà hook sẽ chặn, trên file đã stage
pnpm typecheck                     # typecheck: hook chỉ chạy lúc PUSH, chạy tay ở đây cho sớm
git commit -m "feat: <mô tả>"
```

`pnpm pre-commit` (or the matching pre-commit script the project declares) runs exactly what will block you, on
`{staged_files}`, so it cannot drift from the hook configuration:

| Cửa | Lệnh thật | Áp cho |
|---|---|---|
| `check` | `biome check --write --no-errors-on-unmatched --error-on-warnings` | `.js .ts .jsx .tsx .json` |
| `lint` | `biome lint --fix` | same as above |
| design system guard | the project's own guard script (if any) | `.ts .tsx .scss .css` |

The two biome gates have `stage_fixed: true` — they **fix and re-stage on their own**. Read `git diff --staged` after
running, do not let it silently change something you did not intend to change.

`commit-msg` runs `commitlint`: `feat|fix|chore|refactor|docs|test: <mô tả>`, title **≤ 100 characters**.
Never `--no-verify`.

## Lỗi biome hay gặp

- `useExhaustiveDependencies`: using a variable as a **trigger** for `useEffect` requires a reason —
  `// biome-ignore lint/correctness/useExhaustiveDependencies: <lý do>`, **one single line, right
  above the violating line**. A 2-line comment makes the suppression slip and biome reports `suppressions/unused`.

## Cấm — và vì sao

**Never run a lint/check/format command in write mode on the whole repo** (for example `pnpm lint`, `pnpm check`,
`pnpm format` if they declare `. --write`). Running on the **whole repo** may overwrite hundreds of files,
changing line endings LF↔CRLF on disk. The content does not change, so `git diff` is empty, but `git status` reports
many files as dirty — a fake diff that hides the real work in progress.

To check the whole repo, use the **read-only** form: `pnpm exec biome check --error-on-warnings .`

Already ran it → check that `git diff --numstat` is empty (meaning no file changed content), tell the USER, propose
`git checkout -- .`, **wait for approval** and only then run it (R-114).

**A commit contains only the files of the task at hand.** Patching lint in an unrelated file to get past the hook gate
goes in a separate commit.

## Trước khi báo xong

- A feature with a UI → **open a browser and run it for real**. A green build + passing tests is not done yet.

## Red flags — dừng lại nếu thấy mình đang

- Skipping the design system guard because "I only edited a `.tsx` file, not touching colors"
- My diff has a new `// biome-ignore` / `@ts-expect-error`, `it.todo`, or a removed assertion — without stating the reason
  in the report (`@ts-ignore`, `.skip`, `.only`: lint blocks them)
- An empty `catch {}` or `throw new Error('not implemented')` to get past typecheck
