# Kho báu Phố cổ

Trò chơi truy tìm kho báu văn hoá qua 36 phố phường Hà Nội (project `web/`). Thuật ngữ dưới đây dùng thống nhất trong code, docs và giao diện.

## Hành trình

**Trạm**:
Một phố phường trong trò chơi, có câu chuyện, câu đố và gợi ý sang trạm kế. Mọi trạm mở ngay từ đầu.
_Tránh_: điểm, chặng, level

**Tuyến**:
Thứ tự gợi ý đi qua các trạm theo số thứ tự trạm. Tuyến chỉ để tham khảo, không khoá trạm nào.
_Tránh_: lộ trình, route

**Check-in**:
Lần người chơi xác nhận đã có mặt tại trạm, bằng vị trí GPS, mã QR của trạm, hoặc ảnh chờ admin duyệt. Check-in được duyệt mới mở câu đố của trạm.
_Tránh_: điểm danh, xác thực vị trí

**Câu đố**:
Câu hỏi trắc nghiệm song ngữ về văn hoá, lịch sử của trạm, hiện ra sau khi check-in được duyệt.
_Tránh_: quiz, thử thách (khi nói về câu hỏi của trạm)

**Gợi ý**:
Lời chỉ hướng sang trạm kế theo tuyến. Lần xem đầu tiên ở một trạm trừ điểm, điểm trạm không xuống dưới mức sàn.
_Tránh_: hint, manh mối

**Kho báu**:
Đích cuối của hành trình: một địa điểm đối tác nơi người chơi nhận trải nghiệm văn hoá.
_Tránh_: dùng "kho báu" cho rương chung cuộc

## Phần thưởng

**Rương**:
Phần thưởng phát cho người chơi, có cấp và nội dung bên trong, mở bằng hiệu ứng 2D, 3D hoặc AR.
_Tránh_: hòm thưởng, hòm, chest

**Cấp rương**:
Độ hiếm của rương: thường, vàng, sử thi, đại (common, gold, epic, grand).

**Vật phẩm rương**:
Nội dung bên trong một rương: điểm, câu chuyện, ảnh hoặc video.
_Tránh_: loot (trong văn bản tiếng Việt)

**Rương chung cuộc**:
Rương cấp đại phát một lần khi người chơi giải xong mọi trạm đang hoạt động.
_Tránh_: kho báu, rương cuối

**Rương rơi**:
Rương phát ngẫu nhiên theo xác suất khi người chơi giải câu đố.
_Tránh_: drop

**Thành tích**:
Mốc người chơi đạt được (số trạm đã giải, chuỗi giải đúng ngay, tổng điểm), mỗi mốc phát một rương.

## Đối tác

**Đối tác**:
Cơ sở trải nghiệm văn hoá (workshop, bảo tàng) gắn với một hoặc nhiều trạm.
_Tránh_: partner, nhà cung cấp

**Nhiệm vụ workshop**:
Việc người chơi làm tại cơ sở đối tác, nộp ảnh để admin duyệt và nhận điểm.
_Tránh_: thử thách workshop, challenge

**Điểm đối tác**:
Nơi đặt QR và marker AR tại quầy đối tác; người chơi quét để nhận một rương cấp sử thi.
_Tránh_: quầy kho báu, partner spot

## Vai trò

**Người chơi**:
Du khách chơi ẩn danh trên điện thoại, định danh bằng một mã lưu trong trình duyệt.
_Tránh_: user, khách (khi nói về người chơi game)

**Admin**:
Người vận hành sửa nội dung trạm, duyệt ảnh check-in và ảnh nhiệm vụ workshop, in QR, quản lý rương và đối tác.
