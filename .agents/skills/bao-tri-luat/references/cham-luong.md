# Chấm luồng `dieu-huong` (phía consumer)

Hook `route-log` writes one flow-metrics line per session into `docs/agent/route-log/`. This procedure turns those metrics
into **one** proposal to change a flow, sent to the kit as an issue `[luong:N]` (`gui-len-kit.md`).
Only Claude Code sessions have metrics: the Antigravity transcript format is not verified, so `route-log` skips it.

## 1. Dựng thẻ

Claude: `node .claude/hooks/claude/hooks/the-diem-luong.mjs --tu <ngày>` · Antigravity: `node .agents/hooks/agy/hooks/the-diem-luong.mjs --tu <ngày>`.
`<ngày>` = the latest `created_at` among the issues whose title starts with `[luong:` in `glab issue list -R <kit> --search "<repo-id>" --all -F json`
(`<kit>`, `<repo-id>` per `gui-len-kit.md` §1); no issue yet → drop `--tu`; `glab` cannot run → drop `--tu` and tell the USER. Output goes to
`docs/agent/the-diem-luong.md`.

## 2. Chọn đúng một chỗ yếu

Skip flows with < 5 sessions: small numbers are noise. `sửa lưng` is a rough indicator — it is assigned to the step that ran
most recently before the USER sentence that matches the correction pattern — so always go through step 3 before concluding.
Column `Tin cậy` = (Phiên − Phiên bị sửa lưng + 1) / (Phiên + 2): low = the flow is often corrected; it cannot be added across repos, recompute from the raw numbers.
Section `Drift` (run with `--ky N`) flags a flow whose correction rate shifts by > 0.10 between the most recent N days and the N days before, and only considers flows with ≥ 5 sessions in both periods.
A session that opens with a read-only flow and then implements counts for the last working flow in `luong`. If main does not print `Luồng: #M`,
the card records a line `#N+làm`; many sessions on this line = main skipped printing the `Luồng:` line when switching flows (`dieu-huong` ›
`hoi-chon-luong.md` › Đổi luồng giữa phiên).

The number `#N` in column `#` of the flow selection table is permanent, like the code `R-NNN`: a new row takes the highest number ever used in column `#` and in "Gộp từ", plus 1; when rows are merged, keep one old number as the number of the merged row, write the other numbers in column "Gộp từ", and never reuse them for another meaning. Scorecard numbers before and after a flow-merge milestone (the release is recorded in `CHANGELOG.md`) are not compared directly: the card groups by raw numbers, so old numbers stand alone and the `Drift` section of the representative number is skewed.

Check in order and stop at the first match:

| Tín hiệu trên thẻ | Nghĩa là | Sửa ở |
|---|---|---|
| High `Đề xuất lệch` | The flow selection table or the flow-switching guidance in the reference is weak | `dieu-huong/SKILL.md` › 1 · Chọn luồng, or the flow's reference |
| One step accounts for most of `sửa lưng` | That step lacks guidance or is wrong | the flow's reference, at exactly that step |
| The actual sequence always lacks a step that the reference contains | The step is redundant, or the agent takes a shortcut | reference: remove the step or tighten it |
| The USER always has to ask for one more step (`sửa lưng` at the end of the sequence) | The flow lacks a step | reference: add the step |
| High `Tổng out_tok / Phiên` in a LOW flow | The procedure costs more than it is worth | reference: trim it |
| Line `Gate đầu phiên`: high miss % (`muon` + `thieu`) | `dieu-huong` does not run at the first message — measured directly | consider a hook that blocks `PreToolUse` |
| Flow `?` with many sessions **that have steps** (greeting sessions excluded, since they do not print `Luồng:`) — use only when the card has no `Gate` line | `dieu-huong` does not run at the first message | hook `route-prompt` or the skill's `description` |
| A kind of work `khác` repeats in ≥ 3 sessions (grouped by meaning, not by wording) | A flow is missing | `dieu-huong/SKILL.md`: a new row |

## 3. Hiểu vì sao

Take the `conv` of the relevant sessions in `route-log`, then read the USER turns in that session's harness transcript (Claude Code: `~/.claude/projects/<thư mục project>/<conv>.jsonl`) to see what the USER corrected (only Claude Code is described; other harnesses: find the transcript by `conv`). That is chat text, **read-only**; do not copy it verbatim into the proposal.

- Measure before reading: `wc -lcL <file>` (lines, bytes, longest line length); a line longer than 100.000 characters → get the line number first, then cut the small field
  (`cut -c1-500`); never `cat` the whole file.
- Each finding points to `file:dòng` of the log, without quoting chat text.

## 4. Phân loại · gửi

- Project-specific → candidate with `Tầm = project` (`ghi-luat-moi.md` A3–A5), stop here.
- Shared → candidate with `Tầm = luong:N` (`Luật` = which step changes into what, with the raw numbers in `Bằng chứng` — the card is
  overwritten the next time it is built), present and tick per `ghi-luat-moi.md` A4, send per `gui-len-kit.md` (issue `[luong:N]` with
  `Bằng chứng`).
  A session that was classified wrongly → attach the session's first message with proper names removed, so the kit can add a case to `dieu-huong/evals`.
- Each scoring round: **one** proposal. If several steps change at once, the next measurement cannot tell which step had an effect.

## 5. Đo lại

Re-measure only when all four hold:
1. The `[luong:N]` issue of this repo on the kit is closed with label `duyet` and comment `DUYỆT vX.Y.Z` (`Gốc:` takes that `#<iid>`).
2. The original issue has no label `giu` or `revert` (the lead has already decided, so do not measure again).
3. No `[do-lai]` issue carries `Gốc: #<iid>` yet (`glab issue list -R <kit> --search "Gốc: #<iid>" --all`).
4. The consumer has installed from vX.Y.Z (`apm.lock.yaml`) and has ≥ 5 new sessions of that flow.

Then build the card with `--tu <ngày cài>` and send an issue `[do-lai]` (`gui-len-kit.md` › Đo lại).
