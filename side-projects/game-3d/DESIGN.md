# Phố cổ 3D — Thiết kế & Kiến trúc Địa lý Thực tế

## 1. Mục tiêu

Xây dựng một web game hoàn chỉnh, sẵn sàng vận hành thực tế (production-ready) để người chơi khám phá lịch sử – văn hóa **36 phố phường Hà Nội** trên nền **bản đồ địa lý thực tế OpenStreetMap (OSM)** kết hợp không gian 3D có độ cao địa hình (DEM):

- Di chuyển trên mạng lưới đường phố Hà Nội thực tế (tự động dẫn đường Dijkstra, click/chạm trực tiếp lên mặt đường 3D, hoặc điều khiển bằng bàn phím/cảm ứng).
- Đồng bộ trực quan giữa thế giới 3D và bản đồ địa lý 2D tương tác (hỗ trợ pan, zoom, hiển thị lộ trình vàng, la bàn, thước tỷ lệ 200m, tọa độ WGS84, độ cao và tên phố hiện tại).
- Chụp bưu thiếp 3D tại trạm (bán kính 22m), lưu vào IndexedDB và tải về máy dưới dạng ảnh kỷ vật `.png`.
- Giải câu đố văn hóa, nhận gợi ý, chinh phục chế độ **Chuyến nhanh 6 phố (Sprint 5 phút)** và mở **Rương Kho báu Văn hóa 3D** tại Quảng trường Đông Kinh Nghĩa Thục.

## 2. Nguồn dữ liệu & Ánh xạ nghiệp vụ

| Thành phần | Nguồn dữ liệu & Cơ chế trong `game-3d/` |
| --- | --- |
| **Bản đồ địa lý thực tế** | Snapshot OpenStreetMap (`public/data/osm-source.json`, ODbL 1.0): **3.883** tuyến đường, **3.666** tuyến đi bộ, **13.984** công trình, **16** đa giác mặt nước (Hồ Hoàn Kiếm + 2 đảo, Sông Hồng), **602** địa danh và **36/36** trạm khớp đúng node đường phố OSM thực tế (`src/map-data.json`, `src/station-locations.json`). |
| **Địa hình 3D (DEM)** | Hàm `elevationAt(point)` trong `src/geo-model.js` mô phỏng địa hình tự nhiên khu vực Hoàn Kiếm – Phố cổ: lòng hồ Hoàn Kiếm trũng thấp (`-1.4m`), vùng lõi phố cổ nhấp nhô nhẹ và dốc thoải dần lên đê Sông Hồng phía đông (`+4.2m`). Toàn bộ mặt đất, đường phố, công trình, nhân vật và lộ trình đều bám sát bề mặt DEM. |
| **Nội dung 36 trạm** | Trích xuất AST từ `web/prisma/seed.ts` sang `src/stations.json` (song ngữ Việt/Anh, không chứa QR token). |
| **Luật tính điểm & Thứ tự** | Mọi trạm đều mở từ đầu; phải đến trong bán kính **22m** và chụp ảnh check-in mới mở được câu hỏi. Mỗi trạm `100đ`, trả lời sai `−10đ`, mở gợi ý lần đầu `−20đ`, sàn `50đ/trạm` (`src/game.js`). |
| **Mốc thưởng & Đích cuối** | Huy hiệu ở các mốc 6/18/36 trạm, chuỗi 5 câu đúng liên tiếp, 2.000 điểm. Khi hoàn thành 36 trạm, mở khóa **Rương Kho báu 3D** tại Quảng trường Đông Kinh Nghĩa Thục (trạm 36). |

## 3. Quyết định kỹ thuật

- **Kiến trúc độc lập**: Đặt tại `game-3d/`, dùng Vite + Three.js + SVG 2D tương tác, tách chunk `three` và `map-data` khi build, đi kèm máy chủ production `scripts/serve.mjs` và `Dockerfile` riêng, không ảnh hưởng tới `web/`.
- **Hiển thị tiếng Việt chuẩn xác trong 3D**: Toàn bộ nhãn 3D được chuẩn hóa Unicode `.normalize('NFC')`, vẽ bằng font hỗ trợ đầy đủ dấu tiếng Việt (`"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`), ẩn trên màn hình chào và có cơ chế lọc khoảng cách để nhãn địa danh không bao giờ đè lên nhãn trạm.
- **Lưu trữ bền vững**: Trạng thái hành trình lưu trong `localStorage` (có kiểm tra tính toàn vẹn dữ liệu khi nạp); ảnh bưu thiếp 3D lưu trong `IndexedDB` (`phoco-geo-photos-v1`) và hỗ trợ tải file PNG trực tiếp.
- **Âm thanh tổng hợp Web Audio API**: Không phụ thuộc file âm thanh ngoài; tổng hợp tiếng màn trập máy ảnh (`shutter`), tiếng bước chân/đặt lộ trình (`step`/`navigate`), tiếng báo sai (`wrong`) và hợp âm ngũ cung khi giải đúng/mở rương (`success`).

## 4. Tiêu chí nghiệm thu (Đã hoàn thành)

1. Bản đồ 3D và 2D hiển thị chính xác mạng đường, hồ nước, công trình, địa danh và 36 phố từ dữ liệu thực tế OpenStreetMap kèm ghi công rõ ràng.
2. Người chơi di chuyển mượt mà bằng tự động dẫn đường, click mặt đường 3D, bàn phím hoặc joystick cảm ứng; khoảng cách tính bằng mét thực tế.
3. Bản đồ 2D hỗ trợ phóng to, thu nhỏ, kéo, hiển thị lộ trình vàng và tọa độ WGS84 + cao độ thời gian thực.
4. Check-in trong bán kính 22m chụp bưu thiếp 3D sạch đẹp, cho phép tải ảnh về máy, mở câu đố, chấm điểm và mở gợi ý chính xác.
5. Chế độ khám phá tự do và Chuyến nhanh 6 phố hoạt động trọn vẹn từ đầu đến khi mở Rương Kho báu 3D cuối cùng.
6. Giao diện Desktop (`1440×900`) và Mobile (`390×844`) không chồng chéo, 0 lỗi console, vượt qua 2 vòng Blind Playtest độc lập và 21/21 bài kiểm thử tự động.
