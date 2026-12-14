# Bố cục và vị trí

Hồ sơ thiết kế và màn mẫu của dự án quyết định cách đặt thành phần. Bảng dưới là mặc định khi chưa có quy ước riêng. **[Đề xuất]**

## App nghiệp vụ

| Thành phần | Mặc định | Đổi khi | Nguồn |
|---|---|---|---|
| Hành động chính | Mỗi nhóm có tối đa một nút chính. | Hồ sơ chốt cách phân nhóm khác. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/buttons) |
| Nút gửi form trang | Đặt gần ô cuối, thẳng mép trái cột ô nhập. | Màn mẫu đã có cách đặt khác. | [Chuyên gia] [Luke Wroblewski](https://www.lukew.com/ff/entry.asp?571) |
| Nút đặt lại | Không đặt. | Người dùng có nhu cầu rõ và có cách tránh mất dữ liệu. | [Chuyên gia] [Adam Silver](https://adamsilver.io/blog/the-problem-with-html-reset-buttons/) |
| Nút xoá | Tách khỏi hành động chính và dùng kiểu nguy hiểm. | Có hoàn tác ngay tại chỗ thì ưu tiên hoàn tác. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/stay) |
| Dialog | Đặt xác nhận bên phải, huỷ bên trái; dùng nhãn động từ. | Hệ nền có quy ước khác thì giữ nhất quán. | [Chuẩn] [Material 3](https://m3.material.io/components/dialogs/guidelines) |
| Nút trong dialog | Dùng tối đa hai nút theo Material 3. | Quy ước Apple cho phép tối đa ba nút. | [Chuẩn] [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/alerts) |
| Tạo mới | Đặt ở góc trên phải của danh sách. | Màn mẫu của dự án đặt khác. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/data-list) |
| Tìm kiếm | Đặt bên trái dưới tiêu đề. | Màn mẫu của dự án đặt khác. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/data-list) |
| Bộ lọc | Đặt trên bảng; nhiều điều kiện dùng vùng riêng. | Lọc rất ít thì đặt cạnh tìm kiếm. | [Chuẩn] [Carbon](https://carbondesignsystem.com/components/data-table/usage/) |
| Thao tác hàng loạt | Khi chọn dòng, thay thanh công cụ ở đầu bảng. | Không có chọn nhiều dòng. | [Chuẩn] [Carbon](https://carbondesignsystem.com/components/data-table/usage/) |
| Thao tác dòng | Thao tác thường dùng luôn hiện; từ ba mục phụ trở lên dùng menu. | Chỉ thao tác phụ trên desktop mới hiện khi hover. | [Chuyên gia] [Smart Interface Design Patterns](https://smart-interface-design-patterns.com/articles/complex-tables/) |
| Phân trang | Đặt dưới bảng; ẩn nếu chỉ một trang. | Bảng dài có thể thêm điều khiển ở trên. | [Chuẩn] [Carbon](https://carbondesignsystem.com/components/data-table/usage/) |
| Chi tiết | Chọn mở tại chỗ, ngăn bên hoặc trang riêng theo độ dài. | Cần chia sẻ URL thì dùng trang riêng. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/detail-page) |
| Sửa nhiều trường | Dùng ngăn bên không chặn màn chính. | Bảng hẹp và ít trường có thể sửa tại dòng. | [Nghiên cứu] [NN/g](https://www.nngroup.com/articles/data-tables/) |
| Form | Dùng một cột; hơn năm ô thì chia section. | Các ô cùng thực thể có thể cùng dòng. | [Nghiên cứu] [Baymard](https://baymard.com/blog/avoid-multi-column-forms) cho một cột; [Đề xuất] cho ngưỡng năm ô |
| Form lớn | Dùng trang riêng. | Form ngắn có thể dùng dialog hoặc ngăn bên. | [Chuẩn] [Shopify](https://shopify.dev/docs/apps/design/user-experience/forms) |
| Nhãn ô nhập | App AntD dùng nhãn bên trái, căn phải; nhãn dài chuyển lên trên. | Hồ sơ đã chốt kiểu khác. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/alignment) |
| Lỗi ô nhập | App AntD đặt lỗi dưới ô. | Hệ công khai dùng quy ước riêng. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/data-entry) |
| Thông báo | Lỗi cần sửa ở gần tác vụ; banner đầu trang cho lỗi toàn trang. | Thành công ngắn có thể dùng thông báo tạm. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/feedback) |
| Điều hướng | Dùng thanh bên cho nhiều nghiệp vụ. | Ít mục có thể dùng điều hướng trên. | [Chuẩn] [Ant Design](https://ant.design/docs/spec/navigation) |

## Trang công khai

| Thành phần | Mặc định | Đổi khi | Nguồn |
|---|---|---|---|
| Việc chính | Đặt ở đầu trang, với tiêu đề và hành động rõ. | Nhiệm vụ cần giải thích trước khi hành động. | [Nghiên cứu] [NN/g](https://www.nngroup.com/articles/scrolling-and-attention/) |
| Điều hướng | Dùng thanh trên cho 2–7 mục. | Nhiều mục cần cấu trúc khác. | [Nghiên cứu] [NN/g](https://www.nngroup.com/articles/hamburger-menus/) |
| Nhãn ô nhập | Đặt trên ô và giữ một kiểu trong cả hệ. | Hồ sơ đã chốt khác. | [Chuẩn] [GOV.UK](https://design-system.service.gov.uk/components/text-input/) |
| Nút gửi | Đặt gần ô cuối, thẳng cột ô nhập. | Hệ đã có mẫu khác. | [Chuẩn] [NHS](https://service-manual.nhs.uk/design-system/components/buttons) |
| Lỗi form | Đặt lỗi gần ô và bản tóm tắt lỗi đầu nội dung chính. | Không có nhiều lỗi thì vẫn giữ lỗi cạnh ô. | [Chuẩn] [GOV.UK](https://design-system.service.gov.uk/components/error-summary/) |

## Mobile

| Thành phần | Mặc định | Đổi khi | Nguồn |
|---|---|---|---|
| Điều khiển chính | Đặt trong vùng giữa, đủ lớn để chạm. | Thiết bị và tác vụ đòi hỏi vùng khác. | [Đề xuất] [UXmatters](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) |
| Điều hướng | Hiện đầy đủ tối đa bốn mục chính. | Nhiều mục cần phân cấp rõ. | [Đề xuất] Từ nghiên cứu về điều hướng |
| Nhãn ô nhập | Đặt trên ô. | Hệ nền có quy ước khác đã kiểm trên thiết bị. | [Chuẩn] [Material 3](https://m3.material.io/components/text-fields/overview) |

Người dùng thường quét tiêu đề, vùng tìm và hàng đầu trước khi đọc chi tiết. Vì vậy, tiêu đề nêu việc, điều khiển tìm và lọc đứng trước dữ liệu, còn thao tác hàng loạt chỉ xuất hiện khi có chọn dòng. Đây là mẫu quét mắt để kiểm, không phải kết quả đo cho mọi sản phẩm. **[Đề xuất]** Dùng thử với người dùng để xác nhận.

## Checklist

Checklist sau là **[Đề xuất]**; nguồn nằm ở các liên kết trong bảng trên.

1. Mỗi nhóm có một hành động chính.
2. Nút gửi và nút dialog ở vị trí nhất quán.
3. Form không có nút đặt lại mặc định.
4. Nút nguy hiểm tách khỏi nút chính.
5. Form ưu tiên một cột.
6. Nhãn theo kiểu của hệ.
7. Độ rộng ô nhập theo dữ liệu.
8. Đơn vị đứng cạnh số.
9. Lỗi đứng gần ô; form công khai có tóm tắt lỗi.
10. Danh sách có tiêu đề, đường dẫn cấp và hành động tạo mới khi cần.
11. Tìm, lọc và phân trang ở vị trí dễ thấy.
12. Chọn nhiều dòng làm hiện thao tác hàng loạt.
13. Thao tác dòng thường dùng luôn hiện.
14. Xoá có hoàn tác hoặc xác nhận phù hợp.
15. Thông báo tạm không mang lỗi cần sửa.
16. Việc chính nằm ở đầu trang.
17. Điều khiển mobile đủ lớn để chạm.
18. Cùng loại màn dùng cùng vị trí.
