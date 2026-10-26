# Triển khai `web 3` (T13)

> Tài liệu thao tác cho nhóm. Chưa đăng nhập, push hoặc triển khai trong phiên chuẩn bị này. Bản build và thiết bị thật cần được kiểm lại sau T12.

## Vercel (phương án chính)

1. Đảm bảo nhánh cần trình bày đã được nhóm đẩy lên GitHub. Đăng nhập Vercel bằng tài khoản của nhóm, chọn **Add New → Project**.
2. Chọn **Import Git Repository**, kết nối GitHub nếu được hỏi, rồi chọn `https://github.com/zzgiabaozzbui/game_pho_co`.
3. Trong phần cấu hình dự án, đặt **Root Directory** là `web 3` (chọn thư mục trong giao diện, giữ nguyên dấu cách); **Framework Preset** là **Next.js**. Giữ các lệnh build/install mặc định của Next.js và không chọn `web/` hay root repo.
4. Chọn **Deploy**. Đợi Vercel báo build thành công, mở URL do Vercel cấp. Ghi URL vào bộ hồ sơ nộp và chuyển các lỗi build nếu có sang `docs/web3/qa/issues.md`.

**Lưu ý Root Directory:** tên thư mục `web 3` có dấu cách. Nếu Vercel báo lỗi khi chọn hoặc xử lý Root Directory, nhóm có thể đổi tên thư mục thành `web3` và cập nhật đường dẫn cấu hình liên quan, hoặc deploy bằng Vercel CLI từ bên trong thư mục `web 3`. Sau đó vẫn cần mở URL và kiểm lại bản đã triển khai.

`next.config.mjs` chỉ tạo output `standalone` khi `WEB3_DOCKER_STANDALONE=1` trong Docker build. Vercel dùng output Next.js mặc định. Không cần `vercel.json`; Root Directory được đặt trong dashboard.

## Docker local (phương án dự phòng)

Chạy từ **root repo** trong PowerShell:

```powershell
docker build -f "web 3/Dockerfile" -t web3-story "web 3"
docker run --rm -p 3003:3003 web3-story
```

Mở <http://localhost:3003>. Dockerfile dùng Node 24 Alpine, build trong container và chạy `server.js` từ output standalone trên cổng 3003. Dừng bằng `Ctrl+C`.

## Chạy local khi thuyết trình mất mạng

Chuẩn bị trước lúc thuyết trình trên máy đã có Node.js 24 và dependencies của `web 3`:

```powershell
cd "web 3"
npm run build
npm run start
```

Mở <http://localhost:3003>. Hãy chạy thử trước khi rời nơi có mạng; nếu bản build lần đầu cần tải gì, chuẩn bị sẵn từ trước. Ảnh/audio/video thật vẫn chưa có trong bản hiện tại, nên offline chỉ hiện các placeholder hoặc âm thanh mô phỏng. Video quay màn hình 2–4 phút và ảnh chụp dự phòng là đầu việc riêng của nhóm (H6).

## Checklist sau triển khai

- [ ] URL Vercel mở được trên cửa sổ ẩn danh; S1–S6 và các nút chính hoạt động khi không có trạng thái localStorage cũ.
- [ ] Mở URL trên **điện thoại thật** (ít nhất iOS Safari và Android Chrome theo kế hoạch), thử lọc bản đồ, lật thẻ, kéo so sánh, nhặt kỷ vật và xem S6.
- [ ] Kiểm tra không tràn ngang, vùng chạm, trạng thái ảnh/audio/video và nguồn sau khi nhóm bổ sung tư liệu.
- [ ] Ghi URL, ảnh chụp và kết quả thử vào hồ sơ nộp; cập nhật lỗi phát hiện vào `docs/web3/qa/issues.md`.
