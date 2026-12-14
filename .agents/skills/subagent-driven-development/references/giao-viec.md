# Mẫu prompt giao việc

## Mục lục

- Implementer
- Review task
- Xác nhận
- Review cuối

Templates for `subagent-driven-development`; the template for reviewing a plan is in skill `review-hien-vat`. Fill in `<…>`. Do not paste the history of earlier tasks. Write "không có" for an empty item. Main must not write "đừng
nêu", "tối đa MEDIUM", or "plan đã chọn" in the reviewer prompt — a wrong finding is handled afterwards, per the question mode.

## Implementer

```text
Task <ID> · <tên> — <một dòng: task nằm đâu trong plan, task trước đã xong gì liên quan>.

Đọc trước:
- <đường dẫn tuyệt đối>/plan.md — CHỈ mục `### <ID>` (yêu cầu, file, lệnh "Xong khi").
- <mục spec task trỏ tới: đường dẫn + heading> / không có.

Ràng buộc chung (nguyên văn Global Constraints của plan): <…> / không có.
Từ task trước (interface, quyết định trong `Đã chốt`, finding `hoãn` liên quan): <…> / không có.
Contract BE (task UI sau cổng contract): <URL, DTO request/response, field điều khiển UI nếu contract thật có> / không có.

Phạm vi: repo <đường dẫn tuyệt đối>; chỉ sửa file trong `File đụng`: <danh sách>.
- Bỏ qua bước `Commit` trong plan; không commit, không push.
- Bugfix, hoặc đổi hành vi code chạy được từ MEDIUM → gọi Skill tool với `kiem-thu`, test đỏ trước khi sửa (R-139).
- Không sửa plan.md, progress.md. Không gọi subagent.
- Dừng và báo (BLOCKED / NEEDS_CONTEXT) khi: phải chọn giữa nhiều cách kiến trúc; cần hiểu code ngoài phạm vi mà không
  rõ; phải sửa file ngoài `File đụng`; plan / spec không nói đủ để chọn hành vi (giá trị biên, thông báo lỗi,
  quy định chưa nêu) — không tự diễn giải.

Xong: chạy lệnh "Xong khi" của mục; ghi <thư mục artifact>/report/<ID>.md theo mẫu dưới — chỉ lệnh và dòng kết quả cuối,
không dán log thô, che PII.

Trả về ≤ 15 dòng: Trạng thái DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED · file đã đổi · dòng verify · Tự chọn ·
lo ngại · đường dẫn report.
```

Report template:

```markdown
# <ID> · <tên task>

## Lần 1 · <agent> · <YYYY-MM-DD>
- Làm: <1–3 dòng>
- Verify: `<lệnh>` → <dòng kết quả cuối>
- Lệch plan: không | <chỗ lệch, vì sao>
- Tự chọn: không | <chỗ plan/spec không nói mà chỉ nhận ra sau khi đã làm; chọn gì>
- Lo ngại: không | <…>
```

A fix round appends a section `## Sửa vòng 1 · <YYYY-MM-DD>` with `Finding:` (pointing to the line in `review.md`) and `Verify:` (the covering test
command → result).

## Review task

Main packs the diff into one file in a temp folder outside the repo (Claude: scratchpad), leaving out generated files:
`{ git log --oneline <base>..HEAD; git diff --stat <base>..HEAD; git diff -U10 <base>..HEAD; } > <tạm>/review-<ID>.txt`.

```text
Review task <ID> · <tên>: <mô tả một dòng>.

Yêu cầu: <plan.md> mục `### <ID>` + <mục spec> / không có.
Ràng buộc chung: <…> / không có.
Khoảng: <base>..HEAD.
Gói diff: <tạm>/review-<ID>.txt — đọc file này trước.
Lời khai của implementer: <report/<ID>.md> — lời khai chưa kiểm: đối chiếu với diff; lý do tác giả ghi (giữ đơn giản,
YAGNI…) không hạ mức finding; dòng `Tự chọn` đã chốt → quyết định cuối ở `Đã chốt` của
`progress.md`.
Test trong report đã chạy và main đã chạy lại lệnh kiểm; không chạy lại trừ khi nghi một chỗ cụ thể.
Ngoài format thường, thêm mục "Không kiểm được từ diff": yêu cầu nằm ở code không đổi hoặc trải nhiều task (rỗng ghi
"không có").
Không gọi subagent.
```

Main checks each line of "Không kiểm được từ diff" itself before switching the cell to `DONE`; a line that is a real gap → treat it as a finding.

## Xác nhận

```text
Vòng xác nhận task <ID>. Finding cần kiểm (nguyên văn):
1. <…>

Khoảng commit sửa: <sha trước sửa>..HEAD. Report: <report/<ID>.md> (mục Sửa vòng 1).
Với mỗi finding: ĐÃ SỬA / CHƯA SỬA kèm file:dòng ("đã thử" không phải đã sửa).
Lỗi mới trong diff sửa: <mức + file:dòng> / không có.
Vấn đề ngoài diff sửa: ghi riêng, không kéo dài vòng / không có.
Không gọi subagent.
```

## Review cuối

<!-- Bảng đối chiếu spec rút ý từ github.com/github/spec-kit · templates/commands/converge.md (MIT, © GitHub, Inc.), bản 1.2.5. -->
Main packs the diff into one file in a temp folder outside the repo (Claude: scratchpad), leaving out generated files:
`{ git log --oneline <chay_tu>..HEAD; git diff --stat <chay_tu>..HEAD; git diff -U10 <chay_tu>..HEAD; } > <tạm>/review-cuoi.txt`.

```text
Review cuối plan <thư mục artifact>. Khoảng: <chay_tu>..HEAD (bỏ file sinh ra: <…> / không có).
Gói diff: <tạm>/review-cuoi.txt — đọc file này trước.

Đọc: intent.md · spec.md / không có · plan.md · Review Focus của plan (nguyên văn) / không có · review.md dòng `hoãn` ·
progress.md › Đã chốt (gồm quyết định chế độ 3).

Yêu cầu:
- Hành vi spec không nói → chấm theo kỳ vọng hợp lý của người dùng, theo hậu quả.
- Thêm mục "Đã gạt ra": mỗi hành vi đã cân nhắc nhưng gạt ra ngoài spec, kèm lý do (rỗng ghi "không có").
- Thêm mục "Không kiểm được từ diff" như review task.
- Thêm bảng "Đối chiếu spec": mỗi mục spec (không có spec thì mỗi tiêu chí hoàn thành của intent) một dòng
  `mục · đủ | một phần | thiếu | trái · bằng chứng file:dòng`; dòng `đủ` cùng bằng chứng gộp được. Thêm dòng
  `ngoài yêu cầu` cho hành vi diff có mà spec, plan không nêu, không trùng mục "Đã gạt ra"; mức mặc định MEDIUM,
  nâng theo hậu quả. Dấu DONE ở progress.md và lời khai trong report không phải bằng chứng. Dòng khác `đủ` là
  finding: `thiếu`, `trái` từ HIGH; còn lại chấm theo hậu quả; dòng cùng nguyên nhân gộp một finding.
Không gọi subagent.
```
