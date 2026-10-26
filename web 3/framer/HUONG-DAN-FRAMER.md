# Đưa web 3 vào Framer

File cần dùng: `framer/ky-hoa-pho-nghe.html`. Đây là toàn bộ trang chính của web 3 gói trong một file, gồm ảnh, âm thanh, CSS và JavaScript. Giao diện và tương tác giữ nguyên, chỉ có font VT323 và video YouTube cần mạng.

## Tạo lại file sau khi sửa nội dung

```bash
cd "web 3"
npm run framer
```

Lệnh này chạy `next build` rồi `node framer/build.mjs`. Link của nút "Khám phá Tour Game Hà Nội" lấy từ biến `NEXT_PUBLIC_GAME_URL`. Nếu không đặt biến này, nút trỏ tới `http://localhost:3000`, và người xem bản Framer sẽ không mở được. Hãy đặt link web 1 thật trước khi tạo file:

```bash
NEXT_PUBLIC_GAME_URL=https://link-web-1 npm run framer
```

## Cách A: dán HTML vào Framer

1. Mở dự án Framer, chọn trang Home.
2. Chọn **Insert → Embed** rồi kéo vào canvas.
3. Ở bảng bên phải, chọn kiểu **HTML** và dán toàn bộ nội dung file `ky-hoa-pho-nghe.html`.
4. Đặt kích thước cho Embed: Width = **Fill** (100%), Height = **100vh** (Fixed, viewport). Bỏ khoảng padding của Stack hoặc Frame cha. Trang sẽ cuộn bên trong khung Embed.
5. Bấm **Publish** để lấy link `….framer.app`.

File nặng khoảng 5 MB, nên ô HTML của Framer có thể dán chậm hoặc không nhận. Khi đó dùng cách B.

## Cách B: đưa file lên mạng rồi nhúng bằng URL

1. Đưa file `ky-hoa-pho-nghe.html` lên một chỗ lưu trang tĩnh, ví dụ GitHub Pages, Netlify Drop hoặc Vercel, để có một URL.
2. Trong Framer chọn **Insert → Embed**, chọn kiểu **URL**, dán URL đó. Kích thước đặt như bước 4 của cách A.
3. Bấm **Publish**.

## Kiểm tra trước khi nộp

- Mở link `framer.app` trên máy tính và trên một điện thoại thật.
- Thử từng tương tác: lật thẻ phố nghề, kéo thanh xưa và nay, chạm điểm trên bản đồ, phát video đêm phố cổ, bật âm thanh, chơi minigame và bấm nút Tour Game.
