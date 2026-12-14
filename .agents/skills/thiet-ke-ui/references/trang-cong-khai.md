# Trang công khai trên Next.js

Áp dụng cho trang giới thiệu và biểu mẫu công khai. Người làm giữ hồ sơ thiết kế, brief và mức L2/L3 theo `thiet-ke-ui`.

## Nội dung và biểu mẫu

- [Đề xuất] Đặt lời hứa chính và một CTA chính trong vùng đầu trang. CTA nói rõ hành động và dẫn tới bước tương ứng. Nêu tín hiệu tin cậy có nguồn kiểm được; không tạo số liệu, đánh giá hoặc chứng thực giả.
- [Chuẩn] Đặt nhãn phía trên ô nhập. Biểu mẫu công khai ghi `(tuỳ chọn)` cho trường không bắt buộc. Lỗi xuất hiện phía trên ô và trong error summary ở đầu nội dung chính; khi gửi lỗi, đưa focus tới summary và báo lỗi trong tiêu đề trang.
- [Đề xuất] Viết nội dung cụ thể theo sản phẩm và người dùng. Tránh ép đồng ý, giấu chi phí, làm khó thao tác từ chối hoặc dùng đồng hồ đếm ngược không có căn cứ.

## Hướng thị giác và tốc độ

- [Đề xuất] Ở L3, trình hướng thẩm mỹ để người dùng chọn trước khi làm trang thật. Chọn tham chiếu có chủ đích, kể cả tham chiếu ngoài ngành. Không dùng danh sách dấu hiệu “look AI” như một tiêu chuẩn thẩm mỹ cố định; ghi ngày và ví dụ khi dùng danh sách đó.
- [Chuẩn] Kiểm Core Web Vitals trên trang thật và thiết bị đại diện. Ghi chỉ số, cách đo và môi trường; ưu tiên sửa nội dung đầu trang, ảnh và tương tác gây chậm. Không tuyên bố trang đạt chuẩn chỉ từ ảnh tĩnh.
- [Đề xuất] Đối chiếu CTA, tín hiệu tin cậy, lỗi biểu mẫu và bố cục ở cả hai bề rộng trong `references/kiem-tra-hien-thi.md`.
