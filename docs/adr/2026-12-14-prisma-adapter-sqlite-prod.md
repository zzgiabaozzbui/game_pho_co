---
trang_thai: accepted
ngay: 2026-12-14
khu_vuc: [du-lieu]
thay_the: []
bi_thay_boi: null
---

# Prisma 7 với driver adapter; production chạy SQLite trong volume, MySQL là dự phòng

## Bối cảnh

Lúc khởi đầu máy dev không có MySQL. Ứng dụng chạy một instance, lượng ghi thấp. Prisma 7 bắt buộc truyền driver adapter cho PrismaClient.

## Quyết định

- Schema chỉ dùng kiểu portable (String, Int, Float, Boolean, DateTime); JSON lưu dạng chuỗi.
- `src/lib/db.ts` chọn adapter theo `DATABASE_URL`: SQLite → `PrismaBetterSqlite3`, MySQL → `PrismaMariaDb`.
- Production chạy SQLite tại `/data/phoco.db` (bind mount `./data`). MySQL chỉ bật qua profile `mysql` của compose, đổi `provider` khi build.

## Phương án bị loại

- MySQL làm CSDL production mặc định — thêm một service phải vận hành, chưa cần ở tải hiện tại.
- Bỏ Prisma, dùng SQL thuần — mất type an toàn và đường chuyển sang MySQL.

## Hệ quả

- Backup = chép thư mục `./data` (gồm DB và uploads).
- Chỉ chạy được một instance app (SQLite một file, rate limit trong bộ nhớ). Scale ngang cần MySQL và rate limit dùng chung.
- `better-sqlite3` giữ ở 12.x vì bản 13 không có prebuild cho Windows.
- Việc phải làm theo: sửa "MySQL production" trong `AGENTS.md` và `.apm/instructions/00-project-game-pho-co.instructions.md`.

## Nguồn

- Chốt bởi: chủ dự án · 2026-12-14
- Code: `web/src/lib/db.ts`, `web/prisma/schema.prisma`, `web/prisma.config.ts`, `docker-compose.yml`
