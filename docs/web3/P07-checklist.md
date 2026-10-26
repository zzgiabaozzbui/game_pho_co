# T04 — P07 Checklist trước khi nộp (`web 3`)

> Checklist đối chiếu code và hồ sơ QA sau T12. ☑ chỉ xác nhận bằng source hoặc hồ sơ hiện có; ☐ nghĩa là chưa có đủ bằng chứng, chưa làm hoặc còn cần người phụ trách xác nhận. Không coi “đã có component” là “đã nghiệm thu trên thiết bị”.

| Trạng thái | Mục kiểm | Bằng chứng hiện có / việc còn thiếu |
|---|---|---|
| ☑ | Thông điệp và mạch S1–S6 được viết ra | `P02-P03.md` mô tả thứ tự đang ghép trong `src/app/page.tsx`; có mở, phát triển và kết sau T12. |
| ☑ | Có các thao tác chủ động làm đổi trạng thái | Source có lọc lớp S2, lật thẻ S3, kéo so sánh S4, nhặt kỷ vật S5, sổ tay S6; T11 đã đi thử luồng, ISS-01..09 ghi FIXED sau T12. |
| ☑ | Có đồ họa và chữ trong bản hiện tại | Sprite pixel, bản đồ, poster và nội dung chữ đã được dựng. |
| ☑ | Lượt đi thử QA trong khoảng 3–5 phút | `docs/web3/qa/issues.md` ghi khoảng 3 phút 45 giây ở T11. Chưa đo với người ngoài nhóm; H5/P06 vẫn mở. |
| ☐ | Ảnh thật trong S3, S4 và ảnh kết | Manifest `assets.ts` ghi `IMG_S3_01..03`, `IMG_S4_01_old/new`, `IMG_S4_02_old/new`, `IMG_S6_01` đều `missing`; ảnh S6 còn chưa được hiển thị. Cần ảnh và quyền sử dụng/nguồn. |
| ☐ | Audio hiện trường S1 | `AUD_S1_01` còn `missing`; nút hiện phát âm tổng hợp thay thế. Cần bản thu sáng Hồ Gươm của nhóm. |
| ☐ | Video hiện trường S5 có phụ đề | `VID_S5_01` còn `missing`; poster và phụ đề mô phỏng không phải video thật. Cần clip 30–45 giây, phụ đề thật, poster nếu dùng. |
| ☐ | Dữ kiện lịch sử và tư liệu có nguồn, giấy phép | `sources.ts` là mảng rỗng; 10 địa danh và bốn mốc thời gian đều `verified: false`, `sourceIds: []`. Nhóm cần P05, URL/tác giả/giấy phép ảnh xưa và kiểm từng dữ kiện; không đánh dấu đạt từ placeholder. |
| ☐ | Trang chạy trên desktop, iOS Safari và Android Chrome thật | T11 đã kiểm trình duyệt ở 360×800, 390×844, 768×1024 và 1440×900; chưa có biên bản hai điện thoại thật và kiểm lại bản cuối trên thiết bị. Cần kiểm không tràn ngang, touch, vùng chạm, reduced motion. |
| ☑ | Không còn lỗi P0/P1 đang mở, Lighthouse mobile đạt Performance ≥ 80 và Accessibility ≥ 90 | `docs/web3/qa/issues.md` ghi ISS-01..09 đều FIXED; `docs/web3/qa/lighthouse.md` ghi sau T12 Performance 98, Accessibility 100. Đây là QA mô phỏng, không thay kiểm thiết bị thật. |
| ☐ | Có URL công khai mở được ở cửa sổ ẩn danh | Chưa deploy. Nhóm tự triển khai theo `deploy.md`, rồi ghi URL và ảnh chụp vào `01_Web`. |
| ☐ | Dự phòng offline đã chạy thử | Có hướng dẫn `npm run build` → `npm run start` tại `deploy.md`; phiên này chưa được phép chạy build hoặc Docker. Cần chạy thử trên máy thuyết trình. |
| ☐ | Ít nhất hai người ngoài nhóm thử và có phiếu P06 | Chưa có phiếu/kết quả người thử. Ghi phản hồi, thời lượng, thiết bị và lỗi P0/P1/P2; sửa rồi thử lại. |
| ☐ | Video trải nghiệm cuối 2–4 phút | Chưa có `trai_nghiem_cuoi.mp4`; nhóm cần quay từ mở đến kết, thể hiện các điểm tương tác và lưu vào `05_Video`. |
| ☐ | Đủ bộ hồ sơ nộp | Cần `01_Web` (link + ảnh), `02_Cau_chuyen` (P02/P03 PDF), `03_Tu_lieu` (P05 + tư liệu), `04_Nhom_va_kiem_thu` (P01 + P06), `05_Video`. |
| ☐ | Giảng viên chấp nhận web tự code bằng Next.js | H4 chưa có câu trả lời; nhóm cần xác nhận và ghi quyết định. |

**Trước khi nộp:** hoàn thành các đầu việc H1–H6, kiểm lại từng ô với bằng chứng và ngày kiểm. Các ô ☑ hiện chỉ phản ánh phần code/tài liệu/QA đã đối chiếu, không thay cho nghiệm thu sản phẩm trên thiết bị thật.
