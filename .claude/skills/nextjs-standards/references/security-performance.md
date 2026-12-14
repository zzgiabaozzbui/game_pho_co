# Bảo mật và hiệu năng

- Kiểm quyền trên server cho mỗi thao tác đọc/ghi dữ liệu riêng. Ẩn nút ở client không thay thế kiểm quyền.
- Không cache chung response hoặc HTML chứa dữ liệu theo người dùng. Ghi rõ chính sách cache cho từng nguồn dữ liệu nhạy cảm và thử bằng hai phiên người dùng khác nhau khi có môi trường test.
- Giữ logic bí mật trong module chỉ chạy ở server; chỉ biến môi trường được chủ ý công khai mới đi vào bundle client.
- Dùng Link, Image, metadata và phân tách component theo nhu cầu thực tế; đo Web Vitals hoặc bundle trước khi tối ưu.
- Giao diện dùng được bằng bàn phím, có nhãn điều khiển và focus nhìn thấy; kiểm mobile viewport và nội dung tải chậm.

Nguồn: https://nextjs.org/docs/app/guides/production-checklist
