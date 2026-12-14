Review plan <thư mục artifact>. Plan chưa chạy.
Không có khoảng BASE..HEAD: đây là review hiện vật, bỏ bước kiểm diff / git trong file agent.

Đọc: intent.md · spec.md / không có · plan.md · progress.md · rollback.md / không có · decision.md và ADR nó trỏ / không có.
Đối chiếu với nguồn hiện tại của các file plan sẽ đụng.
Soát:
- plan phủ mọi dòng acceptance và mục spec; spec mâu thuẫn hoặc thiếu (mũi tên thiếu contract, luồng chính không có
  sequence);
- lệnh Xong khi chạy được không cần người và chứng minh đúng task;
- Interfaces khớp giữa các task; ADR `accepted` có dòng Global Constraints;
- `spec.md` có container mới / mũi tên mới trong bảng contract thì plan mở đầu bằng nhóm lát cắt dọc, mỗi luồng chính có
  task mang e2e;
- HIGH / CRITICAL có lý do, rủi ro, rollback; plan luật có câu chữ nguyên văn.
- cần thiết: mỗi task — ai cần, dựa giả định gì, bỏ thì hỏng gì; không trỏ về dòng acceptance / mục spec nào, hoặc
  bỏ mà không hỏng gì → finding "đề xuất cắt" kèm ba câu trả lời;
- ép bằng ca: mỗi luật nghiệp vụ / chuyển trạng thái chính đi qua một ca thường, một ca biên, một ca lẽ ra bị cấm;
  ca nào plan / spec không nói kết quả → finding.
- ràng buộc trường ghi trong mục schema / business rule của `spec.md` (độ dài, null / bắt buộc, enum, kiểm hợp lệ): task
  cài trường đó trỏ tới mục và tên trường của spec, không chép lại; task ghi ràng buộc trái spec, hoặc trường có ràng buộc
  mà không task nào trỏ tới → một finding HIGH (không tách thêm dòng `thiếu` ở bảng Truy vết).
Thêm bảng "Truy vết": mỗi mục spec (không có spec thì mỗi dòng acceptance của intent) một dòng
`mục · task · đủ | thiếu`; dòng `thiếu` là finding.
Findings theo mức (CRITICAL / HIGH / MEDIUM / LOW), kèm dòng plan / spec và cách sửa cụ thể.
Liệt kê giả định phải tự đặt khi đọc (chỗ hiện vật không nói).
Không gọi subagent.