# Công cụ Next.js

1. Đọc package.json và lockfile để dùng đúng package manager, script và phiên bản Node của project.
2. Kiểm dependency sẵn có trước khi thêm thư viện. Nếu cần thêm, kiểm tương thích với React và Next.js đang dùng, ghi lý do trong báo cáo.
3. Chạy lint, typecheck, test và build bằng script project cung cấp. Không tự giả định script hoặc chạy format ghi đè cả repo.
4. Với thay đổi UI, thử route liên quan trong trình duyệt ở desktop và mobile; kiểm console, request lỗi, trạng thái loading và bàn phím.
5. Báo lệnh, exit code và phần chưa kiểm được. Build xanh không chứng minh auth hoặc cache đúng.

Nguồn: https://nextjs.org/docs/app/guides/production-checklist
