<!-- Rút từ github.com/affaan-m/ecc · skills/context-budget/ (MIT, © 2026 Affaan Mustafa), bản 2.2.3; §0, §1 giới hạn và §3 hai cột theo commit 90606c8. Viết lại cho kit. -->

# Đo ngân sách context

Use when a session fills its context fast, or before adding a new rule / skill / agent / MCP.

## 0 · Hỏi số đo hiện tại → lệnh của harness

The USER asks how much context is left, how much is in use, or which part takes it → point only to the harness's measuring command, with a one-sentence explanation; do not
scan files, do not run a command. Claude Code: `/context` (`/context all` for details) · Codex: `/status` · other harness: say
there is no verified command yet, and ask which harness. The agent cannot type a slash command in place of the USER. The sentence "context is too heavy" is not yet a request
for an inventory. The USER explicitly asks for an inventory, per-file measurement, or ranking / delete proposals → do §1.

## 1 · Kiểm kê — chỉ khi USER yêu cầu rõ

Measure on a consumer that has run `apm install ; apm compile`, not on the `.apm/` source. Read only inside the root the USER names and that harness's configuration
files. Do not scan the home folder, caches, transcripts, logs, or other worktrees; do not run a CLI or an MCP server to count tools;
do not write temporary logs, do not copy configuration content into the report. At most 50 rows per type; merge the rest into one row.

| Loại | Nạp lúc nào | Đếm |
|---|---|---|
| Rule (`.claude/rules/`, `AGENTS.md`) | every turn | `wc -lc` per file |
| `CLAUDE.md` (including the `@` import chain) | every turn | `wc -lc` |
| Skill and agent descriptions | every turn | words in the frontmatter |
| Skill body, reference | when invoked | `wc -lc` |
| MCP tool schema | every turn (except deferred-load tools) | number of tools × schema size |

Skip generated copies (`.agents/skills/` when `.claude/skills/` is already counted). Token estimate: text ≈ word count × 1,3; code ≈ character count / 4.
Exact numbers: `/context` in Claude Code.

## 2 · Ngưỡng gợi ý — chưa đo trên kit

| Thứ | Gợi ý xem lại khi |
|---|---|
| Rule file | > 100 lines |
| `CLAUDE.md` chain | > 300 lines combined |
| `SKILL.md` | > 400 lines — split into `references/` |
| Agent file | > 200 lines |
| MCP server | > 20 tools, or only wraps an existing CLI (`gh`, `git`) |

A long skill description is deliberate (a list of phrases the USER types to trigger it) — do not cut it by word count.

## 3 · Xếp loại và đề xuất

For each component: **Luôn cần** (always needed) · **Đôi khi** (sometimes — move down to a reference / skill) · **Hiếm** (rare — propose deleting; "Mặc định là
XOÁ" in `SKILL.md`). Report: a table `thành phần · nạp lúc nào · cỡ · loại · đề xuất`, sorted by size descending; the total is split into two lines: **loaded early** (rules, `CLAUDE.md`, descriptions, MCP schemas — in the baseline every turn) and **loaded on demand** (skill bodies, references — only the size on disk, not added to the baseline). Never delete on your own;
change rules per `viet-rule.md`.
