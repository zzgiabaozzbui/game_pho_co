# Bối cảnh và brief

Bảng này gợi ý điểm bắt đầu cho luồng #37. Đây là **[Đề xuất]**, không là mặc định bắt buộc. USER và hồ sơ thiết kế quyết định giá trị cuối. Khi nguồn mâu thuẫn, dùng thứ tự ở skill `thiet-ke-ui` mục 6.

| Loại sản phẩm | Mật độ | Chữ | Bo góc | Chuyển động | Mức táo bạo | Giọng | Lý do |
|---|---|---|---|---|---|---|---|
| App nghiệp vụ | Vừa | Rõ thứ bậc, dễ quét | Vừa | Tiết chế | Thấp | Rõ việc | Người dùng lặp tác vụ và cần thấy trạng thái. |
| Vận hành dữ liệu dày | Dày có kiểm soát | Số và nhãn dễ so sánh | Nhỏ hoặc vừa | Rất ít | Thấp | Chính xác | Màn cần đặt nhiều dữ liệu cạnh nhau mà vẫn đọc được. |
| Dịch vụ công | Vừa | Dễ đọc, hướng dẫn rõ | Vừa | Ít | Thấp | Trang trọng, dễ hiểu | Người dùng có mức quen thuộc khác nhau và cần hoàn tất thủ tục. |
| Trang công khai | Thưa hoặc vừa | Tiêu đề rõ, thân bài dễ đọc | Theo thương hiệu | Có chủ đích | Vừa | Gần gũi | Người dùng cần hiểu nội dung trước khi hành động. |
| Mobile | Vừa | Ưu tiên chữ đọc được trên màn nhỏ | Vừa | Ngắn, có phản hồi | Vừa | Trực tiếp | Không gian hẹp và thao tác chạm cần phản hồi rõ. |
| Công cụ dev | Vừa hoặc dày | Dữ liệu, mã và trạng thái dễ quét | Nhỏ hoặc vừa | Rất ít | Thấp | Ngắn, chính xác | Người dùng cần tìm lỗi và so sánh kết quả nhanh. |

**[Chuyên gia]** Quy trình thiết kế đi từ mục tiêu và nhiệm vụ tới cấu trúc, bố cục rồi bề mặt. Bảng trên chỉ gợi ý bề mặt sau khi hiểu nhiệm vụ. **[Giả định]** Mức táo bạo phù hợp từng loại sản phẩm chưa được đo cho từng dự án; USER cần chốt.

## Cây 8 tầng

Đi từ trừu tượng tới cụ thể; bề mặt là tầng cuối. Mức dưới L2 chỉ làm phần ghi "thừa kế / giữ".

| Tầng | Câu hỏi | L1 | L2 | L3 |
|---|---|---|---|---|
| T1 Mục tiêu, người dùng | Giải gì, cho ai | thừa kế | một câu | đầy đủ, USER duyệt |
| T2 Nhiệm vụ, phạm vi | 3–5 việc thường nhất | thừa kế | một câu | đầy đủ, USER duyệt |
| T3 Cấu trúc | Đối tượng, quan hệ, flow | kiểm tên khớp | object, flow một dòng | object map + sitemap |
| T4 Bố cục | Lưới, vùng, mật độ | giữ template | chọn template, blur test | quyết lưới, breakpoint, mật độ |
| T5 Component, trạng thái | Ý định → component, vị trí | như field kế bên | bảng ý định + trạng thái | thư viện nền |
| T6 Nền hệ thống | Chữ, khoảng cách, màu, icon | token có sẵn | token; thiếu thì đề xuất | quy trình màu 8 bước |
| T7 Polish | Focus, số, cắt chữ, phản hồi | checklist rút gọn | checklist đầy đủ | thêm vi tương tác |
| T8 Rà toàn trang | Squint, grayscale, so màn mẫu | so field kế bên | blur / grayscale + màn mẫu | thêm five-second test với người |

## Brief sáu dòng cho L2 trở lên

Viết trước khi dựng màn.

1. Người dùng chính là ai và họ làm việc gì: Chưa chốt.
2. Màn phải trả lời câu hỏi nào: Chưa chốt.
3. Mật độ thưa, vừa hay dày: Chưa chốt.
4. Màn mẫu nào của dự án được dùng: Chưa chốt.
5. Quyết định chính là gì và vì sao: Chưa chốt.
6. Màn cần có những trạng thái nào: Chưa chốt.

## Câu hỏi chỉ USER trả lời

- KPI nào xác định thiết kế đạt mục tiêu?
- Giao diện xưng hô với người dùng như thế nào? Nếu chưa chốt, dùng "bạn".
- Mức táo bạo nào phù hợp với sản phẩm và thương hiệu?

Agent có thể đề xuất câu trả lời kèm lý do. Agent không tự biến đề xuất thành quyết định của dự án.
