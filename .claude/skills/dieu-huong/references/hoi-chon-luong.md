# Hỏi chọn luồng — chi tiết

When to ask: `95-quy-trinh`. No answer yet → do not read the repo, do not edit files.

## Câu hỏi
- The ask tool (Claude `AskUserQuestion`) answers within the turn → continue with the chosen flow. A harness without an ask tool → a numbered list 1–4 + "Gõ số để chọn.", end the turn.
- One question with header `Luồng`, 2–4 options taken from the flow table in `SKILL.md`; no row matches → the nearest rows.
- `question` restates the understood request in one sentence, so the USER can catch a misunderstanding.
- The proposed row goes first, label "<name> · #N (Đề xuất)"; the rest are the next matching rows. Do not add "Khác" — the tool already has a free-text box.
- `description`: what will be done, the risk level (R-117), whether it waits for plan approval; if the repo must be read before knowing what to edit, say so.
- The `Luồng` question goes in the same call with up to 3 questions that do not depend on the chosen flow, can be answered from the USER's message, and need no repo reading (R-138; example 4); 3 is the cap of 4 questions per ask-tool call, extra questions are asked per R-138. A flow-dependent question is asked after the flow is settled. Do not bundle a level-choice question (the level is already in `description`) or a question about a later step (`95-quy-trinh`). A harness without an ask tool → write the context questions below the numbered list, the USER answers in one message.
- **Xong khi** the USER has answered (the ask tool within the turn, or a message in a later turn with the numbered list).

## Nhãn theo harness
- Claude `AskUserQuestion`: label "<name> · #N", the proposed row adds "(Đề xuất)" — e.g. "Sửa nhỏ · #6 (Đề xuất)"; the `description` box states the work to be done.

## Ví dụ
**1.** Message: "OrderService xử lý huỷ đơn thế nào?" → read-only Q&A: do not ask, print `Luồng: #1`, main reads with CodeGraph;
if the flow passes through many services, hand off to `researcher`, still #1.

**2.** Message: "trưởng phòng không thấy nút Duyệt dù role đã có quyền duyệt"
- question: "Bạn cần sửa việc nút Duyệt không hiện với trưởng phòng dù role đã có quyền?"
- options: "Rủi ro cao · #9 (Đề xuất)" — touches permissions, CRITICAL, propose the fix and wait for approval before touching files · "UI · #15" — if it turns out FE hides the button with a wrong condition · "Sửa nhỏ · #6" — if permissions are not involved.

**3.** Message: "dùng <dev agent BE đã map> thêm field GhiChu vào DTO đơn hàng" → flow already named: do not ask, print `Luồng: #7`, check `project-context.md` then hand off to that agent.

**4.** Message: "thêm cột Ghi chú vào màn đơn hàng, sửa cả BE" → one ask-tool call, two questions:
- header `Luồng`: "Làm rõ, feature nhiều task · #17 (Đề xuất)" — the field goes from BE up to the screen, BE + FE contract change, needs a plan · "UI · #15" — if BE already has the field and only the screen changes.
- header `Phạm vi`: "Chỉ file của module đơn hàng (Đề xuất)" · "Được thêm vào file dùng chung (types, constants)" — this question does not depend on the flow (R-001).

## Ngụy biện

| Thought | Reality |
|---|---|
| "USER bảo gấp / sếp duyệt rồi, bỏ hỏi" | Urgency does not change the risk level; the ask conditions still follow `95-quy-trinh` |
| "Yêu cầu rõ rồi, làm luôn" | A clear request ≠ a clear level; the ask conditions follow `95-quy-trinh` |
| "Đọc repo một chút rồi hỏi cho trúng" | No answer yet → do not read the repo, do not edit files; the question is based on the USER's message and the flow table |
| "Đã hỏi thì phải chờ lượt sau" | The ask tool answers within the turn → continue; only a numbered list waits for the next turn |
| "Chỉ review, khỏi hỏi luồng" | Reviewing a rule / skill / agent / hook / code is #23, hand off to a reviewer by type (R-120), even when read-only; `main` does not review itself then print #1 |
| "Task dài, làm luôn task 1" | Many steps → `plan.md` + `progress.md` committed before task 1 (`docs-standards` › `style.md` › Phiên dài) |
| "Chưa đọc repo, đề xuất research cho an toàn" | A request with a file-editing part is not safer as research: the session drifts into editing files without passing the edit flow's gate; classify by the file-editing part |
| "Hỏi Luồng trước, phạm vi để lượt sau" | A question independent of the flow goes in the same call as the Luồng question (R-138) |

## Gate hook `route-prompt`
- The gate opens when the USER picks an option of the `Luồng` header, types into the "Khác" box a sentence containing `· #N`, `#N` at the start, `Luồng: #N` or a dev agent name `*-dev`, or the USER message contains `Luồng: #N` / a dev agent name `*-dev`.
- The `Luồng` question may be at any position in the call, and the call containing it need not be the last call: the hook finds the question with header `Luồng` and reads exactly that question's answer.
- The `Luồng: #N` line that main prints does not open the gate. Blocked ("Chưa chốt Luồng") → ask the USER to pick a flow with the ask tool; do not retry the blocked command on your own.
- USER types into the "Khác" box without `#N` → print `Luồng: khác — <kind of work, ≤ 8 words, no proper names>`, follow the USER's words; the level is still computed per R-117. Gate still blocks → remind the USER to type `Luồng: #N`.
- The hook only blocks implementation; conditions for not asking the flow: `95-quy-trinh`.

## Đổi luồng giữa phiên
- A skill loaded midway (by a reference, plan or another skill), or a reference points to another flow → do not ask again; if the number changes print `Luồng: #M`.
- In #1 and need to edit files outside `docs/artifact/` → ask to choose the flow (`95-quy-trinh`), even when the new flow is Rủi ro cao; hook `route-prompt` (Claude) blocks file writes until the USER chooses (turn off: env `ATHENA_ROUTE_LOCK=off`). After the USER chooses → the first line of the next answer prints `Luồng: #M`, so `route-log` records the reclassification.
- In #1 and already known to edit files (presenting the content or approach of the edit) → ask `Luồng` with the ask tool right in the presenting turn, do not wait for the hook to block. Do not bundle the content-approval question into the `Luồng` question: approval depends on the chosen flow (section Câu hỏi).
- USER adds to or amends within the same scope of the running `intent.md` / plan → do not ask again, do not print.
- Work outside the running `intent.md` scope, added by the USER or found midway (reviewer finding, own idea):
  - Serves the Goal (`Vấn đề` + `Muốn`) of the running mission and the mission is open (`intent.md` has no `trang_thai`; with a plan, a task is not yet `DONE`) → fold it in, no new `intent.md`: the USER approves each edit to Scope / Acceptance / `Không làm` of `intent.md` (the question names any `Không làm` line it removes); a new task in `plan.md` → `subagent-driven-development` › `chay-plan.md` §4. It raises the R-117 level → `brainstorming` §3. Unsure whether it serves the Goal → put fold vs new mission into that approval question.
  - Otherwise → a new mission at any level. Added by the USER → ask to choose the flow (section Câu hỏi). Found midway → mention it in chat and wait for the USER to choose it; a reviewer finding keeps the handling of its own flow (`review.md`, `chay-plan.md` §3). Editing files creates a new `intent.md` (R-092).
