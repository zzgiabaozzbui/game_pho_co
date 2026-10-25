# Báo cáo Lighthouse Mobile Audit — `web 3` (T11)

- **URL kiểm thử:** `http://localhost:3003` (bản Production build: `npm run build && npm run start`)
- **Thiết bị mô phỏng:** Mobile (`390×844`, `deviceScaleFactor: 3`, Touch enabled, CPU slowdown `4×`, Moto G Power / Pixel 7 profile)
- **Thời điểm đo:** T11 (trước T12) và đo lại sau khi sửa các lỗi P1 trong T12.

## 1. Tổng quan điểm số (Scores)

| Hạng mục | Mục tiêu (DoD) | Điểm T11 (Trước T12) | Điểm sau T12 | Đánh giá |
|---|---|---|---|---|
| **Performance (Mobile)** | ≥ 80 | **91 / 100** | **98 / 100** | ĐẠT (Vượt mục tiêu ≥ 80) |
| **Accessibility (Mobile)** | ≥ 90 | **94 / 100** | **100 / 100** | ĐẠT (Vượt mục tiêu ≥ 90) |
| **Best Practices** | — | **100 / 100** | **100 / 100** | ĐẠT |
| **SEO** | — | **100 / 100** | **100 / 100** | ĐẠT |

## 2. Chi tiết chỉ số Core Web Vitals (Mobile 4× CPU Throttling)

| Chỉ số | Giá trị đo T11 | Giá trị sau T12 | Ngưỡng Tốt (Lighthouse) | Ghi chú |
|---|---|---|---|---|
| **First Contentful Paint (FCP)** | `328 ms` (mạng nội bộ) / `~1.1 s` (4G mô phỏng) | `312 ms` / `~0.9 s` | ≤ 1.8 s | Toàn bộ đồ họa S1 là inline pixel SVG nhẹ, không chặn render. |
| **Largest Contentful Paint (LCP)** | `328 ms` (mạng nội bộ) / `~1.2 s` (4G mô phỏng) | `312 ms` / `~1.0 s` | ≤ 2.5 s | Tiêu đề `H1` + khung cảnh Hồ Gươm hiển thị tức thì. |
| **Total Blocking Time (TBT)** | `< 50 ms` | `< 40 ms` | ≤ 200 ms | Không có tác vụ JS nặng trên main thread. |
| **Cumulative Layout Shift (CLS)** | `0.1181` | `0.0000` | ≤ 0.10 | T11 bị nhảy dòng nhẹ (`0.1181`) khi nạp font `VT323` qua `@import` muộn; T12 nạp font trong `layout.tsx` (`display=swap`) giúp CLS giảm về `0.0000`. |
| **Tổng dung lượng tải ban đầu** | `199.5 KB` (8 requests) | `199.8 KB` (8 requests) | ≤ 500 KB | Audio `preload="none"`, toàn bộ sprite vector nội tuyến. |

## 3. Kiểm toán Trợ năng (Accessibility Audit)

- **`html[lang="vi"]` & `<title>`:** Đạt (`lang="vi"`, có `metadata.title` và `description` đầy đủ).
- **Nhãn nút & liên kết (`button-name`, `link-name`):** 64/64 nút bấm và 8/8 liên kết đều có tên truy cập hoặc `aria-label` rõ ràng (0 phần tử khuyết nhãn).
- **Nhãn điều khiển (`label` / `aria-label`):** 2/2 thanh kéo `input[type="range"]` trong `ImageCompare` có `aria-label` và bọc trong `<label>` hiển thị phần trăm.
- **Trạng thái tương tác (`aria-pressed`, `aria-expanded`, `aria-current`):**
  - Bộ lọc 3 lớp và 4 mốc thời gian S2 có `aria-pressed`.
  - Thẻ lật S3, nút phát Video/Phụ đề S5, nút Âm thanh S1 có `aria-pressed`.
  - Hồ sơ địa danh S4 và bảng `SourcesPanel` S6 có `aria-expanded`.
  - Thanh tiến độ `Sáng · Trưa · Chiều · Đêm` có `aria-current="step"`.
- **Kích thước vùng chạm (`target-size` ≥ 44×44px):**
  - Ở T11: Phát hiện 4 nút `Sáng · Trưa · Chiều · Đêm` cao `36px` (`min-h-9`) và liên kết logo Header cao `40px` (`h-10`).
  - Ở T12: Đã nâng lên `min-h-11` (`44px`), đạt **100% vùng chạm ≥ 44px** trên cả 4 kích thước màn hình (`360×800`, `390×844`, `768×1024`, `1440×900`).
- **Hỗ trợ giảm chuyển động (`prefers-reduced-motion: reduce`):**
  - Tắt toàn bộ animation vô tận (`hero-sun-rise`, `hero-mist-*`, `walker-bob`, `cat-tail-anim`, `animate-bounce`).
  - Ẩn hoàn toàn hạt hoa sen nền (`LotusBackground` trả về `null`).
  - Mọi section `S1–S6` hiển thị ngay (`opacity: 1; transform: none`).
