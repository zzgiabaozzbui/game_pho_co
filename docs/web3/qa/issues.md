# Báo cáo QA & Visual Parity — `web 3` vs `web 2`

## 1. Kiểm chứng Visual Parity sau T2 (và T3–T6 của Codex)

Đã chạy song song `web 2` (`http://localhost:3000`) và `web 3` (`http://localhost:3003`) trên trình duyệt thực (Playwright Chromium) ở kích thước Desktop (`1440×900`) và Mobile (`390×844`).

Ảnh chụp đối chiếu:
- `docs/web3/qa/t2-parity-web2-desktop.png`
- `docs/web3/qa/t2-parity-web3-desktop.png`
- `docs/web3/qa/t2-parity-web2-mobile.png`
- `docs/web3/qa/t2-parity-web3-mobile.png`

### Khác biệt theo chủ đích (T3–T6 đã áp dụng trong `web 3`)
1. **Thứ tự các đoạn (T4):** `web 2` xếp `hero → deck → map → food → game → memories`. `web 3` đã đổi sang `hero → map (S2) → deck (S3) → s4 → s5 (food + game) → memories (S6)`.
2. **Thanh tiến độ câu chuyện (T4):** `web 3` có thêm thanh `Sáng · Trưa · Chiều · Đêm` dưới Header.
3. **Bản đồ S2 (T5):** `web 3` đã thêm bộ lọc 3 lớp (`Thăng Long cổ`, `Giao thoa Á–Âu`, `Hôm nay`), chú giải màu và 4 mốc dòng thời gian (`1010`, `1805`, `1886–1901`, `Hôm nay`).
4. **Ẩm thực S5 (T3):** `web 3` rút từ 8 món xuống 3 món (`pho_bo`, `cha_ca`, `ca_phe_trung`) và bỏ `priceTag`.
5. **Minigame S5 & Sổ tay S6 (T6):** `web 3` đổi 3 kỷ vật sang 3 lớp thời gian, thêm mục "Dòng thời gian kỷ vật (0/3)", câu kết và nút `Xem nguồn tư liệu` (`SourcesPanel`).

### Lỗi / Sai lệch phát hiện khi đối chiếu (sẽ xử lý trong T7–T10 hoặc ghi nhận cho T11/T12)

| Mức độ | Vị trí | Mô tả vấn đề | Chủ sở hữu / Hướng xử lý |
|---|---|---|---|
| **P1** | `Header.tsx` + `page.tsx` | Thanh tiến độ `Sáng · Trưa · Chiều · Đêm` cố định tại `top-[68px]` nằm rời ngoài `Header`, trên mobile (390px) khi tiêu đề Header xuống 2 dòng thì Header cao hơn `68px`, gây chồng lấp nhẹ với thanh tiến độ và che phần đầu Hero. | **Antigravity (T7):** Chuyển thanh tiến độ vào bên trong `Header.tsx` và xóa khối rời trong `page.tsx`. |
| **P1** | `HeroSection.tsx` | Bong bóng thoại của Phượt thủ & Mèo dùng `whitespace-nowrap`, khi đi sát mép trái/phải trên màn hình mobile (`390px`) chữ bị cắt khuất. Ngoài ra các tòa nhà Hero trên mobile bị tràn ngang (`min-w-[95px..135px]` cộng lại > 390px). | **Antigravity (T7):** Thiết kế lại Hero S1 có intro ban mai, cố định/giới hạn vùng thoại dễ đọc trên mobile, đảm bảo không tràn ngang ở 360px. |
| **P1** | `LayerDeckSection.tsx` | S3 hiện vẫn hiển thị cả 10 địa danh và chưa lọc riêng Lớp 1 (Thăng Long cổ: 3 địa danh) với thẻ lật 3D + ảnh placeholder; S4 đang là khối giữ chỗ tạm trong `page.tsx`. | **Antigravity (T8):** Hoàn thiện S3 (3 thẻ lật 3D lớp cổ + `IMG_S3_01..03`) và S4 (`ImageCompare` + 5 thẻ lớp Á–Âu). |
| **P1** | `NightSection.tsx` | Tab lọc danh mục ẩm thực vẫn còn nút `Ăn nhẹ` (trống 0 món vì đã rút còn 3 món thuộc `Món chính` và `Đồ uống`), chưa có khung chuyển cảnh hoàng hôn → đêm và chưa có `VideoBlock` (`VID_S5_01`). | **Antigravity (T9):** Dựng khung không khí đêm, đèn lồng sáng dần, `VideoBlock` cho `VID_S5_01`, hiển thị 3 món ăn gắn câu chuyện phố (bỏ tab `Ăn nhẹ` thừa). |
| **P2** | `MapSection.tsx` (mobile) | Ở chiều ngang 390px, các nhãn địa danh trên bản đồ (`01 CỘT CỜ HÀ NỘI Đang kiểm chứng`) khá dài nên bị cắt ở mép trái/phải khung bản đồ khi zoom = 1. | **Codex (T12 xem xét):** Có thể thu gọn cỡ chữ hoặc cho phép xuống dòng nhãn marker trên màn hình hẹp. |
