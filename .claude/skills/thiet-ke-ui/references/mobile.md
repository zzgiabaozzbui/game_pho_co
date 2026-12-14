# Giao diện mobile trên Expo

Áp dụng cho màn dùng trên thiết bị cầm tay. Người làm theo hồ sơ thiết kế và phần bắt buộc của `thiet-ke-ui`.

## Tương tác và bố cục

- [Chuẩn] Vùng chạm của điều khiển đạt ít nhất 44 × 44 điểm trên iOS (Apple) và 48 × 48 dp trên Android (Material). App chạy cả hai nền tảng dùng ngưỡng của nền tảng đang chạy. Hồ sơ thiết kế yêu cầu vùng lớn hơn thì theo hồ sơ.
- [Đề xuất] Đặt điều khiển chính trong vùng giữa dễ với tới. Thanh điều hướng có tối đa bốn mục chính và hiển thị đủ tên; không giấu mục chính trong menu chỉ để tiết kiệm chỗ.
- [Chuẩn] Tôn trọng safe area, thanh trạng thái và vùng cử chỉ của thiết bị. Khi bàn phím ảo mở, ô đang nhập và hành động tiếp theo vẫn thấy được hoặc cuộn tới được.
- [Chuẩn] Dialog và alert theo quy ước Apple trên iOS, Material 3 trên Android. Nhãn nút nêu hành động. Hành động phá huỷ cần cách hủy rõ và mức xác nhận phù hợp.

## Nghiệm thu

- [Đề xuất] Thử màn rỗng, đang tải, lỗi và nội dung tiếng Việt dài ở cỡ chữ tăng. Kiểm thao tác bằng ngón tay, focus, cuộn và bàn phím ảo.
- [Đề xuất] Dùng thiết bị thật hoặc emulator của từng nền tảng mục tiêu để nghiệm thu. Web preview chỉ giúp xem sớm; nó không chứng minh hành vi safe area, bàn phím hoặc dialog gốc.
