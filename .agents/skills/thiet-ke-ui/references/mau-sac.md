# Màu sắc

## Áp dụng

Mọi việc L1 trở lên kiểm màu theo hồ sơ thiết kế và phần tử kế bên. Mục này không tự tạo bảng màu mới. **[Đề xuất]**

- Chỉ dùng token theo vai trò. Nếu thiếu token, đề xuất bổ sung qua luồng #37; không đặt mã màu tại chỗ. **[Đề xuất]**
- Trạng thái hover, active và focus lấy bậc kề của cùng thang màu. Kiểm tương phản ở từng trạng thái. **[Chuẩn]** [Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale/).
- Một vùng có một màu nhấn cho hành động chính. Màu không là tín hiệu duy nhất; thêm chữ, biểu tượng hoặc hình dạng. **[Chuẩn]** [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/color).
- Không dùng tâm lý màu để suy ra ý nghĩa hay hiệu quả. Bằng chứng về tác động tâm lý còn yếu. **[Nghiên cứu]** [Tổng quan nghiên cứu](https://pmc.ncbi.nlm.nih.gov/articles/PMC4383146/).
- Tránh lỗi thường gặp: mã màu rải trong component, cùng màu cho hai nghĩa, chữ nhạt trên nền sáng, nền cảnh báo thiếu chữ tối, đảo mã màu để làm dark mode. **[Đề xuất]**

Với AntD, xem R-062 (gói `react-antd`, nếu cài). Với khả năng tiếp cận, xem `accessibility.md` của skill `frontend-standards` (gói `react-antd`, nếu cài). Không thay quy định của gói đó.

## Dựng

Quy trình này dành cho luồng #37. Các bước là **[Đề xuất]**, tổng hợp từ [Ant Design](https://ant.design/docs/spec/colors), [Material 3](https://m3.material.io/styles/color/roles), [Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale/) và [Carbon](https://carbondesignsystem.com/elements/color/usage/).

1. Ghi màu thương hiệu nếu có, stack, dark mode, loại sản phẩm và nhu cầu biểu đồ.
2. Giữ sắc độ thương hiệu. Nếu chưa có, chọn theo loại sản phẩm và ngữ cảnh; không mặc định chọn tím hoặc indigo.
3. Dựng thang màu chính 10–12 bậc. AntD có thể dùng `generate()` với bậc 6 làm màu chính; stack khác có thể dùng OKLCH.
4. Dựng thang trung tính 8–10 bậc. Có thể pha nhẹ sắc độ thương hiệu; tránh đen thuần ở mọi bề mặt.
5. Tách success, warning, danger và info khỏi màu thương hiệu. Nền vàng hoặc cam cần chữ tối.
6. Đặt token theo vai trò: nền, chữ, viền, nhấn và màu ngữ nghĩa. Mỗi màu ngữ nghĩa có nền đặc, nền nhẹ, viền và chữ.
7. Dựng palette tối riêng. Không đảo mã màu từ palette sáng.
8. Kiểm tương phản từng cặp và trạng thái, mô phỏng mù màu, rồi xuất một nguồn token cho theme của stack.

| Bậc tham khảo | Vai trò | Mức bằng chứng |
|---|---|---|
| 1–2 | Nền | [Chuẩn] Radix Colors |
| 3–5 | Nền điều khiển, hover, active | [Chuẩn] Radix Colors |
| 6–8 | Viền nhẹ, viền điều khiển, viền mạnh hoặc focus | [Chuẩn] Radix Colors |
| 9–10 | Nền đặc và hover của nền đặc | [Chuẩn] Radix Colors |
| 11–12 | Chữ phụ và chữ chính | [Chuẩn] Radix Colors |

Khoảng cách năm bậc cho chữ nhỏ, bốn bậc cho biểu tượng hoặc chữ lớn chỉ là điểm khởi đầu **[Chuyên gia]** [Stripe](https://stripe.com/blog/accessible-color-systems). Phải đo cặp màu thật. Có thể bắt đầu theme bằng ba đầu vào: nền, màu nhấn và mức tương phản **[Chuyên gia]** [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui). OKLCH không thay phép đo tương phản **[Chuyên gia]** [Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl).

Chữ thường cần tỷ lệ ít nhất 4,5:1; chữ lớn và viền điều khiển cần ít nhất 3:1. Màu không được là dấu hiệu duy nhất. **[Chuẩn]** [WCAG 2.2](https://www.w3.org/TR/WCAG22/). Mức 7:1 cho chữ thân là mục tiêu tham khảo của một số hệ, không phải ngưỡng chung. **[Chuẩn]** [Ant Design](https://ant.design/docs/spec/font).

Loại sản phẩm quyết định chiến lược, không quyết định một sắc độ cố định. App nghiệp vụ ưu tiên phân biệt trạng thái và dữ liệu; trang công khai ưu tiên nhận diện và hành động chính; sản phẩm dữ liệu dày cần nhiều bậc trung tính; mobile cần kiểm cả nền sáng và tối. **[Đề xuất]**

Biểu đồ cần nhãn, chú giải và hình dạng phân biệt chuỗi. Không dùng màu thương hiệu cho cả chuỗi dữ liệu lẫn cảnh báo. **[Đề xuất]** Bảng giá chứng khoán tại Việt Nam thường dùng xanh lá cho tăng, đỏ cho giảm, vàng cho tham chiếu, tím cho trần và xanh lơ cho sàn; luôn kèm dấu tăng/giảm hoặc số có dấu. **[Chuyên gia]** [Finhay](https://www.finhay.com.vn/cac-mau-trong-bang-chung-khoan).

File token JSON là nguồn kiểm màu. Giữ tên vai trò ổn định giữa các theme; khai từng cặp chữ/nền hoặc điều khiển/nền để
`kiem-mau.mjs` kiểm. Màu nền trong suốt được trộn lên màu `nen` của theme (mặc định `#ffffff`); theme có màu nền trong
suốt mà nền gốc không trắng thì khai `nen`. Script thoát 1 khi có cặp trượt hoặc màu ngoài file token, thoát 2 khi đầu
vào sai. **[Đề xuất]**

```json
{
  "nen": { "dark": "#141414" },
  "themes": {
    "light": { "text": "#202020", "surface": "#ffffff" },
    "dark": { "text": "#f4f4f4", "surface": "#202020" }
  },
  "pairs": [["text", "surface", "text"]]
}
```
