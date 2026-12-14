# Rà `CLAUDE.md` từ lịch sử hội thoại

## Mục lục

- Bước 0 — `/doctor prompt-audit`
- Bước 1 — tìm thư mục lịch sử
- Bước 2 — rút hội thoại ra text
- Bước 3 — chia việc cho trợ lý riêng
- Bước 4 — gộp và trình bày
- Sau khi đổi model
- Bẫy riêng của tuyến này

> This route runs only on Claude Code (it reads `~/.claude/projects/`). Other harnesses: skip it.

Read the recent sessions, compare them with `CLAUDE.md` and `.claude/rules/*`, and answer four questions: which rules
**are violated**, which habits **should become rules**, which rules **have gone stale**, which rules **conflict with each other**.

The "default is delete" section, the three questions before adding, and the approval boundary live in SKILL.md — read it first.

> **Different from the `ghi-luat-moi` route; do not run one in place of the other.** That route turns **one sentence, review
> rejections or plan lessons** into rules. This route reads **both sides** of the conversation and checks the rule files against
> it — it catches what the other route cannot see: rules that exist but nobody follows. Review `CLAUDE.md` once every few months.

## Bước 0 — `/doctor prompt-audit`

Claude Code ≥ 2.1.283: ask the USER to type `/doctor prompt-audit` (a slash command; the agent does not type it itself) and paste the result. This command finds
rules written for an old model, files / commands that no longer exist, and files that contradict each other, with no need to read the history. Steps 1–4 find what it cannot see:
violated rules, and habits that should become rules.

## Bước 1 — tìm thư mục lịch sử

The folder name = the project path, with `:` and the folder separators replaced by `-`.

```bash
RAW=$(pwd -W 2>/dev/null || pwd)
SLUG=$(printf '%s' "$RAW" | sed 's|:|-|' | sed 's|[/\\]|-|g')
CONVO_DIR="$HOME/.claude/projects/$SLUG"
ls -d "$CONVO_DIR" 2>/dev/null || ls -d "$HOME"/.claude/projects/*"$(basename "$RAW")"*
ls -lt "$CONVO_DIR"/*.jsonl | head -20
```

The second `ls -d` line is a safety net: if the guess is wrong, it lists candidates so you can pick by hand.
Skip folders with the suffix `--claude-worktrees-*` and folders of other sub-repos (for example an FE split into its own repo).

## Bước 2 — rút hội thoại ra text

```bash
SCRATCH=$(mktemp -d)
CURRENT=""   # điền session id của phiên đang chạy để loại, nếu biết

for f in $(ls -t "$CONVO_DIR"/*.jsonl | head -20); do
  b=$(basename "$f" .jsonl)
  [ "$b" = "$CURRENT" ] && continue
  jq -r '
    if .type == "user" then
      "USER: " + (if (.message.content|type) == "string"
                  then .message.content
                  else ((.message.content // []) | map(select(.type=="text") | .text) | join("\n"))
                  end)
    elif .type == "assistant" then
      "ASSISTANT: " + ((.message.content // []) | map(select(.type=="text") | .text) | join("\n"))
    else empty end
  ' "$f" 2>/dev/null | grep -v '^ASSISTANT: $' > "$SCRATCH/$b.txt"
done

ls -lhS "$SCRATCH" | head -25
echo "SCRATCH=$SCRATCH"
```

**You must exclude the running session.** Its file is still being written, and reading it means reading yourself — every
finding would be contaminated by the current conversation.

Keep the temporary folder **outside the repo**. When done: `rm -rf "$SCRATCH"`.

## Bước 3 — chia việc cho trợ lý riêng

Split by file size:

| Cỡ file | Mỗi trợ lý nhận |
|---|---|
| > 100 KB | 1–2 |
| 10–100 KB | 3–5 |
| < 10 KB | 5–10 |

Pick the model for each assistant per R-007 (forbidden models: `01-core-agent`; model choice: `01-claude-agent`).

Prompt for each assistant:

```
Đọc:
1. ~/.claude/CLAUDE.md              (toàn cục — CHỈ ĐỌC, không đề xuất sửa trừ khi được hỏi)
2. <repo>/CLAUDE.md                 (dự án)
3. <repo>/.claude/rules/*.md        (luật nạp theo file — luật thật nằm nhiều ở đây)
4. Hội thoại: <danh sách file>

Đối chiếu hội thoại với các file trên. Tìm:
1. Luật ĐÃ CÓ mà vẫn bị vi phạm — trích luật, nêu phiên nào vi phạm, đoán vì sao
   (viết mơ hồ? chôn quá sâu? đá luật khác? sai chỗ — đáng ra phải là hook?).
2. Thói quen lặp lại ĐỦ 2 LẦN TRỞ LÊN chưa thành luật → đề xuất cho CLAUDE.md dự án.
3. Thứ đúng ở MỌI dự án, không riêng repo này → đánh dấu "toàn cục", không tự sửa.
4. Luật đã mục: mô tả sai hiện trạng, trỏ file không còn, hoặc nói về thứ đã bỏ.
5. HAI luật ĐÁ NHAU. Ưu tiên cao nhất — mâu thuẫn tệ hơn không có luật.

Mỗi phát hiện phải kèm BẰNG CHỨNG: trích luật + trích hội thoại (mô tả, đừng dán dữ liệu
thật). Không có bằng chứng thì bỏ, đừng đoán.

Chỉ xuất gạch đầu dòng. Không viết mở bài.
```

## Bước 4 — gộp và trình bày

Four sections, **in exactly this order** — the order is the priority:

1. **Conflicting rules** — fix before anything else.
2. **Stale rules** — delete. Nothing needs to replace them.
3. **Violated rules** — for each one, choose **one** of three: rewrite for clarity · move to a skill
   (if it is a long procedure) · move to a hook (if it is something that must never happen). Rewriting
   the same sentence louder will still be violated next time — see the layer-choice table in SKILL.md.
4. **Proposed additions** — separate *project* from *global*.

When done, ask the user whether they want a fix drafted. **This skill stops at the proposal; it does not edit
files on its own.**

## Sau khi đổi model

Moving to a new model → do one pass, only to **delete**: redundant checking rituals ("always re-check twice"), warnings
against mistakes the new model no longer makes, rules that contradict each other. A warning is removed only after the new model has been seen doing the right thing
in at least 2 sessions; if not yet seen, keep it.
Deliberate exception (2026-10-24): the USER decided to drop the subagent confirmation round for tasks that are not HIGH / CRITICAL (R-120), following
Anthropic's Opus 5 guidance, not yet measured over 2 sessions.

## Bẫy riêng của tuyến này

- **The default of a review is to ADD. That is wrong** — sections 1 and 2 (delete) must be presented before section 4 (add),
  and a review that cannot propose deleting anything is a sign the review did not go deep enough.
- **Once is chance, twice makes a rule.** If you see only one session going wrong, note it; do not
  propose it.
- **`.apm/` is the source.** When proposing a rule change, point to the file in `.apm/instructions/`, not the generated
  copy in `.claude/rules/`.
