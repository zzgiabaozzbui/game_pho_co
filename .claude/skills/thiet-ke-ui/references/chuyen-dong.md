# Chuyển động giao diện

Chuyển động chỉ dùng khi giúp người dùng hiểu thay đổi trạng thái, quan hệ không gian hoặc kết quả thao tác. Hồ sơ thiết kế và nền tảng mục tiêu quyết định cách áp dụng.

## Thời lượng và easing

- [Chuyên gia] Với ứng dụng nghiệp vụ, giữ chuyển động dưới 300 ms. Với trang tiếp thị, có thể dùng tối đa 500 ms khi chuyển động phục vụ nội dung. https://emilkowal.ski/ui/you-dont-need-animations · https://www.nngroup.com/articles/animation-duration/
- [Chuyên gia] Dùng ease-out khi phần tử đi vào để phần lớn chuyển động hoàn tất sớm. Chọn easing theo việc đang diễn ra, không áp cùng một đường cong cho mọi chuyển động. https://www.nngroup.com/articles/animation-duration/
- [Đề xuất] Chỉ animate `transform` và `opacity` theo mặc định để hạn chế bố cục bị tính lại. Thuộc tính khác cần lý do và kiểm hiệu năng.
- [Chuyên gia] Đặt `transform-origin` gần điểm kích hoạt của popover hoặc menu để chuyển động thể hiện quan hệ với điều khiển mở nó. https://emilkowal.ski/ui/you-dont-need-animations
- [Đề xuất] Trạng thái nhấn có thể thu nhỏ tới `scale(0.97)` trong lúc bấm. Không làm thay đổi kích thước bố cục hoặc khiến điều khiển khó nhìn.

## Khi không nên chuyển động

- [Chuyên gia] Không animate thao tác bàn phím và thao tác lặp. Tránh chuyển động nhấp nháy hoặc tự chạy kéo dài. https://emilkowal.ski/ui/you-dont-need-animations
- [Chuẩn] Tôn trọng `prefers-reduced-motion`; cung cấp trạng thái tĩnh tương đương. https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- [Đề xuất] Khi người dùng yêu cầu giảm chuyển động, bỏ hoặc rút gọn chuyển động không thiết yếu. Giữ thay đổi trạng thái rõ bằng chữ, vị trí hoặc độ mờ phù hợp.
- [Đề xuất] Không dùng chuyển động để trì hoãn thao tác, che nội dung, tạo áp lực hoặc thay thông báo trạng thái.

## Thời gian chờ và phản hồi

- [Chuyên gia] Dưới khoảng một giây thường không cần loader. Với thời gian chờ khoảng 2–10 giây, có thể dùng spinner hoặc skeleton. Trên 10 giây, báo tiến độ nếu đo được và cho phép huỷ nếu thao tác hỗ trợ. Đây là ngưỡng hướng dẫn, không phải cam kết hiệu năng. https://www.nngroup.com/articles/skeleton-screens/
- [Đề xuất] Tránh spinner nhấp nháy cho phản hồi rất ngắn. Skeleton chỉ dùng khi nó gần với cấu trúc nội dung sắp hiện; nếu không, thông báo tải đơn giản dễ hiểu hơn.
- [Chuẩn] Theo dõi INP ở phân vị 75; mục tiêu tốt là không quá 200 ms. Chuyển động không được làm chậm phản hồi thao tác. https://web.dev/articles/inp
- [Đề xuất] Giữ bố cục ổn định trong lúc tải để nội dung đến không đẩy điều khiển đang dùng ra khỏi vị trí.

## Token và nghiệm thu

- [Chuẩn] Material 3 có token thời lượng và easing (50–1000 ms), nhưng M3 đã đánh dấu hệ easing và thời lượng này là không còn bảo trì; chỉ tham khảo, không dùng như hệ đang sống. Không sao chép token máy móc nếu chúng vượt mục tiêu thời lượng của giao diện. https://m3.material.io/styles/motion/easing-and-duration/tokens-specs
- [Đề xuất] Kiểm trạng thái vào, thoát, mở, đóng và nhấn ở thiết bị đại diện. Thử cả chế độ giảm chuyển động và thao tác bàn phím.
- [Đề xuất] Ghi môi trường, thao tác và thời gian phản hồi khi báo lỗi. Ảnh chụp đơn lẻ không chứng minh chuyển động hoặc hiệu năng.
