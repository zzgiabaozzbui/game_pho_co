# Khởi tạo design system

Luồng #37 tạo hoặc cập nhật design system khi USER chấp thuận. Cổng và mức việc nằm trong skill `thiet-ke-ui`. Agent chỉ đề xuất; USER chọn hướng và duyệt thay đổi.

## Ba đầu ra

1. Token nguồn nằm trong code và được giao diện sử dụng.
2. Hồ sơ thiết kế ghi quyết định của dự án theo `assets/mau-ho-so-thiet-ke.md` của skill `thiet-ke-ui`.
3. Trang mẫu chạy và render được. Trang này thể hiện token, component nền và các trạng thái chính.

Ba đầu ra phải khớp nhau. Hồ sơ dẫn tới token và trang mẫu, không sao chép giá trị ở nhiều nơi.

## Nhánh Khởi tạo

1. Viết brief theo `boi-canh-va-brief.md`. USER chốt mục tiêu, người dùng và các lựa chọn chỉ USER trả lời.
2. Tạo 2–3 hướng mockup theo `dieu-huong` › `fe.md` › Mockup (luồng #15). Mockup là artifact, chưa vào code giao diện.
3. `main` giao `design-critic` phê bình từng hướng trên ảnh chụp. USER chọn một hướng.
4. Tạo token, component nền và trang mẫu theo hướng đã chọn. Kiểm tra trang mẫu bằng hình render.
5. `main` giao `design-critic` hoặc `design-critic-web` rà trang mẫu. Ghi quyết định đã duyệt vào hồ sơ v1.

## Nhánh Trích xuất

1. Đọc theme, token và component wrapper đang chạy. Chụp 3–5 màn đại diện.
2. Ghi giá trị thực tế và chỗ lệch giữa các màn. Giữ nhãn "đã quan sát" cho giá trị đọc được và "đề xuất" cho giá trị muốn đổi.
3. Chọn màn mẫu từ các màn đã chụp. Dựng trang mẫu dùng token đã trích xuất.
4. `main` giao `design-critic` hoặc `design-critic-web` rà trang mẫu. Ghi hồ sơ v1 theo trạng thái đã duyệt.

Sửa các chỗ lệch là task riêng. Việc trích xuất không tự đổi giao diện đang chạy.

## Token theo stack

- AntD dùng `theme.token` và biến CSS xuất từ cùng nguồn.
- Tailwind dùng `@theme`.
- Expo dùng `theme.ts`.
- Mỗi stack có một file token JSON để `scripts/kiem-mau.mjs` của skill `thiet-ke-ui` đọc. JSON phản ánh token nguồn, không là bảng màu tự tạo riêng.

**[Đề xuất]** Các hệ màu chính thức dùng thang màu và token theo vai trò. Vì vậy, cần kiểm tương phản trên cặp màu thực dùng, kể cả khi màu được sinh bằng công cụ. Với AntD, quy tắc mã màu của R-062 (gói `react-antd`, nếu cài) vẫn áp dụng. Hướng dẫn accessibility nằm ở `accessibility.md` của skill `frontend-standards` (gói `react-antd`, nếu cài).

## Thay đổi sau v1

Mỗi thay đổi design system đi qua #37. Hồ sơ ghi ngày, quyết định, lý do, màn bị ảnh hưởng và người duyệt. Agent đề xuất token hoặc component mới khi đã chỉ ra nhu cầu cụ thể; agent không tự thêm vào thư viện. Hồ sơ chỉ giữ quyết định còn hiệu lực và nhật ký ngắn.

Khi làm lại phần lớn giao diện, dùng feature flag để so sánh phiên bản cũ và mới trên cùng luồng. USER duyệt trước khi chuyển mặc định.
