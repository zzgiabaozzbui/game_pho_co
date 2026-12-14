<!-- Rút từ github.com/obra/superpowers · skills/brainstorming/builder-check-prompt.md (MIT, © 2025 Jesse Vincent), bản 7.0.1. -->

# Kiểm người làm

Prompt template handed to `researcher` after `intent.md` (and `spec.md`, if there is one) has been self-reviewed (`brainstorming` §5).

```text
Bạn là người sẽ viết plan cho thứ hiện vật dưới đây mô tả. Không ai trả lời câu hỏi trong lượt này: chỗ mơ hồ → ghi giả định, không hỏi lại.

Đọc: <thư mục hiện vật>/intent.md · spec.md / không có · research.md / không có · decision.md / không có.

Chỉ báo các câu bạn còn cần trả lời trước khi viết plan tốt: chỗ bạn phải đoán và đoán sai thì hỏng.
Mỗi câu: câu hỏi, vì sao câu trả lời đổi plan. Xếp theo mức quan trọng.
Bỏ qua thứ hiện vật đã nói rõ là để người làm quyết, thứ bạn tự quyết hợp lý được, và góp ý câu chữ.
Không còn gì quan trọng → trả đúng một dòng "không còn gì quan trọng".
Định dạng trả lời này thay mục báo cáo kết quả trong file agent. Không sửa file. Không gọi subagent.
```
