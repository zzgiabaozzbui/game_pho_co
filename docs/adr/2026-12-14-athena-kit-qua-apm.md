---
trang_thai: accepted
ngay: 2026-12-14
khu_vuc: [cong-cu]
thay_the: []
bi_thay_boi: null
---

# Dùng Athena Agent Kit qua APM làm bộ luật và skill cho agent

## Bối cảnh

Repo từng cài nhiều bộ AI kit riêng lẻ (ECC, Superpowers, Spec Kit, impeccable, taste-skill) và OpenCode; luật chồng chéo, khó cập nhật đồng bộ cho Claude Code và Antigravity.

## Quyết định

- Dùng Athena Agent Kit (gói `core`, `nextjs`, hook cho Claude và Antigravity), khai ở `apm.yml`, ghim `ref`.
- Dựng lại bằng `apm install ; apm compile ; apm audit`; cập nhật bằng đổi `ref` rồi `apm update --yes ; apm compile`.
- File APM sinh ra không sửa tay; phần riêng dự án đặt ở `.apm/`.
- Gỡ ECC, Superpowers, Spec Kit, impeccable, taste-skill và OpenCode.

## Phương án bị loại

- Giữ nhiều kit song song — luật mâu thuẫn, mỗi kit cập nhật một kiểu.

## Hệ quả

- `specs/` và `docs/constitution.md` chỉ còn là tài liệu lịch sử.
- Thêm luật hoặc thông tin dự án phải đi qua `.apm/` rồi `apm compile`.

## Nguồn

- Chốt bởi: chủ dự án · 2026-12-14
- Commit `be3a8b1`, `9a46f9b`; `apm.yml`
