---
trang_thai: accepted
ngay: 2026-12-14
khu_vuc: [trien-khai]
thay_the: []
bi_thay_boi: null
---

# Phát hành bằng image Docker build sẵn: Next standalone kèm SQLite đã seed

## Bối cảnh

Server đích chỉ cần chạy `docker compose`, không build tại chỗ. Lần chạy đầu phải có sẵn 36 trạm mà không cần chạy seed bằng tay.

## Quyết định

- `web/Dockerfile` multi-stage: build Next `output: standalone`, seed SQLite 36 trạm, bake vào `/app/seed/phoco.db`.
- Entrypoint chép DB seed sang `/data/phoco.db` chỉ khi file chưa tồn tại; dữ liệu đang chạy không bị ghi đè.
- Image đẩy lên Docker Hub có gắn tag phiên bản; `docker-compose.yml` ghim tag đó (skill `phat-hanh-docker`).
- `ADMIN_PASSWORD` và `SESSION_SECRET` bắt buộc khai trong `.env` của server; thiếu thì compose dừng.

## Phương án bị loại

- Build tại server từ mã nguồn — server cần toolchain Node và mất thời gian build mỗi lần deploy.
- Nền tảng serverless — SQLite một file và thư mục uploads cần đĩa bền.

## Hệ quả

- Sửa seed không ảnh hưởng DB đã deploy; nội dung vận hành sửa qua `/admin`.
- Lockfile phải sinh trong Linux khi `npm ci` báo thiếu optional deps.
- Mọi file ghi ra phải nằm trong `/data`; đường ghi ngoài volume sẽ mất khi thay container.

## Nguồn

- Chốt bởi: chủ dự án · 2026-12-14
- Code: `web/Dockerfile`, `docker-compose.yml`; commit `952bcd7`, `08e626e`, `43bf56d`
