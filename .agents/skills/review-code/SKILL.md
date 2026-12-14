---
name: review-code
description: 'Review diff code: script chọn file, gom bundle; code-reviewer song song theo bundle; xác minh finding CRITICAL / HIGH. Dùng khi R-120 cần reviewer cho diff code hoặc USER nói "review code", "review diff", "review nhánh", "review PR". Diff luật → rule-reviewer; intent / spec / plan → review-hien-vat.'
---

# Review code

Luật nối, không định nghĩa lại: R-120 (khi nào bắt buộc, số vòng, reviewer context mới) · R-119 (verify) · R-138 (hỏi
gom). Xử lý finding sau khi có báo cáo: `dieu-huong` › `review-commit.md` › Review mục 3–4.

## 1 · Chọn file và gom bundle

Ở gốc repo chạy:

```bash
node .claude/skills/review-code/scripts/review-scope.mjs BASE..HEAD
```

Harness khác: thay `.claude/skills` bằng thư mục cài skill của harness. Không truyền khoảng → script lấy `git diff HEAD`
cộng file chưa track.

Script in JSON: `boQua` (file bỏ kèm lý do: `lockfile`, `sinh ra`, `nhị phân`, `ignore`) và `bundles` (mỗi bundle có
`id`, `files`, `dong`). Đọc `boQua`: file bị bỏ nhầm → thêm vào bundle gần nhất khi giao. `bundles` rỗng → không có gì
để review, báo USER. Script thoát 1 → báo dòng lỗi nguyên văn (R-087).

Quy tắc gom: file test đi với file nguồn cùng tên gốc, file i18n anh em đi cùng nhau, nhóm xếp vào bundle đến trần 8 file
/ 500 dòng đổi; một nhóm không bao giờ bị tách. Dự án tách tầng theo thư mục (controller, service, DTO, SP) → khai nhóm ở
`docs/agent/review-bundles.json`:

```json
{
  "ignore": ["^src/generated/"],
  "groups": ["(?:Controllers|Services|Dtos)/(?<key>\\w+?)(?:Controller|Service|Dto)\\.cs$"],
  "maxFiles": 8,
  "maxLines": 500
}
```

File khớp cùng một regex trong `groups` và cùng giá trị nhóm `key` vào chung một nhóm. Mọi khoá đều tuỳ chọn.

## 2 · Giao reviewer

- Một bundle → một `code-reviewer`.
- Nhiều bundle → mỗi bundle một `code-reviewer`, gọi song song trong cùng một lượt; reviewer không gọi agent khác. Trên 6
  bundle → báo USER số reviewer trước khi gọi.
- Prompt mỗi reviewer: mẫu `subagent-driven-development` › `giao-viec.md` (việc đã làm · plan / spec ·
  `BASE..HEAD`) cộng dòng `Bundle: <id> — <file>, <file>, …`.
- Nhiều bundle → trục Spec (a) thiếu requirement chỉ reviewer bundle B1 xét, trên cả khoảng diff; reviewer khác chỉ nêu
  Spec (b), (c) trong file của mình.
- Harness không gọi được subagent song song → gọi tuần tự từng bundle. Harness không có reviewer riêng → theo R-120.

## 3 · Xác minh finding CRITICAL / HIGH

Mỗi finding CRITICAL / HIGH, ở cả trục Chuẩn và Spec → một `code-reviewer` mới, không phải instance đã nêu finding.
Nhiều finding → gọi song song. Prompt:

```text
Chế độ: xác minh finding
Khoảng diff: <BASE..HEAD>
Finding: <mức> · <file:dòng> · <nội dung finding, nguyên văn>
Đoạn code reviewer trích: <đoạn trích>
Việc: đọc code quanh đoạn trích và chỗ gọi liên quan. Dòng đầu trả đúng một chữ `Đúng` hoặc `Sai`, rồi lý do kèm bằng
chứng (file:dòng, kịch bản input → kết quả sai). Finding đúng mà dòng lệch → ghi `file:dòng` đúng.
```

- `Sai` → chưa sửa; ghi `review.md` dòng `<ID> · R<n> · <mức> · file:dòng · sai theo xác minh: <lý do> · hoãn`, đưa USER
  trong báo cáo; chỉ USER bác (`review-commit.md` › Review mục 4). Không có `review.md` (review ngoài plan) → nêu trong
  câu trả lời.
- `Đúng` → giữ finding, dùng `file:dòng` bản xác minh trả.
- Finding MEDIUM / LOW không qua bước này.
- Bước xác minh không tính là một vòng review của R-120.

## 4 · Gộp và xử lý

Gộp finding của mọi bundle theo `dieu-huong` › `review-commit.md` › Review mục 4, rồi xử lý theo mục 3–4 đó. Vòng xác
nhận sau khi sửa (R-120) chạy lại §1–§3 trên khoảng diff của phần sửa.
