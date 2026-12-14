<!-- Derived from github.com/affaan-m/ecc · skills/inherit-legacy-style/ (MIT, © 2026 Affaan Mustafa), version 2.2.3, rewritten for the kit. -->

# Quét phong cách code cũ

Purpose: new code written in a legacy system looks like the old authors wrote it. The result goes into the task's `research.md` (R-092) — do not
write files at the repo root, add hooks, or edit `CLAUDE.md`.

## 1 · Cỡ quét

Count source files: `git ls-files | grep -cE '\.(cs|ts|tsx|js|java|py)$'` (change the extensions per stack).

| Số file | How to read |
|---|---|
| ≤ 50 | read all |
| 50–500 | read all the infrastructure part; for business code take 2–3 samples per dimension |
| > 500 | sample tightly; run recent `git log --stat` first to find the living areas |

## 2 · Bốn chiều

1. File layout: order of declarations, how files are split.
2. Naming of state and control flow.
3. Where infrastructure utilities live, how they are called.
4. Error handling (try/catch, interceptor, Result type).

## 3 · Số đông và số ít

- Minority < 5 % **and** < 10 places → follow the majority, record the minority under "Không làm".
- Nearly equal, or two ways with different meaning → ask the USER (R-138, batch independent questions).
- Small project: 3 vs 2 is not yet a majority → ask.

## 4 · Ghi vào `research.md`

Section `## Phong cách` contains: the scanned commit + scan size · **File mẫu** (path + what it shows) · **Quy ước đặt tên /
trạng thái** · **Không làm**. Next scan: `git diff <old commit> HEAD --stat`, append, do not overwrite.

Do not copy bugs from sample files: take the structure, and record the errors seen in the sample.
