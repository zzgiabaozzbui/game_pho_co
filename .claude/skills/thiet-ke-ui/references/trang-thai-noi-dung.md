# Trạng thái và nội dung giao diện

Áp dụng cho phần giao diện người dùng nhìn thấy ở mức L1 trở lên. Lấy hồ sơ thiết kế và màn mẫu làm mặc định. Nếu thiếu hồ sơ, làm theo cổng ở skill `thiet-ke-ui` §0.

## Năm trạng thái của màn

| Trạng thái | Nội dung cần thấy |
|---|---|
| Ban đầu | Màn nêu việc chính và điểm bắt đầu. Không giả dữ liệu đã tải xong. |
| Đang tải | Màn giữ cấu trúc ổn định và cho biết việc đang diễn ra. |
| Có dữ liệu | Màn cho phép hoàn thành việc chính. Số lớn và chữ dài vẫn đọc được. |
| Rỗng | Màn nói vì sao chưa có dữ liệu, rồi đưa hành động phù hợp nếu người dùng có quyền làm. |
| Lỗi | Màn nói việc nào thất bại và cách thử lại hoặc sửa dữ liệu. Nội dung đã nhập được giữ lại. |

## Ma trận trạng thái component

| Component | Ban đầu | Đang tải | Có dữ liệu | Rỗng | Lỗi |
|---|---|---|---|---|---|
| Danh sách, bảng | Có nhãn cột và bộ lọc cần thiết | Giữ khung, báo đang tải | Hiện bản ghi và thao tác đúng quyền | Giải thích bộ lọc hoặc cách tạo bản ghi | Báo lỗi tại vùng danh sách, có cách thử lại |
| Form | Có nhãn và gợi ý cần thiết | Chỉ khoá thao tác đang gửi, giữ giá trị | Báo kết quả tại chỗ | Không áp dụng; ô trống chưa phải lỗi | Chỉ ô sai và cách sửa; lỗi gửi đặt gần nút gửi |
| Biểu đồ, chỉ số | Có tên và đơn vị | Giữ kích thước vùng hiển thị | Có giá trị và ngữ cảnh | Nói chưa có dữ liệu cho kỳ hoặc bộ lọc | Báo lỗi ngay trong vùng biểu đồ hoặc chỉ số |
| Tìm kiếm | Có nhãn và gợi ý truy vấn | Cho biết đang tìm | Hiện số kết quả và truy vấn | Nói không có kết quả, gợi ý đổi điều kiện | Báo lỗi tìm kiếm và cách thử lại |

**[Chuyên gia]** Dưới khoảng 0,1 giây, phản hồi tức thì thường đủ. Từ khoảng 0,1 đến 1 giây, giữ ngữ cảnh và phản hồi thao tác; tránh spinner nhấp nháy. Từ khoảng 1 đến 10 giây, dùng trạng thái đang tải rõ ràng. Khi quá 10 giây, cho biết tiến độ nếu đo được và cho phép huỷ khi thao tác hỗ trợ. Đây là ngưỡng hướng dẫn, không phải cam kết hiệu năng.

## Lỗi và xác thực

**[Chuyên gia] / [Nghiên cứu]** Báo lỗi cạnh ô có lỗi. Nói dữ liệu nào sai và cách sửa. Không dùng toast làm nơi duy nhất báo lỗi form. Không báo lỗi khi người dùng vừa vào ô trống. Sau lần gửi đầu tiên, kiểm lại ô khi người dùng sửa; lỗi từ máy chủ vẫn phải hiện đúng chỗ. Thông báo từ lần gửi không được biến mất chỉ vì người dùng vừa gõ.

Giữ validator thực tế của địa chỉ, số điện thoại và định dạng theo hồ sơ dự án. Không ghi đè validator bằng quy tắc chung của reference này. Nếu quy tắc hiện có gây lỗi rõ ràng, nêu bằng chứng và đề xuất sửa riêng.

## Câu chữ và định dạng

**[Chuyên gia]** Trạng thái rỗng cần một câu giải thích và một bước tiếp theo có ích. Nút dùng nhãn bắt đầu bằng động từ và nêu đối tượng, như “Tạo báo cáo”. Một khái niệm chỉ có một tên trên cùng luồng.

**[Đề xuất]** Mặc định xưng “bạn”, viết sentence case, dùng dấu phẩy cho phần thập phân và dấu chấm cho nhóm hàng nghìn. Dùng `Intl` với `vi-VN` cho số, ngày và tiền; kiểm đơn vị tiền trong hồ sơ dự án. Chữ tiếng Việt dài và dấu chồng phải hiển thị đầy đủ. Với web, đặt ngôn ngữ trang là `vi`.

Nếu dùng gói `react-antd`, đối chiếu R-061 (gói `react-antd`, nếu cài) và `accessibility.md` của skill `frontend-standards`. Không chép lại các quy tắc đó.

## Mười cặp câu chữ

| Chưa rõ | Rõ hơn |
|---|---|
| Gửi | Gửi yêu cầu |
| Thêm | Thêm thành viên |
| Xóa | Xóa bản nháp |
| Lưu | Lưu thay đổi |
| OK | Xác nhận xoá |
| Không có dữ liệu | Chưa có báo cáo. Tạo báo cáo đầu tiên. |
| Có lỗi xảy ra | Không tải được báo cáo. Thử lại. |
| Dữ liệu không hợp lệ | Ngày kết thúc phải sau ngày bắt đầu. |
| Vui lòng nhập đúng | Nhập số điện thoại theo định dạng được hướng dẫn. |
| Thành công | Đã lưu thay đổi. |

Các cặp là ví dụ về độ rõ của câu chữ. Tên đối tượng và hành động thực tế phải lấy từ sản phẩm.
