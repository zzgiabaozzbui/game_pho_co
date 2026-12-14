Review hiện vật <thư mục artifact> trước khi viết plan. Chưa có plan, chưa có diff.
Không có khoảng BASE..HEAD: đây là review hiện vật, bỏ bước kiểm diff / git trong file agent.

Đọc: intent.md · spec.md / không có · decision.md và ADR nó trỏ / không có.
Soát:
- acceptance đo được: mỗi dòng kiểm được bằng lệnh hoặc điều kiện rõ;
- Scope và Không làm không đá nhau; mỗi mục spec trỏ về dòng acceptance, không trái intent;
- danh mục phủ của skill `brainstorming` §5 bước 5: danh mục áp mà chưa ghi, chưa là `[TODO]` kèm người trả lời, chưa
  nằm trong dòng `Không áp`;
- câu đọc được hai nghĩa; tính từ không đo được.
- cần thiết: mỗi mục Scope / acceptance / mục spec — ai cần, dựa giả định gì, bỏ thì hỏng gì; không ai cần, hoặc bỏ
  mà không hỏng gì → finding "đề xuất cắt" kèm ba câu trả lời;
- ép bằng ca: mỗi luật nghiệp vụ / chuyển trạng thái chính đi qua một ca thường, một ca biên, một ca lẽ ra bị cấm;
  ca nào intent / spec không nói kết quả → finding.
Findings theo mức (CRITICAL / HIGH / MEDIUM / LOW), kèm dòng intent / spec và cách sửa cụ thể.
Liệt kê giả định phải tự đặt khi đọc (chỗ hiện vật không nói).
Không gọi subagent.