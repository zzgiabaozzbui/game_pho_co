# Phố ký ức — Web Game 3D Địa lý Thực tế Phố cổ Hà Nội

Khám phá **36 phố phường Hà Nội** trên nền dữ liệu bản đồ thực tế **OpenStreetMap (OSM)** kết hợp mô hình địa hình 3D (DEM), chụp ảnh bưu thiếp 3D tại từng con phố, giải câu đố lịch sử – văn hóa và thu thập đủ **36 dấu nghề** để mở **Rương Kho báu Văn hóa** tại Quảng trường Đông Kinh Nghĩa Thục.

Hỗ trợ chơi tự do thứ tự hoặc chế độ thử thách **Chuyến nhanh 6 phố (Sprint 5 phút)**, giao diện song ngữ Việt/Anh, điều khiển bàn phím/chuột/cảm ứng, lưu tiến trình và ảnh kỷ vật trực tiếp trên trình duyệt (không cần DB hay tài khoản).

## 1. Cài đặt & Chạy thử (Development)

Yêu cầu Node.js `20.19+` hoặc `22.12+` (khuyến nghị Node.js 24 LTS).

```powershell
cd side-projects/game-3d
npm ci
npm run dev -- --port 4173
```

Mở `http://127.0.0.1:4173`. Muốn thử trên điện thoại cùng mạng LAN:

```powershell
npm run dev -- --host 0.0.0.0 --port 4173
```

## 2. Kiểm thử, Build & Triển khai Thực tế (Production)

```powershell
cd side-projects/game-3d
npm test
npm run build
npm start
```

- `npm test`: chạy 22 unit & integration tests (`tests/challenge.test.js`, `tests/game.test.js`, `tests/geo.test.js`, `tests/map-source.test.js`, `tests/server.test.js`).
- `npm run build`: đóng gói production vào `dist/` (tách riêng chunk `three`, `map-data` và `index`).
- `npm start` (`node scripts/serve.mjs`): chạy máy chủ production độc lập phục vụ `dist/` tại `http://127.0.0.1:8080` (có `/healthz`, bộ nhớ đệm nén gzip trong RAM, ETag, CSP và bảo mật đường dẫn). Xem chi tiết triển khai Docker & static hosting tại [DEPLOYMENT.md](DEPLOYMENT.md).

## 3. Tính năng & Cách chơi

- **Di chuyển đa phương thức trên mạng đường thực tế**:
  - **Tự động dẫn đường**: Chọn một trạm bất kỳ trên bản đồ 2D/3D hoặc Sổ hành trình rồi bấm **Đi theo tuyến** (`Space` / nút vàng) để nhân vật đi bộ dọc theo mạng đường đi bộ OSM (thuật toán Dijkstra qua 3.666 tuyến đi bộ).
  - **Chạm/click trực tiếp lên mặt đường 3D**: Click chuột hoặc chạm vào bất kỳ con phố nào trong khung cảnh 3D để nhân vật tự tìm đường đi bộ tới điểm đó (hiện vòng sóng xanh lá).
  - **Tự điều khiển**: Phím `WASD` / mũi tên trên máy tính hoặc kéo cần điều khiển tròn (joystick) trên thiết bị cảm ứng; giữ `Shift` để chạy.
- **Bản đồ địa lý 2D & 3D đồng bộ thời gian thực**:
  - Hiển thị 3.883 tuyến đường OSM, 13.984 footprint công trình (gom chunk không gian `280m × 280m` hỗ trợ Frustum Culling), 16 mặt nước (Hồ Hoàn Kiếm + Đảo Ngọc + Tháp Rùa, Sông Hồng, có va chạm chặn đi xuyên mặt nước `isWaterBlocked`), 602 địa danh có thực và 36 trạm gắn đúng node đường phố OSM.
  - Mô hình 3D kiến trúc biểu tượng Hà Nội tại đúng tọa độ OSM: **Tháp Rùa**, **Đền Ngọc Sơn**, **Cầu Thê Húc**, **Cửa Ô Quan Chưởng**, cây xanh phố cổ (`InstancedMesh`) và đèn lồng lụa tại 36 trạm.
  - Mô hình độ cao địa hình 3D (`elevationAt` DEM): lòng hồ Hoàn Kiếm trũng thấp, khu phố cổ nhấp nhô tự nhiên và dốc thoải lên đê Sông Hồng phía đông.
  - Bản đồ 2D (minimap & modal Bản đồ địa lý) hỗ trợ **phóng to/thu nhỏ (`+`/`−`/cuộn chuột), kéo bản đồ (pan), nút Mặc định (`Reset`), click chọn trực tiếp từng trạm trên bản đồ**, thước tỷ lệ `200m`, la bàn `N ↑`, lộ trình vàng và hiển thị **tọa độ WGS84 (`Vĩ độ · Kinh độ`), cao độ (`+m`) và tên phố OSM hiện tại** (song ngữ Việt/Anh).
