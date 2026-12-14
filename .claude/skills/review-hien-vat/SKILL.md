---
name: review-hien-vat
description: 'Review intent, spec, plan của task bằng reviewer context mới trước khi chạy, kể cả hiện vật do phiên khác hoặc Codex viết. Dùng khi writing-plans §6 cần review plan, hoặc USER nói "review plan", "review spec", "soát intent", "review hiện vật", "cắt bớt plan" cho một thư mục trong docs/artifact/.'
---

# Review hiện vật

Review `intent.md`, `spec.md`, `plan.md` **trước khi chạy**, chưa có diff. Soát cả phần nào thật cần: mục thừa cắt ở hiện vật rẻ hơn cắt ở code. Review code: `dieu-huong` › `review-commit`
› Review. Luật nối, không định nghĩa lại: R-120 (reviewer theo loại, context mới) · R-092 (`review.md`).

## 1 · Ranh giới

- `writing-plans` §6 quyết plan nào bắt buộc review; skill này chỉ giữ mẫu và cách làm.

## 2 · Chọn mẫu và reviewer

| Thư mục có | Mẫu |
|---|---|
| `plan.md` | §3 Mẫu plan, `assets/mau-review-plan.md` (soát cả intent, spec) |
| `intent.md`, có hoặc không `spec.md`, chưa có `plan.md` | §4 Mẫu intent / spec, `assets/mau-review-intent.md` |

Reviewer theo loại việc trong hiện vật: code → `code-reviewer` · luật / skill / agent / hook / `CLAUDE.md` →
`rule-reviewer`; có cả hai loại → hai reviewer, cùng mẫu. Context mới, không fork. Một vòng, không vòng xác nhận.

## 3 · Mẫu plan

`assets/mau-review-plan.md`: dán nguyên nội dung làm prompt cho reviewer, thay `<thư mục artifact>`.

## 4 · Mẫu intent / spec

`assets/mau-review-intent.md`: dán nguyên nội dung làm prompt cho reviewer, thay `<thư mục artifact>`.

## 5 · Sau review

- Finding là giả thuyết: đọc chỗ trích dẫn trước khi sửa (`dieu-huong` › `review-commit` › Review).
- Gọi từ `writing-plans`: xử lý finding theo §6 của skill đó. Finding "đề xuất cắt" không tự sửa: nêu đích danh ở đoạn
  dẫn trước câu Duyệt plan (`writing-plans` §7), USER quyết.
- USER gọi: báo bảng Truy vết và finding theo mức. Sửa hiện vật khi USER đồng ý; plan đã duyệt thì sửa là đổi plan,
  USER duyệt lại. Finding CRITICAL / HIGH / MEDIUM chưa sửa → một dòng `review.md` theo mẫu `docs-standards` ›
  `style.md`.
- Finding "đề xuất cắt": USER quyết từng mục; mục cắt chuyển vào `Không làm` của `intent.md` (plan đã duyệt → đổi
  plan, USER duyệt lại).
- Mỗi ca ép (mục "ép bằng ca" ở §3, §4) trả lời đúng một câu hỏi, ghi ở đầu ca; câu hỏi chưa rõ → ghi giả định đã chọn.
- Ca ép cho kết luận USER chốt → một dòng `Đã chốt` (câu hỏi + câu trả lời) ở `progress.md`, chưa có thì cuối `intent.md`;
  kết luận là quyết định ảnh hưởng ra ngoài task → ADR theo `grilling` › `adr.md`.
