# Định hướng thị giác

Reference này hỗ trợ việc L3 khi sản phẩm chưa có hướng thị giác đã được duyệt. Với dự án đã có hồ sơ thiết kế, theo hồ sơ đó. Các gợi ý dưới đây là **[Đề xuất]**, trừ khi có nhãn mức bằng chứng khác.

## Chốt hướng trước khi dựng

1. Tóm tắt chủ đề và người dùng bằng ba tính từ. Chọn từ mô tả cảm giác và cách sử dụng, không chỉ nêu màu hoặc phong cách.
2. Viết ba điều giao diện không nên tạo cảm giác. Mỗi điều cần phân biệt rõ với ba tính từ đã chọn.
3. Nêu tín hiệu trong brief dẫn tới từng lựa chọn. Không suy luận đặc điểm người dùng chỉ từ tên ngành hoặc hình ảnh quen thuộc.
4. Chọn một đến ba tham chiếu thị giác ngoài ngành có đặc điểm phù hợp. Nêu cụ thể đặc điểm sẽ học, như phân cấp chữ, khoảng trống hoặc cách trình bày dữ liệu. Không sao chép bố cục hay nhận diện.
5. Đề xuất hai hoặc ba hướng khác nhau rõ rệt. Mỗi hướng gồm tên ngắn, ba tính từ, một điểm khác biệt, một điểm cần kiểm và lý do phù hợp brief. Chờ người dùng chọn hướng trước khi hoàn thiện hệ thống thị giác.

**[Chuyên gia]** Thiếu chỉ dẫn về người dùng, giọng điệu và trạng thái có thể khiến giao diện hội tụ về các mẫu an toàn quen thuộc như chữ sans-serif, nền sáng và điểm nhấn chuyển sắc. Đổi một mặc định đơn lẻ thường chỉ tạo ra một mẫu quen thuộc khác. https://claude.com/blog/improving-frontend-design-through-skills

## Tạo điểm nhấn

- Dồn phần táo bạo vào một vùng có mục đích, như tiêu đề, hình ảnh chính hoặc một điểm nhấn dữ liệu. Giữ các vùng thao tác và nội dung còn lại dễ đọc, nhất quán. **[Đề xuất]**
- Dùng hồ sơ thiết kế, token và component có sẵn làm giới hạn. Không tự thêm màu, font hoặc chuyển động chỉ để làm khác biệt. Khi thiếu token, nêu đề xuất để người dùng quyết định theo quy trình của hệ.
- Kiểm tra toàn màn ở kích thước thật và ở thang xám. Điểm nhấn cần hỗ trợ thứ bậc nội dung, không được chỉ dựa vào màu sắc. **[Đề xuất]**

## Tham chiếu tạo bởi AI

- Chỉ dùng danh sách tham chiếu ngắn. Ghi tên, URL, ngày truy cập và đặc điểm cần học cho mỗi mục. Bỏ mục không có liên hệ rõ với brief.
- Xem tham chiếu AI như gợi ý tìm kiếm, không phải bằng chứng về xu hướng hay chất lượng. Kiểm tra trang gốc và quyền sử dụng trước khi đưa hình ảnh hoặc nội dung vào sản phẩm. **[Đề xuất]**
- So sánh các hướng bằng cùng nội dung, kích thước và tiêu chí. Không để một hình minh hoạ đẹp che khuất vấn đề về điều hướng, khả năng đọc hoặc hoàn thành tác vụ. Hiệu ứng thẩm mỹ có thể làm người xem dễ bỏ qua lỗi nhỏ, nhưng không sửa được lỗi sử dụng. **[Nghiên cứu]** https://www.nngroup.com/articles/aesthetic-usability-effect/

## Tín hiệu tin cậy

- Nêu rõ tổ chức chịu trách nhiệm, cách liên hệ và chính sách liên quan ở nơi người dùng cần quyết định.
- Dùng nội dung cụ thể, nhất quán và có thể kiểm tra. Không tạo lời chứng thực, số liệu, chứng nhận hoặc dấu hiệu bảo đảm khi chưa có nguồn xác thực.
- Cho biết dữ liệu nào được yêu cầu và vì sao. Không dùng bố cục, nội dung hoặc nút để gây áp lực chia sẻ thêm dữ liệu hay chọn phương án có lợi cho tổ chức.

Các tín hiệu này là gợi ý kiểm tra, không thay thế bằng chứng về chất lượng dịch vụ. **[Nghiên cứu]** https://credibility.stanford.edu/guidelines/index.html

## Kiểm tra dark patterns

Rà soát các lựa chọn có thể gây hiểu nhầm hoặc cản trở quyết định tự do, như mặc định có lợi cho tổ chức, chi phí xuất hiện muộn, huỷ khó hơn đăng ký, hoặc nút từ chối bị làm mờ. Mô tả vấn đề bằng hành vi cụ thể và đề xuất cách trình bày minh bạch. Không dùng danh sách này để kết luận về ý định của người thiết kế. **[Đề xuất]** https://deceptive.design/types

## Bàn giao hướng đã chọn

Ghi hướng được chọn, lý do gắn với brief, tham chiếu đã kiểm tra, điểm cần giữ và điểm cần tránh. Ghi rõ giả định còn mở để người dùng duyệt trước khi triển khai. Sau khi chốt, chuyển đặc điểm thị giác thành token và quy tắc component theo quy trình của hồ sơ thiết kế.
