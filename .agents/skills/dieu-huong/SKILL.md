---
name: dieu-huong
description: 'Routes the first message and every new mid-session request that edits files or needs review — including multi-step features and mock/demo screens in the real app; also when the USER asks about flows or agents.'
---

# Điều hướng tin đầu phiên

Run on every new request (`references/hoi-chon-luong.md` › Đổi luồng giữa phiên). This skill picks the
flow, then points to its reference. When to ask the flow: `95-quy-trinh`; must ask → open
`references/hoi-chon-luong.md` first.

Rules here: R-115 · full conditions of R-005 (`references/rui-ro-cao.md` › Shared files) · review rounds,
verify table, model and effort choice (`references/review-commit.md`).

## R-115 · Chọn workflow nhỏ nhất đủ ràng buộc

Pick the fewest-step workflow that keeps the mandatory verification. **Not for HIGH/CRITICAL (R-117).** Q&A, lookup, clarifying, small text edits → no full workflow.

## 1 · Chọn luồng

Several rows match → the upper row is the proposal; a request that only asks or explains, editing no file → #1 (review → #23), even with another row's keywords. Research plus editing files outside `docs/artifact/` → classify by
the editing part, not #1. Level by content (R-117), not by row.

| # | Luồng | Dấu hiệu | Mở | Gộp từ |
|---|---|---|---|---|
| 9 | Rủi ro cao | new table + permission · SP, schema, migration · write / delete real DB data · edit auth, permission, role, claim code (even one line) · no-login endpoint · shared env config, Dockerfile · upgrade / migrate a whole system | `references/rui-ro-cao.md`, the matching section; migrate a whole system → `references/migration-lon.md` | 9 10 11 12 13 14 27 |
| 17 | Làm rõ, feature nhiều task | unclear what or where · API contract change, new field up to the UI · splits into ≥ 2 tasks, each with its own diff and check command · HIGH / CRITICAL needing USER plan approval · terminology, ADR, "chất vấn plan", "chốt quyết định" · C4 diagram, contract table, system drawing | `references/luong-goi-skill.md` › Làm rõ · Plan (BE + FE contract change → Hai phía); terminology, ADR, stress-test a plan → Skill tool `grilling`; C4 → `brainstorming`, `kien-truc.md` | 4 17 18 31 33 |
| 20 | Kho luật, tài liệu | `.apm/`, `CLAUDE.md`, rule, skill, hook · `docs/` (changing design records → #37) · "rút luật", "chấm luồng" · `apm install`, `apm compile` · roadmap · "góp ý" / proposing a rule to the kit | `references/luong-goi-skill.md` › Sửa luật · Rút luật · Chấm luồng · APM · Tài liệu; consumer, rule belongs to the kit → Skill tool `bao-tri-luat`, reference `gui-len-kit.md`, no local `.apm/` edit; `lo-trinh.json` → `docs-standards`, `lo-trinh.md` | 19 20 21 22 29 35 |
| 37 | Khởi tạo design system | "design system", add / change design tokens, redo the whole UI (no `athena-ui-design` / USER declines → #15) | `thiet-ke-ui`, `khoi-tao-design-system.md`; many tasks → #17 | 37 |
| 15 | UI | screen, component, layout, FE code (writing tests only → #8) · mockup, prototype to look at then discard | `references/fe.md` › UI · Mockup | 15 16 |
| 7 | Code thường | add a field, endpoint, helper on an existing table and permission | `references/be.md` › CRUD thường | 7 |
| 8 | Viết test | tests, e2e, Playwright · permission test, IDOR, dependency audit (tests only, no permission-code edit) | BE tests → `references/be.md` › Test; the rest → Skill tool `kiem-thu` (`e2e.md`; permission, data, dependency → `bao-mat.md`) | 8 34 |
| 6 | Sửa nhỏ | typo, format, rename · bug, "không chạy", stack trace, no real production users affected yet | `references/sua-nho.md` | 5 6 |
| 23 | Review, git | review · commit, push, tag, release, `apm update` · git CONFLICT · review intent / spec / plan | review → `references/review-commit.md` › Review; git → Skill tool `git-workflow` (CONFLICT: `giai-conflict.md`); intent / spec / plan → `review-hien-vat` | 23 24 25 36 |
| 32 | Lệnh riêng | hand code to Codex · write / tune a prompt for another AI tool | Codex → Skill tool `phoi-hop-codex` (Claude only); prompt → tell USER to type `/viet-prompt` | 26 32 |
| 1 | Chỉ đọc | ask, look up, analyze, compare, read architecture, no file edit · live production incident (investigation) · plan / agent progress | `references/hoi-dap.md`; progress → tell the USER to open the Agent Observatory app (not installed → kit README), one plan → read `progress.md` | 1 2 3 30 |

**Xong khi** 1 proposed row and ≤ 3 next rows are given.

## 2 · Sau khi chọn

- No question asked → first line of the answer: `Luồng: #N`, the number from column `#`. USER types an old number → look it up in "Gộp từ", print that row's number. A number
  in neither column → treat as not chosen, ask per `references/hoi-chon-luong.md`. Hook `route-log` reads this line.
- USER names the flow via a dev agent `*-dev` or slash command → flow stated; LOW / MEDIUM not asked, HIGH / CRITICAL still asked (`95-quy-trinh`).
- Open the reference in column "Mở". A reference says call skill X → Skill tool with X, follow its `SKILL.md`. A reference
  points to another flow → switch, print `Luồng: #M`. Change phase only when the USER asks (`95-quy-trinh`).
- Before dispatching a stack dev agent, calling the stack's standard skill, or running its verify → open
  `references/project-context.md`, check project info and agent / skill / tool availability; do not
  load the whole stack skill in main. `researcher`, `quick-fix`, reviewers are exempt.
- MEDIUM+ edits / plan → `intent.md` first (R-133): scope + acceptance → per `style.md`; else, no intent yet → `brainstorming`.
- Editing code, including by `main` or `quick-fix` → the editor calls the stack's standard skill before the first line of code; handing to
  `quick-fix` → the prompt names that skill. A skill a reference names → whoever does that step calls it; a dev agent that does not
  load it itself → the task prompt names it.

**Xong khi** the reference in "Mở" is opened or its skill called.
