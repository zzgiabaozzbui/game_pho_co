---
name: docs-standards
description: Quy ước chung viết tài liệu (nơi lưu hiện vật task, checklist rà PII/credential trước commit). Dùng skill này khi tạo mới hoặc chỉnh sửa các file tài liệu Markdown (.md) trong repo, và trước mọi commit.
---

# Luật tài liệu — khung chung

Đọc `references/style.md` trước khi ghi Markdown; đọc `references/data-sensitivity.md` ở bước cuối trước mọi commit. Một task có cả hai việc thì đọc cả hai reference tại đúng thời điểm.

| Đang làm gì | Mở |
|---|---|
| Ghi hiện vật của một task (intent/spec/plan…): quy ước thư mục, file bắt buộc | `references/style.md` (R-092) |
| Sắp `git commit` bất cứ thứ gì: quét PII, credential, khoá, IP nội bộ, ảnh chưa che; xử lý khi lỡ commit | `references/data-sensitivity.md` |
| Lập, sửa, đọc lộ trình dự án (`docs/du-an/lo-trinh.json`); khoá `hang_muc` · `module` · `tieu_chi` · `xong_luc` · `sprint` của `intent.md`; nhịp kanban (WIP) / sprint, đóng sprint, retro | `references/lo-trinh.md` (R-171) |

Mã `R-NNN` là định danh vĩnh viễn, tra bằng grep `R-NNN` trong `.apm/`.

Project thường mở rộng skill này bằng quy ước tài liệu riêng của mình (front-matter, mức chắc
chắn, template nghiệp vụ…) — reference đó nằm ở skill local của project, không thuộc gói này.

**Hai thứ hỏng nặng nhất, nhớ ngay cả khi chưa mở file:** không commit PII người dùng, credential,
IP nội bộ · nói về credential thì **mô tả, không trích dẫn**, kể cả khi đang cảnh báo về chính nó.
