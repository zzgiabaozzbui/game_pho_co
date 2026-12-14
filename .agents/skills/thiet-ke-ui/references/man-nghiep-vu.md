# Màn nghiệp vụ

Màn nghiệp vụ phải giúp người dùng hoàn thành việc chính trước khi tối ưu mật độ. Hồ sơ thiết kế và màn mẫu của dự án quyết định cách áp dụng. **[Đề xuất]**

## Bảng dữ liệu

Bảng phục vụ bốn việc: tìm bản ghi, so sánh các bản ghi, xem hoặc sửa một dòng, và thực hiện thao tác. Cột đầu nên là tên có nghĩa, không phải ID; bảng rộng nên giữ tiêu đề cột và cột đầu trong tầm nhìn. **[Nghiên cứu]** [NN/g](https://www.nngroup.com/articles/data-tables/).

- Căn phải số, giữ cùng số chữ số thập phân và dùng `tabular-nums`. Ô rỗng hiển thị dấu gạch ngang; ngày giờ và trạng thái không xuống dòng. Chữ bị cắt cần cách xem đủ nội dung. **[Chuẩn]** [Ant Design](https://ant.design/docs/spec/alignment), [Ant Design Data Display](https://ant.design/docs/spec/data-display).
- Chọn mật độ dòng theo tác vụ và màn mẫu, không tự ép mật độ dày. Các mức 24, 32, 40, 48 và 64 px là thang tham khảo. **[Chuẩn]** [Carbon](https://carbondesignsystem.com/components/data-table/style/).
- Tìm, lọc, phân trang và thao tác hàng loạt theo `bo-cuc-vi-tri.md`. Số lớn cần đơn vị và định dạng nhất quán. **[Đề xuất]**

## Năm mẫu màn

| Mẫu | AntD hoặc ProComponents đã có | Tự quyết theo hồ sơ | Kiểm |
|---|---|---|---|
| Danh sách | ProTable có lọc từ cột, tải dữ liệu, phân trang, mật độ, chọn dòng, cài đặt cột và `columnEmptyText`. **[Chuẩn]** [ProTable](https://procomponents.antdigital.dev/components/table) | Chọn cột tên, bộ lọc chính, thao tác dòng và trạng thái rỗng. **[Đề xuất]** | Người dùng tìm được bản ghi, hiểu số lượng và thấy cách tạo mới. |
| Chi tiết | AntD có mẫu Basic, Document và Advanced. **[Chuẩn]** [Ant Design](https://ant.design/docs/spec/detail-page) | Chọn mở tại chỗ, ngăn bên hay trang riêng theo độ dài và nhu cầu chia sẻ. **[Đề xuất]** | Tên, trạng thái và hành động chính rõ; dữ liệu dài không bị mất. |
| Tạo hoặc sửa | ProForm có ModalForm, DrawerForm và StepsForm. **[Chuẩn]** [ProForm](https://procomponents.ant.design/en-US/components/modal-form) | Chọn trang hoặc ngăn bên theo độ dài; wizard chỉ cho việc ít làm và có thứ tự bước. **[Nghiên cứu]** [NN/g](https://www.nngroup.com/articles/wizards/) | Form hơn năm ô có section; form lớn không nằm trong modal; lỗi chỉ rõ cách sửa. |
| Dashboard | AntD có mẫu trang trực quan hoá. **[Chuẩn]** [Ant Design](https://ant.design/docs/spec/visualization-page) | Chọn 5–9 khối cần thiết, đi từ tóm tắt tới lọc rồi chi tiết. **[Đề xuất]** | Mỗi khối trả lời một câu hỏi; số có đơn vị và mốc thời gian; biểu đồ có nhãn. |
| Cài đặt | Không cần mẫu riêng nếu hệ đã có form và điều hướng. | Hiện dần lựa chọn, tối đa hai cấp để tránh che mục cần tìm. **[Đề xuất]** dựa trên [NN/g](https://www.nngroup.com/articles/progressive-disclosure/) | Người dùng tìm được mục, biết phạm vi tác động và lưu được thay đổi. |

## Quyết định và trạng thái

Dashboard không phải nơi chất mọi chỉ số. Mỗi khối cần tên, đơn vị, thời gian đo và đường tới dữ liệu chi tiết. Không dùng biểu đồ khi một con số hoặc bảng trả lời nhanh hơn. **[Đề xuất]**

Ưu tiên hoàn tác cho hành động có thể đảo. Chỉ yêu cầu xác nhận khi hậu quả nghiêm trọng hoặc không thể hoàn tác. Lời xác nhận nêu đối tượng và hậu quả. **[Nghiên cứu]** [NN/g](https://www.nngroup.com/articles/confirmation-dialog/).

Ẩn thao tác nếu người dùng không có quyền và không thể tự mở quyền. Vô hiệu hoá nếu điều kiện tạm thời có thể được giải quyết; nêu lý do và cách giải quyết. Tooltip trên nút vô hiệu gốc có thể không hiện, nên đặt lời giải thích ở vị trí truy cập được. **[Chuẩn]** [Cloudscape](https://cloudscape.design/patterns/general/disabled-and-read-only-states/).

Không vô hiệu hoá nút gửi form chỉ vì dữ liệu chưa hợp lệ. Người dùng bấm để thấy lỗi cần sửa. **[Chuyên gia]** [Adam Silver](https://adamsilver.io/blog/the-problem-with-disabled-buttons-and-what-to-do-instead/). Giữ kiểm tra im lặng tới lần gửi đầu; sau đó kiểm lại khi người dùng sửa. Đây là cách dung hoà **[Đề xuất]** từ [Adam Silver](https://adamsilver.io/blog/the-problem-with-live-validation-and-what-to-do-instead/). Nếu server phải kiểm tra trùng, có thể kiểm khi rời ô; không báo lỗi ngay khi ô mới được focus.
