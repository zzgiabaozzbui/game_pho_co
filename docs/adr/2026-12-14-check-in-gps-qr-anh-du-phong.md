---
trang_thai: accepted
ngay: 2026-12-14
khu_vuc: [luat-choi]
thay_the: []
bi_thay_boi: null
---

# Check-in bằng GPS hoặc QR, ảnh chỉ là đường dự phòng do admin duyệt tay

## Bối cảnh

Người chơi phải chứng minh đã đến trạm thì câu đố mới mở. GPS trong phố cổ nhà san sát hay lệch; nhận diện ảnh tự động cần dịch vụ AI trả phí, mà `docs/constitution.md` cấm dịch vụ trả phí trong luồng chơi MVP. Bản mô tả sản phẩm cũ trong `AGENTS.md` ghi "check-in bằng ảnh, không dùng GPS thuần", lệch với code đang chạy.

## Quyết định

- Hai cách chính, duyệt ngay (`APPROVED`): GPS trong bán kính geofence của trạm (mặc định 120 m), hoặc mã QR token của trạm.
- Cách dự phòng: người chơi gửi ảnh → `PENDING` → admin duyệt tay ở tab Duyệt trong `/admin`.
- Không có nhận diện ảnh tự động.

## Phương án bị loại

- Chỉ dùng ảnh làm cơ chế chính — cần admin trực liên tục, người chơi chờ duyệt mới chơi tiếp được.
- AI vision xác minh ảnh — dịch vụ trả phí, constitution cấm ở MVP; để phase sau nếu cần.
- GPS thuần — sai số trong ngõ hẹp làm người chơi đứng đúng chỗ vẫn bị từ chối.

## Hệ quả

- Admin vẫn phải duyệt hàng đợi ảnh; ảnh lưu ở thư mục uploads (`UPLOADS_DIR`).
- QR token phải in và dán tại trạm; QR sinh từ `/api/qr/[slug]`.
- Việc phải làm theo: sửa câu "không dùng GPS thuần" trong `AGENTS.md` cho khớp ADR này.

## Nguồn

- Chốt bởi: chủ dự án · 2026-12-14
- Code: `web/src/app/api/checkin/route.ts`, `web/src/app/api/checkin/photo/route.ts`, `web/src/app/api/admin/reviews/route.ts`; `docs/constitution.md` dòng 12
