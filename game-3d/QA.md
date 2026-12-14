# Báo cáo Kiểm thử & Nghiệm thu (QA Verification) — 2026-11-12

## 1. Kiểm thử Tự động (Unit & Integration Tests)

- **Lệnh chạy**: `npm test` (Node.js built-in test runner) — **22/22 PASS (0 fail)**.
  - `tests/challenge.test.js` (3 tests): Chế độ **Chuyến nhanh 6 phố (Sprint)** chỉ tính 6 dấu nghề được chỉ định, xử lý hết giờ và bảo vệ dữ liệu save khỏi giả mạo.
  - `tests/game.test.js` (7 tests): Mở trạm tự do thứ tự + cổng check-in; tính điểm trả lời sai (`−10đ`), gợi ý (`−20đ` lần đầu) và sàn `50đ/trạm`; chặn hành động không hợp lệ; mở rương cuối idempotent; phục hồi khi dữ liệu save bị hỏng; kiểm tra tính toàn vẹn của 36 trạm song ngữ, không chứa lỗi chính tả/dịch thuật và không rò rỉ QR token.
  - `tests/geo.test.js` (6 tests): Chuyển đổi tọa độ WGS84 ↔ mét cục bộ; định tuyến A* bám đúng đồ thị đi bộ OSM qua Spatial Hash Grid (`CELL = 60m`); loại trừ đường cấm đi bộ; snap điểm bất kỳ vào cạnh đường đi bộ gần nhất; kiểm tra mô hình độ cao địa hình **DEM (`elevationAt`)**; kiểm tra va chạm mặt nước **`isWaterBlocked`** (chặn lòng hồ Hoàn Kiếm, cho phép đi trên Đảo Tháp Rùa, Đảo Ngọc và Cầu Thê Húc).
  - `tests/map-source.test.js` (5 tests): Kiểm chứng SHA-256 của `osm-source.json`, kiểm chứng 36/36 trạm khớp đúng node đường phố OSM thực tế (bao gồm `hang-dau` → `Phố Hàng Đậu`, `way/37449529`), kiểm chứng đa giác Hồ Hoàn Kiếm + 2 đảo, sai số Haversine < 0.5% và tính liên thông 37 tuyến đi bộ thực tế (~250ms tổng cộng).
  - `tests/server.test.js` (1 test): Máy chủ production `scripts/serve.mjs` phục vụ `dist/`, `/healthz`, SPA fallback, bộ nhớ đệm nén gzip trong RAM, `304 Not Modified` (ETag), `404` cho asset không tồn tại, `405` cho phương thức lạ và chặn leo thang thư mục (`path traversal`).
- **Build Production**: `npm run build` (Vite 7.3.8) — **PASS**.
  - Tách riêng `assets/three-*.js` (`584.11 kB` / `148.76 kB` gzip), `assets/map-data-*.js` (`4,698.99 kB` / `763.92 kB` gzip, đã giảm `1.21 MB` nhờ lược bỏ tag OSM dư thừa), `assets/main-*.js` (`127.30 kB` / `46.77 kB` gzip).

## 2. Kiểm thử Độc lập Blind Playtest (2 Vòng trên Chromium Desktop & Mobile)

Chi tiết đầy đủ xem tại [BLIND-PLAYTEST-REPORT.md](BLIND-PLAYTEST-REPORT.md).

- **Vòng 1 (`Independent Blind Playtester (Round 1)`)**:
  - Phát hiện **2 lỗi Critical (`C-01`, `C-02`)**, **4 lỗi High (`H-01`..`H-04`)** và **4 điểm cải thiện Medium (`M-01`..`M-04`)**.
