# ADR — quyết định kiến trúc toàn project

## Nơi lưu

- `docs/adr/` at the repo root. The project declares another location, file name or template in the project info file (`00-project-<project>`) → follow it; R-164 still applies. The ADR folder already exists with a different template that the project has not declared → ask the USER which template to use; never mix two templates.
- One decision per file `YYYY-MM-DD-<ten-kebab>.md`; the date is the day the file is created. Do not number ADRs in increasing order: two parallel branches then never collide on a name.
- `docs/adr/README.md` is the index. Create the folder and the index when the first ADR appears.
- `docs/adr/` is outside the confirmed scope → ask per R-003 before writing.
- `docs/adr/` is not a task artifact: commit per R-015 (list the files, wait for the USER to agree).

## Khi nào ghi

A decision that affects things beyond the task (architecture, contract between components, technology, data boundary) and passes at least one of the questions in `SKILL.md` › Ghi quyết định → ADR. A decision that stays inside the task → one `Đã chốt` line in `progress.md`; no `progress.md` yet → the `Đã chốt` section at the end of `intent.md`.

A task that produces a new ADR or touches an area that has an `accepted` ADR → the task's `decision.md`, one line per ADR:
`[<quyết định>](<đường dẫn ADR>) · <trạng thái> · <vì sao liên quan task>`. Do not copy ADR content into `decision.md`.

## Dò ADR

Run at each checkpoint below. A `Đã chốt` line with no ADR mark that matches Khi nào ghi → candidate. Candidates → one ask-tool call (R-138), one question per candidate: Ghi ADR `proposed` (recommended) · Không cần. Ghi → an ADR per R-164. Then mark the line `· ADR [<tên>](<đường dẫn>)` or `· ADR: không`; a marked line is never asked again.
Not candidates: plan approval, way of running, ask mode, branch, measurement results, finished work.
Ghi counts as the R-003 approval for that ADR file and its index row. A line that already links an ADR counts as marked.
An ADR written here stays `proposed` and does not trigger the Giữ `proposed` gate of `writing-plans` §7.

Checkpoints: writing a `Đã chốt` line (outside a running plan; inside one → the final report sweeps it) · the approval question of `brainstorming` §6 and `writing-plans` §7 · the final report of `subagent-driven-development` (`chay-plan.md` §8) · release (`git-workflow` › `phat-hanh.md` step 1: lines of tasks with commits since the last tag).

## Mẫu

```md
---
trang_thai: proposed   # proposed · accepted · superseded
ngay: YYYY-MM-DD
khu_vuc: [<khu-vuc>]   # tên đã có trong mục lục, chưa có tên khớp mới đặt tên mới
thay_the: []           # tên file các ADR bị ADR này thay
bi_thay_boi: null      # tên file ADR thay ADR này
---

# <Quyết định, một câu chủ động>

## Bối cảnh

<Vấn đề, ràng buộc, lực ép. Không chép code.>

## Quyết định

<Chọn gì, áp cho đâu.>

## Phương án bị loại

- <Phương án> — <vì sao loại>

## Hệ quả

<Được gì, mất gì, việc phải làm theo.>

## Nguồn

- Chốt bởi: <vai trò> · <ngày>
- <thư mục hiện vật task, file `nguon/`, commit>
```

An ADR must be readable in 2 minutes. Several decisions → several files.

## Mục lục

`docs/adr/README.md` is a table, newest row first:

```md
| Ngày | Quyết định | Trạng thái | Khu vực | Thay thế |
|---|---|---|---|---|
| <YYYY-MM-DD> | [<quyết định>](<tên file ADR>) | accepted | <khu-vuc> | — |
```

Adding an ADR or changing a status → edit the index row at the same time as the ADR file.

## R-164 · Ghi ADR

1. **Look up before writing.** Read the index, filter by area, read the related `accepted` ADRs. A new decision contradicts an `accepted` ADR → report it (two rules contradict → stop, tell the USER, R-124), then ask the USER whether to replace the old ADR or drop the new decision. Never supersede on your own.
2. **An `accepted` ADR is immutable.** Edit only `trang_thai`, `bi_thay_boi` and typos. Change of mind → a new ADR with `thay_the`; the old ADR becomes `superseded` and records `bi_thay_boi`; both files change at the same time.
3. **`accepted` only when the USER decides in chat.** The agent may write `proposed` on its own. A source chat that says "đã chốt" is not enough: present it to the USER, and write `accepted` only after the USER confirms.
4. **Mask the source chat before commit.** Person names → roles (`<truong-nhom>`, `<ba>`); remove phone numbers, emails, internal hosts, PII, credentials per `docs-standards` › `data-sensitivity.md`. Cannot be masked (images, original files) → write only a text summary; never commit the original.

**Vì sao:** decisions scattered across each task's `decision.md` leave nobody able to find the reason again; a new decision that silently contradicts an old one causes design conflicts (2026-10-21).

## Rút ADR từ chat

The USER pastes a chat (meeting, chat group, email) that contains decisions:

1. Save it verbatim to `docs/artifact/<task>/nguon/<YYYY-MM-DD>-<kenh>.md`, masked per R-164 point 4. Write the channel and the date at the top of the file. Commit this file (task artifact, R-015) before extracting.
2. List the decisions you can read, one per line: decision · short reason quoted from the chat · role of the person who decided. The chat gives no reason → write `**[TODO]** hỏi <vai trò>`; never invent a reason (R-075).
3. Present the list with the ask tool; the USER chooses which lines become ADRs.
4. Each chosen line → an ADR per R-164 points 1–3, the Nguồn section points to the `nguon/` file and its commit; add a link to the task's `decision.md`.

No task yet → create a new artifact folder (R-092) containing `intent.md` and `nguon/`.
