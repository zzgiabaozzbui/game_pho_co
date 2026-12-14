---
trang_thai: accepted
ngay: 2026-12-14
khu_vuc: [luat-choi]
thay_the: []
bi_thay_boi: null
---

# Mọi trạm mở ngay từ đầu, tuyến chỉ là gợi ý tham khảo

## Bối cảnh

Du khách vào phố cổ từ nhiều ngả và đi theo lịch riêng. Bắt đi đúng thứ tự 36 trạm làm người chơi phải vòng lại đầu tuyến.

## Quyết định

- Không khoá trạm theo thứ tự: trạng thái trạm chỉ là chưa check-in, đã check-in, đã hoàn thành.
- Gợi ý sang trạm kế theo số thứ tự trạm chỉ để tham khảo. Lần xem gợi ý đầu ở một trạm trừ 20 điểm; điểm trạm không dưới 50.
- Server chỉ trả câu đố cho trạm mà người chơi đã check-in được duyệt.
- Paywall trong schema (`Station.isPaid`, `PlayerUnlock`, `SiteConfig`) là phần còn sót, chưa có code dùng. Bật paywall cần một ADR mới thay ADR này.

## Phương án bị loại

- Mở dần theo tuyến (trạm sau mở khi xong trạm trước) — ép đường đi, không hợp du khách tự do.

## Hệ quả

- Không có thực thể "tuyến" trong CSDL; số thứ tự trạm (`orderIndex`) là nguồn duy nhất của tuyến.
- Chú thích của model `Station` trong `web/prisma/schema.prisma` còn ghi "tuyến mở dần" — mô tả cũ, lệch code.

## Nguồn

- Chốt bởi: chủ dự án · 2026-12-14
- Code: `web/src/lib/game.ts` (`computeStatuses`, `HINT_PENALTY`, `MIN_POINTS`); commit `df9f896`
