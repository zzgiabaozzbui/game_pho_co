# Thị giác giao diện

Áp dụng khi dựng màn mới hoặc rà tổng thể. Hồ sơ thiết kế và màn mẫu quyết định lựa chọn cụ thể. Các con số dưới đây là điểm bắt đầu có nhãn bằng chứng, không thay quyết định theo ngữ cảnh.

## Lưới và breakpoint

- [Chuẩn] Ant Design dùng lưới 24 cột với breakpoint 576, 768, 992, 1200 và 1600 px. https://ant.design/components/grid
- [Chuẩn] Material 3 chia compact dưới 600 px, medium 600–839 px, expanded 840–1199 px, large 1200–1599 px và extra-large từ 1600 px. Số pane tham khảo lần lượt là 1, 1, 2, 2 và tối đa 3. https://m3.material.io/foundations/layout/breakpoints/overview
- [Đề xuất] Dùng hệ breakpoint của stack đang có. Kiểm nơi nội dung cần đổi số cột hoặc pane; không thêm breakpoint chỉ để khớp một thiết bị cụ thể.
- [Đề xuất] Màn hẹp ưu tiên một pane. Màn rộng có thể dùng hai pane cho danh sách và chi tiết; chỉ dùng ba pane khi việc chính cần so sánh đồng thời.

## Khoảng cách và mật độ

- [Chuẩn] Ant Design dùng các khoảng cách 8, 16 và 24 px làm nhịp phổ biến. https://ant.design/docs/spec/proximity
- [Chuẩn] Atlassian có thang khoảng cách gồm cả giá trị 2, 6, 12 và 20 px. Vì vậy, dùng thang token nhất quán của hệ; không ép mọi khoảng cách thành bội số của 8. https://atlassian.design/foundations/spacing
- [Đề xuất] Giữ khoảng cách nhỏ hơn giữa phần tử cùng nhóm và lớn hơn giữa các nhóm. Kiểm bằng màn thật thay vì thêm nhiều giá trị token gần nhau.
- [Đề xuất] Chọn mật độ theo tác vụ. Màn nghiệp vụ dày vẫn cần phân nhóm rõ, còn màn hướng dẫn hoặc công khai cần đủ khoảng thở.

## Chữ

- [Chuẩn] Ant Design dùng cỡ thân phổ biến 14 px với chiều cao dòng 22 px. https://ant.design/docs/spec/font
- [Đề xuất] Giữ khoảng 3–5 cỡ chữ trong một hệ. Cỡ đọc dài khoảng 15–25 px là điểm tham khảo, không phải giới hạn bắt buộc. https://practicaltypography.com/line-spacing.html
- [Giả định] Với nội dung tiếng Việt, bắt đầu với line-height khoảng 1,5 rồi kiểm dấu chồng, chữ đậm, nhiều dòng và cỡ chữ tăng. Chỉnh theo font và kích thước thật.
- [Đề xuất] Tạo phân cấp bằng cỡ, độ đậm, khoảng cách và màu vai trò. Dùng cách làm up-pop hoặc down-pop có chủ đích; không đổi cỡ hay độ đậm khi hover chỉ để tạo hiệu ứng. [Chuyên gia] https://www.learnui.design/blog/7-rules-for-creating-gorgeous-ui-part-2.html

## Màu, bóng và bo góc

- [Đề xuất] Dùng màu theo token vai trò và kiểm cả trạng thái. Đối chiếu `mau-sac.md`; không dùng màu làm tín hiệu duy nhất.
- [Chuyên gia] Bóng cần mô tả độ cao và nguồn sáng nhất quán. Dùng ít lớp bóng; tránh áp cùng bóng mạnh lên mọi thẻ. https://www.joshwcomeau.com/css/designing-shadows/
- [Chuẩn] Material 3 có thang bo góc từ 0 tới 48 px và dạng đầy đủ. Chọn một nhóm nhỏ theo vai trò component, không dùng mọi giá trị trong thang cùng lúc. https://m3.material.io/styles/shape/corner-radius-scale
- [Đề xuất] Với hai khung lồng nhau, bán kính trong bằng bán kính ngoài trừ khoảng đệm giữa hai biên. Kiểm góc khi khoảng đệm nhỏ để khung trong không vượt khung ngoài.

## Biểu tượng và dấu hiệu tương tác

- [Đề xuất] Biểu tượng đi cùng nhãn khi nghĩa không phổ biến hoặc hành động có rủi ro. Nút chỉ có biểu tượng cần tên truy cập rõ và vùng tương tác đủ nhận biết.
- [Chuyên gia] Nút cần trông như có thể bấm; phần không tương tác không nên dùng kiểu dáng nút. https://www.nngroup.com/articles/clickable-elements/
- [Đề xuất] Dùng một phong cách biểu tượng và một quy ước kích thước trong cùng vùng. Không tự vẽ biểu tượng khi thư viện hiện có đã có biểu tượng phù hợp.

## Rà hoàn thiện

- [Đề xuất] Kiểm thứ tự chú ý bằng squint test và ảnh thang xám theo `kiem-tra-hien-thi.md`.
- [Đề xuất] Kiểm focus, trạng thái rỗng, tải, lỗi, chữ dài, số lớn, nội dung tiếng Việt và cắt chữ theo `trang-thai-noi-dung.md`.
- [Đề xuất] So màn với hồ sơ và màn mẫu. Nếu giao diện có dấu hiệu phổ biến như gradient tím hoặc chữ Inter, hỏi chúng có lý do trong hệ hay không; đây là câu hỏi kiểm tra, không phải lệnh cấm phong cách.
- [Đề xuất] Ghi phát hiện theo `phe-binh.md`; không gọi ảnh tĩnh là kiểm thử với người dùng.