- **Tinh chỉnh & Khắc phục toàn diện**:
  - **C-01 (Bản đồ 2D bị bẹp 22px)**: Sửa selector CSS `svg:not(.geo-map)` và định kích thước chuẩn cho `.geo-map` (`150×150px` trên desktop minimap, `110×110px` trên mobile minimap, `824×502px` trong modal Bản đồ địa lý).
  - **C-02 (Lỗi dấu tiếng Việt & đè nhãn 3D)**: Chuẩn hóa `.normalize('NFC')`, đổi sang font `"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`, ẩn nhãn 3D ở màn hình chào và tự động ẩn nhãn địa danh trong bán kính `38m` quanh trạm.
  - **H-01 (Chồng chéo HUD trên Mobile `390×844`)**: Gom nhóm các thẻ HUD trái vào `.hud-left` flex column có khoảng cách `6px`, loại bỏ hoàn toàn tình trạng đè nút trên màn hình hẹp.
  - **H-02 (Click mặt đường 3D để đi bộ)**: Bổ sung raycast khi người chơi click/chạm ngắn (`<= 5px`) lên mặt đường 3D, tự động tìm đường đi bộ trên mạng OSM kèm vòng sóng chỉ điểm (`waypointRing`).
  - **H-03 (Ảnh chụp check-in sạch đẹp & nút Tải kỷ vật)**: Nâng cấp `world.capture()` kết xuất bưu thiếp `640×400` ẩn các nhãn phụ, đóng khung viền kem kèm tên phố, tọa độ WGS84, độ cao và con dấu; bổ sung nút **Tải kỷ vật** (`download-photo`).
  - **H-04 (Bản đồ 2D tương tác Pan/Zoom, lộ trình & tọa độ sống)**: Thêm nút `+`, `−`, `Mặc định`, kéo/cuộn zoom trên bản đồ 2D, vẽ lộ trình vàng (`.map-route`), tên địa danh lớn, thước tỷ lệ `200m`, la bàn và dòng tọa độ thời gian thực `.geo-telemetry` (`Vĩ độ · Kinh độ · +Cao độ · Tên phố OSM`).
  - **M-01..M-04**: Thêm nút **⚡ 6 phố** mở nhanh Sprint + danh sách 6 phố mục tiêu; bổ sung địa hình 3D **DEM (`elevationAt`)**; nâng cấp âm thanh Web Audio (`shutter`, `step`, `wrong`, `success` ngũ cung); dựng mô hình **Rương Kho báu 3D** tại Quảng trường Đông Kinh Nghĩa Thục; tắt `preserveDrawingBuffer` để loại bỏ cảnh báo `GPU stall due to ReadPixels`.
- **Vòng 2 (`Independent Blind Playtester (Round 2)`) — NGHIỆM THU ĐẠT 100%**:
  - Kiểm tra lại toàn bộ 8 hạng mục trên Desktop (`1440×900`) và Mobile (`390×844`): **0 lỗi Critical, 0 lỗi High, 0 lỗi Medium, 0 lỗi Console/PageError**.
  - Ảnh chụp minh chứng lưu tại `output/desktop.png`, `output/mobile.png`, `output/map-2d.png`, `output/souvenir-photo.png`, `output/ending-chest.png`.

## 3. Đánh giá Chất lượng 5 Trục (Self-Evaluation)

| Trục đánh giá | Điểm | Bằng chứng nghiệm thu |
| --- | --- | --- |
| **Accuracy (Độ chính xác)** | **5/5** | Dữ liệu OSM thực tế (3.883 đường, 13.984 công trình, 36/36 phố khớp node thật), tọa độ WGS84 + cao độ DEM hiển thị chính xác, luật điểm và gợi ý khớp tuyệt đối với spec. |
| **Completeness (Độ hoàn thiện)** | **5/5** | Hoàn thiện đầy đủ luồng chơi tự do 36 phố, chế độ Sprint 6 phố, chụp & tải bưu thiếp 3D, bản đồ 2D/3D tương tác, rương kho báu 3D cuối game, âm thanh tổng hợp và máy chủ production. |
| **Clarity (Độ rõ ràng)** | **5/5** | Giao diện song ngữ Việt/Anh rõ ràng, nhãn 3D sắc nét không lỗi dấu hay đè nhau, bố cục mobile gọn gàng, ghi công nguồn bản đồ OSM minh bạch. |
| **Actionability (Khả năng vận hành)** | **5/5** | Có đầy đủ lệnh `npm test`, `npm run build`, `npm start` (`scripts/serve.mjs`), `Dockerfile` và tài liệu hướng dẫn cài đặt/triển khai chi tiết. |
| **Conciseness (Tính cô đọng & tối ưu)** | **5/5** | Mã nguồn tách mô-đun rõ ràng (`geo-model`, `geo`, `world`, `map-ui`, `game`, `main`, `i18n`), bundle tách chunk sạch sẽ, không phụ thuộc dịch vụ trả phí ngoài. |
