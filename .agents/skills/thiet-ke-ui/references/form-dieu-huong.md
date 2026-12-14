# Form và điều hướng

Hồ sơ thiết kế và màn mẫu quyết định cách áp dụng. Các mục dưới đây là mặc định **[Đề xuất]**; giữ quy ước đã có khi chúng đáp ứng việc của người dùng.

## Bố cục form

- Dùng một cột để người dùng điền theo một thứ tự rõ. Chỉ đặt các ô cùng thực thể trên một dòng khi quan hệ của chúng rõ và màn vẫn dễ quét. **[Nghiên cứu]** https://baymard.com/blog/avoid-multi-column-forms
- Form có hơn năm ô thì chia thành các section có tiêu đề. Đặt các ô liên quan trong cùng section. **[Đề xuất]** https://baymard.com/blog/avoid-multi-column-forms
- Form dài hoặc quan trọng dùng trang riêng. Dùng dialog hoặc ngăn bên cho form ngắn, khi người dùng cần giữ ngữ cảnh màn trước. **[Chuẩn]** https://shopify.dev/docs/apps/design/user-experience/forms
- Đặt nút gửi gần ô cuối và thẳng mép trái cột ô nhập. Không thêm nút đặt lại mặc định. Xem `bo-cuc-vi-tri.md` để đặt các hành động liên quan. **[Chuyên gia]** https://www.lukew.com/ff/entry.asp?571 · https://adamsilver.io/blog/the-problem-with-html-reset-buttons/

## Chọn cách nhập

- Dùng radio khi người dùng cần thấy và so sánh từ hai đến năm lựa chọn. Dùng danh sách thả xuống khi có hơn năm lựa chọn hoặc khi tiết kiệm không gian quan trọng hơn việc thấy toàn bộ lựa chọn. Đây là quy tắc chọn ban đầu, cần theo component và hồ sơ của hệ. **[Đề xuất]**
- Dùng wizard cho công việc ít làm, có trình tự hoặc cần quyết định theo từng bước. Không chia một form ngắn thành nhiều bước. **[Nghiên cứu]** https://www.nngroup.com/articles/wizards/
- Hiện dần lựa chọn phụ tối đa hai cấp. Giữ lựa chọn cần thiết để hoàn thành việc chính luôn dễ tìm. **[Nghiên cứu]** https://www.nngroup.com/articles/progressive-disclosure/

## Nhãn và lỗi

- Chọn một kiểu nhãn theo quy ước của hệ và giữ nhất quán. Với ứng dụng AntD, nhãn nằm bên trái và căn phải; nhãn dài chuyển lên trên. Với trang công khai, nhãn nằm trên ô. Nếu hồ sơ đã chốt kiểu khác, theo hồ sơ. **[Chuẩn]** [Ant Design](https://ant.design/docs/spec/alignment) · [GOV.UK](https://design-system.service.gov.uk/components/text-input/)
- Dùng dấu sao cho ô bắt buộc nếu hệ dùng quy ước AntD. Với trang công khai, có thể ghi rõ “Không bắt buộc” ở các ô tuỳ chọn. Không dựa vào màu sắc để phân biệt trạng thái bắt buộc. **[Đề xuất]** Đối chiếu hướng dẫn tiếp cận của hệ khi có.
- Không báo lỗi khi người dùng mới focus vào ô trống. App dùng thư viện component giữ cách kiểm của màn mẫu hoặc hồ sơ; chưa chốt thì theo mặc định của thư viện (vd AntD `validateTrigger`), theo thứ tự nguồn ở `thiet-ke-ui` §6. App không dùng thư viện: im tới lần gửi đầu, sau đó kiểm lại khi người dùng sửa. Lỗi từ máy chủ vẫn hiện gần ô liên quan. Nếu cần kiểm tra trùng trên máy chủ, kiểm khi người dùng rời ô. **[Chuyên gia]** https://adamsilver.io/blog/the-problem-with-live-validation-and-what-to-do-instead/
- Khi gửi, kiểm toàn bộ form và hiện lỗi cạnh ô sai. Với form công khai, thêm tóm tắt lỗi ở đầu nội dung chính và đưa focus tới đó. Không dùng thông báo tạm làm nơi duy nhất báo lỗi. **[Chuẩn]** [GOV.UK](https://design-system.service.gov.uk/components/error-summary/) · [Baymard](https://baymard.com/blog/inline-form-validation)
- Không vô hiệu hoá nút gửi chỉ vì dữ liệu chưa hợp lệ. Cho phép người dùng gửi để xem lỗi cần sửa. Trong lúc gửi, chỉ khoá thao tác gửi trùng khi cần; giữ lại dữ liệu đã nhập nếu có lỗi. **[Chuyên gia]** https://adamsilver.io/blog/the-problem-with-disabled-buttons-and-what-to-do-instead/

## Điều hướng

- Dùng thanh bên cho nhiều nghiệp vụ cần truy cập thường xuyên. Dùng thanh trên cho hai đến bảy mục chính trên trang công khai. **[Chuẩn]** [Ant Design](https://ant.design/docs/spec/navigation) · **[Nghiên cứu]** https://www.nngroup.com/articles/hamburger-menus/
- Trên mobile, hiện tối đa bốn mục điều hướng chính cùng lúc. Khi có nhiều mục hơn, nhóm chúng theo cấu trúc dễ hiểu và giữ mục hiện tại nhận biết được. **[Đề xuất]**
- Dùng đường dẫn cấp khi người dùng cần hiểu vị trí trong cấu trúc hoặc quay về cấp trên. Không thêm đường dẫn cấp nếu màn chỉ có một cấp điều hướng. **[Đề xuất]** [Ant Design](https://ant.design/docs/spec/breadcrumb)
- Giữ lựa chọn và vị trí hiện tại khi người dùng quay lại từ màn chi tiết hoặc bước tiếp theo, nếu việc đó không làm mất tính chính xác của dữ liệu. **[Đề xuất]**

Xem `bo-cuc-vi-tri.md`, `man-nghiep-vu.md` và `trang-thai-noi-dung.md` để áp dụng vị trí component, màn nghiệp vụ và trạng thái form. Nếu có gói `react-antd` (nếu cài), đối chiếu `accessibility.md` của skill `frontend-standards`.
