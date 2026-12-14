# Kiểm tra hiển thị

Áp dụng khi màn đã có kết quả xem được. Người làm kiểm màu, vị trí đặt component và trạng thái theo phần bắt buộc của `thiet-ke-ui` trước khi kết luận. Chọn viewport, trạng thái và dữ liệu theo việc chính; ghi rõ môi trường để người khác hiểu bằng chứng.

## Ma trận kiểm

- [Đề xuất] Chọn tối thiểu một viewport hẹp và một viewport rộng. Có thể bắt đầu với 390 px và 1366 px, rồi bổ sung kích thước làm lộ điểm gãy của bố cục.
- [Đề xuất] Chụp trạng thái ban đầu, đang tải, có dữ liệu, rỗng và lỗi nếu màn hỗ trợ chúng. Thêm trạng thái focus, hover hoặc mở menu khi chúng ảnh hưởng tới việc chính.
- [Đề xuất] Dùng dữ liệu giả có nhãn dài, chữ tiếng Việt có dấu chồng, số lớn, danh sách rỗng và giá trị biên. Không đưa dữ liệu thật hoặc PII vào ảnh gửi đi.
- [Đề xuất] Chọn tối đa sáu ảnh trong một vòng. Ưu tiên ảnh cho thấy khác biệt về bố cục, trạng thái hoặc lỗi.
- [Chuyên gia] Xem ảnh ở kích thước thật để tìm chữ bị cắt, vùng tràn, thành phần chồng lấp và khoảng cách không nhất quán. Ghi viewport, trạng thái, dữ liệu và bước tái hiện cạnh mỗi phát hiện.
- [Đề xuất] Nếu có màn mẫu, đối chiếu cùng viewport và trạng thái. Không xem ảnh khác trạng thái như hồi quy.

## Phân cấp và cân bằng

- [Đề xuất] Làm squint test bằng cách nheo mắt hoặc thu nhỏ ảnh. Kiểm xem vùng chính, tiêu đề và hành động quan trọng còn nổi bật đúng thứ tự không.
- [Đề xuất] Xem ảnh thang xám để kiểm phân cấp không phụ thuộc riêng vào màu. Trạng thái vẫn cần chữ, biểu tượng hoặc hình dạng phân biệt.
- [Chuyên gia] Kiểm dấu hiệu tương phản thấp, mật độ không đều, quá nhiều điểm nhấn, bóng hoặc bo góc lặp lại vô cớ. So với hồ sơ thiết kế và màn mẫu trước khi đề xuất đổi phong cách.
- [Đề xuất] Ghi nhận vấn đề theo mẫu `phe-binh.md`. Ảnh tĩnh giúp tìm vấn đề thị giác; ảnh không chứng minh được thao tác hay khả năng sử dụng.

## Chịu dữ liệu và defensive CSS

- [Chuyên gia] Kiểm chữ dài, số lớn, nhãn dịch, nội dung rỗng và dấu tiếng Việt chồng. Thành phần co được phải cho phép co; đặt `min-width: 0` cho phần tử lưới hoặc flex cần co.
- [Chuyên gia] Với CSS Grid, dùng `minmax(0, 1fr)` khi nội dung tối thiểu làm cột tràn. Dùng `flex-wrap`, `gap`, `min-height` và ellipsis khi phù hợp; ellipsis phải có cách xem nội dung đầy đủ.
- [Đề xuất] Kiểm vùng cuộn ngang có chủ đích, bảng rộng, thanh công cụ, dialog và menu ở viewport hẹp. Không để nội dung quan trọng biến mất sau cắt chữ hoặc tràn ra ngoài khung.
- [Chuyên gia] Defensive CSS xử lý dữ liệu và bố cục không hoàn hảo; chọn quy tắc theo cấu trúc thật. https://ishadeed.com/article/defensive-css/

## Ngữ nghĩa HTML và tiếp cận cấu trúc

- [Chuẩn] Dùng phần tử HTML theo vai trò: nút cho hành động, liên kết cho điều hướng, nhãn gắn với ô nhập, tiêu đề theo thứ bậc và landmark cho vùng trang. Không giả lập phần tử tương tác chỉ bằng `div` hoặc `span`.
- [Chuẩn] Giữ thứ tự DOM phù hợp với thứ tự đọc và thao tác. Không dựa riêng vào vị trí thị giác, màu sắc hoặc biểu tượng để truyền trạng thái.
- [Đề xuất] Kiểm cây tiêu đề, tên truy cập của điều khiển, liên kết nhãn và trạng thái báo lỗi trong DOM. Kiểm được bằng máy không thay việc thử bàn phím và đọc nội dung theo ngữ cảnh.
- [Chuẩn] Với dự án dùng gói `react-antd`, theo `accessibility.md` của skill `frontend-standards` (gói `react-antd`, nếu cài). Không lặp checklist tiếp cận tại đây.

## Cổng kiểm bằng máy

- [Chuẩn] Kiểm cặp màu và trạng thái theo WCAG 2.2 AA. Khi có file token phù hợp, chạy `scripts/kiem-mau.mjs`. Kết quả màu không thay việc xem màn.
- [Nghiên cứu] Nếu dự án đã có axe, chạy trên trạng thái cần kiểm và xử lý vi phạm nghiêm trọng. Công cụ tự động chỉ phát hiện một phần vấn đề tiếp cận; người làm vẫn kiểm bàn phím, nhãn, thứ tự và ngữ cảnh. https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues/
- [Đề xuất] Kiểm tồn tại bằng máy trước khi nhờ model phê bình: tên component được dùng có export hoặc định nghĩa thật; biểu tượng có trong thư viện đã cài; token được import hoặc khai báo; đường import trỏ tới tệp tồn tại. Không để model đoán những sự kiện có thể xác nhận bằng công cụ.
- [Đề xuất] Nếu màn cần dữ liệu nhưng chưa có backend, chặn request và dùng dữ liệu giả cho ảnh. Người phê bình nhận ảnh và mô tả trạng thái; chỉ mở URL đã được người dùng xác nhận.

## Ảnh hồi quy

- [Chuẩn] So sánh ảnh chụp chỉ khi baseline và ảnh mới được tạo trong cùng môi trường, gồm hệ điều hành, trình duyệt, font, viewport, dữ liệu và trạng thái. Khác môi trường có thể tạo sai khác giả. https://playwright.dev/docs/test-snapshots
- [Đề xuất] Khi có khác biệt, kiểm ảnh phủ hoặc ảnh sai khác rồi phân loại thay đổi có chủ đích và sai lệch ngoài ý muốn. Không xem ngưỡng pixel đơn lẻ là bằng chứng đủ.
- [Đề xuất] Lưu cạnh ảnh lệnh hoặc bước tạo ảnh, viewport, trạng thái và phiên bản dữ liệu giả để tái tạo được kết quả.

## Giới hạn kết luận

- [Đề xuất] Mỗi phát hiện ghi vùng ảnh hoặc bước tái hiện, tác động tới việc chính và sửa nhỏ nhất có thể. `design-critic` hoặc `design-critic-web` (do `main` giao) lọc vấn đề thị giác; người dùng quyết định kết luận cuối theo `thiet-ke-ui` §5.
- [Nghiên cứu] Một ảnh không chứng minh hành vi bàn phím, mạng, dữ liệu thật hoặc khả năng sử dụng với người dùng. Ghi “chưa kiểm” khi thiếu bằng chứng; không đổi thành đạt.
