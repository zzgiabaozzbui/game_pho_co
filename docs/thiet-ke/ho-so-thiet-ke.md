# Hồ sơ thiết kế — Kho báu Phố cổ (`web/`)

Hồ sơ v1 trích từ code đang chạy và `DESIGN.md`, ngày 2026-12-14. Hồ sơ dẫn tới token trong code, không chép giá trị màu.
Nhãn: **[quan sát]** = đọc được từ code / `DESIGN.md`; **[đề xuất]** = muốn đổi, chưa làm.

## Sản phẩm và người dùng

- Sản phẩm giải quyết việc gì: dẫn du khách khám phá 36 phố phường Hà Nội qua trạm, check-in, câu đố và rương (`GLOSSARY.md`). [quan sát]
- Người dùng chính làm việc gì: người chơi vừa đi bộ trong phố cổ vừa check-in, giải đố, mở rương; admin sửa nội dung và duyệt ảnh trên `/admin`. [quan sát]
- Thiết bị và môi trường sử dụng: điện thoại, một tay, ngoài trời, cài dạng PWA; admin dùng máy tính. [quan sát]

## Tính cách

- Ba tính từ mô tả giao diện: ấm như giấy cũ, mang tính phiêu lưu, mang tính nghi thức khi nhận thưởng. [quan sát — `DESIGN.md` › Overview, North Star "Bản đồ kho báu × Nhật ký du hành"]
- Ba tính từ giao diện không hướng tới: neon, kiểu kính mờ (glassmorphism), brochure du lịch. [quan sát — `DESIGN.md` › Don't]

## Nguyên tắc ra quyết định

1. Mỗi màn có tối đa một vùng màu son, dành cho hành động quan trọng nhất (The Son Speaks Once Rule). Áp khi hai nút cùng tranh vai chính.
2. Vàng đồng, ngọc bích, rượu vang là màu vai trò (thưởng, tiến trình, lỗi), không dùng để trang trí (The Seal Roles Rule). Áp khi chọn màu cho badge, trạng thái.
3. Tiêu đề kể chuyện di sản dùng font display serif, chữ thao tác dùng font sans (The Biên Niên Rule). Áp khi chọn font cho một dòng chữ mới.
4. Chuyển động dùng ease-out; chỉ nắp rương được nảy quá đà (The Chest Overshoot Rule). Áp khi thêm animation.
5. Không có chuỗi chữ nào nằm ngoài từ điển vi/en (`web/src/lib/dictionaries.ts`). Áp khi thêm chữ lên giao diện người chơi.

Nguồn: `DESIGN.md` › Named Rules, Do's and Don'ts. [quan sát]

## Token nguồn

- Đường dẫn token trong code: `web/src/app/globals.css` › `@theme` (màu) và `@theme inline` (font). [quan sát]
- Đường dẫn file token JSON cho `scripts/kiem-mau.mjs` của skill `thiet-ke-ui`: `docs/thiet-ke/token-mau.json`. Đổi `@theme` thì sửa file này trong cùng commit.
- Cách xuất token sang theme hoặc biến giao diện: Tailwind v4 sinh class `bg-son`, `text-ink`… và biến CSS `--color-*` từ `@theme`. [quan sát]
- Lệnh kiểm: `node .claude/skills/thiet-ke-ui/scripts/kiem-mau.mjs --token docs/thiet-ke/token-mau.json`.

## Component nguồn

- Thư viện hoặc thư mục component nền: không dùng thư viện component; Tailwind + `web/src/components/`. [quan sát]
- Component wrapper của dự án: `ChestReveal`, `ChestVisual` (rương 2D/3D/AR), `GameMap` (Leaflet), `RewardCard`, `StationFlow`; class dùng chung trong `globals.css` (nút, card, `lattice-divider`, `paper-noise`). [quan sát]
- Quy tắc đề xuất component mới: Qua #37 và USER duyệt.

## Màn mẫu

Chưa có trang mẫu riêng (để task sau). Ba màn đang chạy làm mẫu:

1. `/play` — bản đồ và danh sách trạm; trạng thái tiêu biểu: trạm chưa check-in / đã check-in / hoàn thành.
2. `/station/[slug]` — check-in và câu đố của một trạm; trạng thái tiêu biểu: chờ check-in, ảnh chờ duyệt, trả lời sai, xem gợi ý.
3. `/treasure` — tổng kết và mở rương chung cuộc; trạng thái tiêu biểu: chưa đủ trạm, rương chưa mở, đã mở.

## Mật độ

- Mức mặc định: thưa–vừa; một cột. [quan sát]
- Khi nào đổi mật độ: màn `/admin` (máy tính, bảng dữ liệu) được dày hơn. [quan sát]

## Chữ

- Font, cỡ chữ, cấp chữ và độ cao dòng lấy từ token: display Fraunces, thân Be Vietnam Pro (`--font-display`, `--font-sans`); cấp chữ theo `DESIGN.md` › Typography › Hierarchy. [quan sát]
- Quy tắc số, chữ dài và dấu tiếng Việt: Be Vietnam Pro đủ dấu tiếng Việt; thân bài tối đa ~65 ký tự mỗi dòng. Quy tắc số và cắt chữ dài: Chưa chốt.

## Màu theo vai trò

- Màu nền, chữ, viền, nhấn và trạng thái lấy từ token: nền `paper` / `cream`; chữ `ink` / `ink-strong` / `ink-soft`; viền `line`; hành động `son`; thưởng `gold`; tiến trình `jade`; gợi ý, địa điểm `clay`; lỗi `wine`; thanh đầu trang `timber`. [quan sát]
- Chế độ sáng và tối: chỉ có chế độ sáng. [quan sát]
- Các cặp màu cần kiểm bằng file token JSON: 15 cặp trong `docs/thiet-ke/token-mau.json`. Kết quả ngày 2026-12-14:
  - `ink-soft` / `paper` chữ 4.49:1 — trượt sát ngưỡng 4.5. [đề xuất: dùng `ink-soft` trên `cream`, hoặc làm đậm `ink-soft` qua #37]
  - `gold` / `cream` thành phần UI 2.62:1 — trượt, trượt cả mô phỏng mù màu. [đề xuất: thêm token `gold-deep` cho viền, chữ thưởng qua #37]
  - `line` / `cream` 1.27:1 — chỉ đạt nếu `line` là đường kẻ trang trí; không dùng `line` làm viền ô nhập.

## Bo góc

- Thang token bo góc và trường hợp dùng: nút `1rem`, card `0.75rem`, nhỏ `0.5rem`; nắp rương dày hơn thân. [quan sát — `DESIGN.md` › Shapes]

## Chuyển động

- Mục đích, thời lượng và mức giảm chuyển động: ease-out cho UI thường, overshoot riêng cho nắp rương; `globals.css` có khối `prefers-reduced-motion: reduce`. [quan sát] Thời lượng chuẩn: Chưa chốt.

## Form

- Vị trí và kiểu nhãn: Chưa chốt.
- Thời điểm validate và cách hiện lỗi: Chưa chốt.
- Cách đánh dấu trường bắt buộc: Chưa chốt.

## Xưng hô

- Giao diện người chơi xưng "bạn", song ngữ vi/en. [quan sát — `web/src/lib/dictionaries.ts`]

## Axiom layout

1. Một cột mobile-first, `max-w-md` căn giữa, `min-h-dvh`, tôn trọng safe-area trên và dưới. [quan sát ở `/`, `/huong-dan`, `/treasure`; `/play` và `/station` chưa theo — xem Lệch]
2. Nút hành động chính neo đáy, trong vùng ngón cái (`mt-auto`). [quan sát]
3. Thanh đầu trang nền `timber`, chữ `paper`. [quan sát]

## Ngoại lệ đã duyệt

- Màu thân và trim của rương theo cấp (`DESIGN.md` › Signature: Rương kho báu) là màu model 3D / SVG, không thuộc `@theme`. [quan sát; chưa có người duyệt ghi nhận]
- Các trang `landing*` là thử nghiệm giao diện riêng, không theo hồ sơ này. [quan sát]

## Lệch đã quan sát (sửa là task riêng, qua #37)

- `web/src/components/GameMap.tsx:20-22` chép tay hex của `jade` / `clay` / `son` thay vì đọc token.
- `web/src/components/GameMap.tsx:154,159` dùng `#2563eb` (chấm vị trí người chơi), không có trong bảng màu.
- `web/src/app/layout.tsx:38` `themeColor` chép tay hex của `timber`.
- `/play` và `/station/[slug]` không bọc khung `max-w-md` như `DESIGN.md` › Layout mô tả (chưa chụp màn để xác nhận hiển thị).

## Nhật ký thay đổi

| Ngày | Quyết định | Lý do | Màn ảnh hưởng | Người duyệt |
|---|---|---|---|---|
| 2026-12-14 | Hồ sơ v1 trích xuất từ code và `DESIGN.md` | Khai hồ sơ cho skill `thiet-ke-ui` | Không đổi màn nào | Chủ dự án |
