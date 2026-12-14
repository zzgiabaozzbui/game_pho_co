# Phê bình giao diện

Chỉ chấm khi có màn chạy hoặc ảnh chụp đủ rõ. Ghi bối cảnh, kích thước màn và việc người dùng đang làm. Với L2 trở lên và mức P, theo thứ tự critic rồi `ux-tester` trong skill `thiet-ke-ui` §5. Người dùng quyết định kết luận cuối.

## Rubric tám tiêu chí

| Tiêu chí | Câu hỏi chấm |
|---|---|
| Mục tiêu | Màn có giúp hoàn thành việc chính không? |
| Cấu trúc | Người dùng có nhận ra đối tượng, quan hệ và bước tiếp theo không? |
| Phân cấp thị giác | Nội dung quan trọng có nổi bật đúng mức không? |
| Nhất quán hệ thống | Token, component và câu chữ có khớp hồ sơ cùng màn mẫu không? |
| Trạng thái và phản hồi | Màn có xử lý ban đầu, tải, có dữ liệu, rỗng và lỗi không? |
| Nội dung | Nhãn và thông báo có rõ, ngắn và chỉ cách hành động không? |
| Tiếp cận | Người dùng có đọc, điều hướng và hiểu trạng thái bằng nhiều cách không? |
| Khả năng chịu dữ liệu | Chữ dài, số lớn và màn hẹp có còn dùng được không? |

Chấm mức độ vấn đề của từng tiêu chí từ 0 đến 4. Mức 0 là không thấy vấn đề; 1 là vấn đề hình thức; 2 là vấn đề nhỏ; 3 là vấn đề lớn cần ưu tiên; 4 là lỗi chặn việc chính hoặc gây hại nghiêm trọng. Ghi “chưa kiểm” nếu thiếu bằng chứng; đừng đổi thành 0. **[Chuyên gia]** Thang mức độ lấy từ heuristic severity rating, không phải điểm chất lượng đã được đo trên người dùng.

## Hai lượt đánh giá

**[Chuyên gia]** Lượt một xem hết các màn và trạng thái có trong ảnh hoặc trên màn chạy, ghi vấn đề, chưa sửa. Lượt hai xem lại từng màn theo tám tiêu chí, đối chiếu hồ sơ và màn mẫu, rồi gộp vấn đề trùng. Mỗi nhận xét phải có vùng ảnh hoặc bước tái hiện. Tối đa hai lượt (`thiet-ke-ui` §5). Đi luồng bằng thao tác thật là việc của `ux-tester`.

Với mỗi bước của việc chính, hỏi bốn câu trong cognitive walkthrough. Người dùng có muốn đạt kết quả này không? Họ có thấy hành động cần làm không? Họ có hiểu hành động đó dẫn tới kết quả không? Sau thao tác, họ có nhận ra mình đã tiến gần kết quả không? **[Chuyên gia]** Câu trả lời là giả thuyết đánh giá cho tới khi có kiểm thử với người dùng.

## Mẫu issue

- Thấy gì: nêu vùng màn và bằng chứng trên ảnh hoặc bước tái hiện.
- Nguyên lý: nêu tiêu chí rubric hoặc quy tắc của hồ sơ dự án.
- Tác động: nêu việc người dùng không làm được hoặc bị chậm, nhầm.
- Sửa nhỏ nhất: nêu một thay đổi đủ xử lý vấn đề.
- Phạm vi: ghi trong hoặc ngoài phạm vi task hiện tại.
- Mức: ghi 0–4 hoặc “chưa kiểm”.

Đầu ra gồm danh sách issue theo mẫu trên, mỗi issue ghi tên ảnh và vùng trên ảnh. Ảnh phải gắn với màn và trạng thái thực tế.

## Dấu hiệu giao diện rập khuôn

Danh sách rà ngày 2026-11-09. **[Chuyên gia]** Kiểm gradient tím, nền trắng và chữ Inter được dùng như mặc định vô cớ; thẻ nào cũng có cùng bóng và bo góc; nhiều nút cùng cấp nổi bật; nội dung giả quá ngắn; biểu đồ trang trí không trả lời câu hỏi; trạng thái rỗng và lỗi chỉ có câu chung chung. Đây là dấu hiệu cần đối chiếu bối cảnh, không phải lệnh cấm một phong cách. Cập nhật danh sách khi có bằng chứng mới.

## Giới hạn bằng chứng

**[Nghiên cứu]** Một người đánh giá không đủ để tìm hết vấn đề. **[Chuyên gia]** AI có thể báo sai khi chấm giao diện; ghi tỷ lệ báo sai khi có tập issue được người kiểm độc lập. Công cụ tự động chỉ bắt được một phần lỗi tiếp cận; đối chiếu `accessibility.md` của skill `frontend-standards` khi dùng gói `react-antd`. Ảnh chụp không chứng minh hành vi bàn phím, mạng hoặc dữ liệu thật. Không gọi bài chấm này là kiểm thử với người dùng.
