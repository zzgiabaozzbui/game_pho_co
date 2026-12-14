# Dùng hệ thống thiết kế của dự án

Hồ sơ thiết kế và skill local của dự án là nguồn đầu tiên cho giao diện. Đọc chúng cùng màn mẫu đang chạy trước khi viết code. Khi các nguồn mâu thuẫn, theo thứ tự ở skill `thiet-ke-ui` §6.

## Tìm nguồn theo stack

| Stack | Tìm token và component ở đâu |
|---|---|
| React với AntD | Tìm theme, `ConfigProvider`, token AntD, component dùng chung và skill `frontend-standards` (gói `react-antd`, nếu cài). |
| React web không dùng AntD | Tìm biến CSS, theme, component dùng chung và style của màn mẫu. |
| Next.js | Tìm theme, CSS toàn cục, component dùng chung và quy ước của app trước khi thêm style tại trang. |
| Expo, React Native | Tìm theme, hằng số giao diện, component dùng chung và style của màn mẫu. |

Đường dẫn cụ thể thuộc từng dự án. Không suy ra vị trí token chỉ từ tên stack.

## Trước khi tạo mới

1. Đọc hồ sơ thiết kế, skill local và một màn mẫu cùng loại.
2. Tìm token theo vai trò, component có sẵn và cách màn mẫu xử lý trạng thái.
3. Dùng lại giá trị và component phù hợp. Giữ cách gọi tên và hành vi đã dùng trong dự án.
4. Nếu không có token hoặc component phù hợp, ghi nhu cầu, nơi dùng và ví dụ màn mẫu. Đề xuất bổ sung qua luồng #37 theo skill `thiet-ke-ui` §0. Không đặt giá trị màu tạm tại chỗ.

**[Đề xuất]** Những dấu hiệu lệch hệ gồm cùng vai trò nhưng khác token, component trùng chức năng, khoảng cách hoặc kiểu chữ lệch màn mẫu, trạng thái cùng loại dùng câu chữ khác nhau, và màu viết trực tiếp ngoài nguồn token. Kiểm từng dấu hiệu với hồ sơ dự án trước khi kết luận.

Nếu thiếu hồ sơ thiết kế, áp dụng đúng cổng L1, L2, L3 trong router. Reference này không tự mở rộng quyền tạo hệ thống mới.