- **Chụp bưu thiếp 3D & Giải đố văn hóa**:
  - Khi đến trong bán kính **22m** quanh trạm, bấm **E / Chụp biển phố** rồi **Chụp & check-in** để kết xuất tấm bưu thiếp kỷ vật 3D có đóng dấu tọa độ WGS84, độ cao và tên phố (có thể bấm **Tải kỷ vật** để tải file `.png` về máy).
  - Mỗi trạm 100 điểm; trả lời sai `−10đ`, xem gợi ý sang trạm kế lần đầu `−20đ` (hiển thị cả **Mật thư dẫn lối** văn hóa và **Định hướng địa lý** OSM); điểm tối thiểu `50đ/trạm`.
- **Chế độ Chuyến nhanh 6 phố (Sprint 5 phút)**:
  - Bấm nút **⚡ 6 phố** ngay trên thẻ nhiệm vụ hoặc trong Sổ hành trình để nhận 6 phố mục tiêu gần nhất trong 5 phút, có danh sách chuyển nhanh giữa 6 phố ngay trên HUD.
- **Mốc thưởng, Rương Kho báu 3D & Chứng nhận Người Giữ Hồn Phố**:
  - Mở khóa huy hiệu ở các mốc 6/18/36 trạm, 5 câu đúng liên tiếp và 2.000 điểm.
  - Khi đủ 36/36 dấu nghề, theo cột sáng tới **Rương Kho báu 3D** (hòm gỗ nạm vàng mở nắp 3D) tại Quảng trường Đông Kinh Nghĩa Thục để hoàn thành hành trình và tải **Chứng nhận 36 phố (`pho-ky-uc-chung-nhan-36-pho.png`)**.

## 4. Nguồn dữ liệu & Tài liệu kỹ thuật

- **Bản đồ địa lý**: Dữ liệu từ **© OpenStreetMap contributors** theo giấy phép **ODbL 1.0**. Snapshot gốc lưu tại `public/data/osm-source.json`, tái tạo offline bằng `npm run map:build`. Xem chi tiết kiểm toán dữ liệu tại [MAP-SOURCES.md](MAP-SOURCES.md).
- **Nội dung văn hóa**: 36 trạm trích xuất từ `../web/prisma/seed.ts` bằng `npm run import:stations`. Xem thiết kế tại [DESIGN.md](DESIGN.md).
- **Kiểm thử & Nghiệm thu**: Xem [QA.md](QA.md) và báo cáo kiểm thử độc lập 2 vòng tại [BLIND-PLAYTEST-REPORT.md](BLIND-PLAYTEST-REPORT.md).

## 5. Cấu trúc mã nguồn

- `src/geo-model.js` & `src/geo.js`: Hệ quy chiếu WGS84 ↔ mét cục bộ, mô hình độ cao địa hình `elevationAt` (DEM), đồ thị đi bộ OSM, tìm đường ngắn nhất Dijkstra.
- `src/world.js`: Khung cảnh 3D Three.js (địa hình DEM, mặt nước, đường phố, công trình, nhân vật hoạt ảnh, rương kho báu 3D, raycast click mặt đường, chụp bưu thiếp 3D).
- `src/map-ui.js`: Bản đồ địa lý SVG 2D tương tác (pan/zoom, lộ trình đi bộ, địa danh, thước tỷ lệ, la bàn).
- `src/game.js`: Engine luật chơi thuần (điểm số, check-in, câu đố, gợi ý, mốc thưởng, chế độ Sprint 6 phố, lưu/khôi phục an toàn).
- `src/main.js`: Điều phối HUD, hội thoại, lưu ảnh IndexedDB, tải ảnh PNG và bộ tổng hợp âm thanh Web Audio API (tiếng màn trập, bước chân, chuông ngũ cung).
- `src/i18n.js` & `src/stations.json`: Giao diện và dữ liệu 36 phố song ngữ Việt/Anh.
- `scripts/fetch-map.mjs` & `scripts/serve.mjs`: Công cụ biên dịch dữ liệu OSM và máy chủ production.
- `tests/`: Bộ kiểm thử tự động (`game.test.js`, `geo.test.js`, `serve.test.js`).
