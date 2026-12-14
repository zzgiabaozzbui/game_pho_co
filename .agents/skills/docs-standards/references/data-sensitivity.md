# Rà dữ liệu nhạy cảm trước khi ghi tài liệu / commit (BẮT BUỘC)

Coi mọi thứ commit là **không lấy lại được** (history giữ blob kể cả sau khi xoá file). Chốt chặn
always-on nằm ở rule bảo mật sàn (`40-security`) — nó là thứ bắt gọi skill này trước mỗi commit,
không phải glob.

## R-078 · Tuyệt đối không commit

| Loại | Ví dụ | Thay bằng |
|---|---|---|
| PII người dùng thật | họ tên, ngày sinh, số CMND/CCCD, SĐT, email, địa chỉ, ảnh chân dung | `<user-1>`, `<CCCD>` |
| Dữ liệu nghiệp vụ thật gắn với cá nhân | số hiệu văn bản, điểm số, xếp loại… của người có thật | dữ liệu mẫu tự bịa, ghi `[dữ liệu mẫu]` |
| Credential | mật khẩu, token, API key, **connection string** | `<PASSWORD>`, `<CONN_STR>` |
| Khoá / chứng thư | `.pfx`, `.p12`, `.key`, `.pem`, PIN USB token, khoá ký số | mô tả vai trò, không nhắc nội dung |
| Hạ tầng nội bộ | IP thật, hostname, domain nội bộ, cổng dịch vụ | `<DB_HOST>`, `<SERVER_A>` |
| Ảnh/file gốc | screenshot còn tên người + số hiệu, Word/PDF gốc | mô tả bằng chữ, hoặc ảnh đã che |

Placeholder phải **nhất quán trong cả repo**: cùng một máy luôn là `<SERVER_A>`. Bảng ánh xạ
placeholder ↔ giá trị thật để trong file đã gitignore, **không bao giờ** `git add -f`.

**Nói về credential thì MÔ TẢ, không TRÍCH DẪN.** Viết *"mật khẩu yếu, dùng chung cho nhiều tài
khoản"*, không viết giá trị. Áp cho **mọi** chỗ: tài liệu, comment code, commit message, ghi chú
tạm — **kể cả khi đang cảnh báo về chính credential đó**.

Project thường có thêm ngoại lệ đã duyệt riêng (ví dụ một thư mục log tín hiệu chat được commit có
chủ đích, với credential lọc tự động nhưng PII không lọc) — ngoại lệ đó khai ở file thông tin project (`00-project-<project>`),
**chỉ áp cho đúng phạm vi được duyệt**, mọi chỗ khác giữ nguyên luật cấm.

Chat / biên bản dán làm nguồn quyết định (`nguon/` của task) không phải ngoại lệ: che theo R-164 (`grilling` ›
`adr.md`) rồi mới commit.

## R-079 · Checklist — chạy Ở BƯỚC CUỐI, ngay trước `git commit`

Sau khi đã ghi xong **mọi** file của lần commit đó. Quét trước rồi còn ghi thêm nghĩa là nội dung
ghi sau không qua quét → **ghi thêm thì quét lại**.

1. **Đọc lại toàn bộ file mới/sửa** — đọc bằng mắt, không chỉ liếc diff.
2. **Quét chuỗi số**: dãy 9–12 số (số CMND/CCCD/SĐT), `\d+\.\d+\.\d+\.\d+` (IP), `@` (email).
3. **Quét từ khoá**: `password`, `pwd`, `token`, `secret`, `key`, `Bearer`, `Server=`, `User Id=`,
   `Data Source=`, `\` (UNC path), `http://` tới host nội bộ.
4. **Kiểm tra ảnh/file đính kèm**: có ảnh nào chưa che? Có file Office/PDF gốc lọt ra ngoài thư mục
   inbox tạm?
5. **Kiểm tra `git status`**: không có gì trong thư mục inbox tạm, không có file secrets local,
   không có settings local, không có `*.pfx`/`*.key`/`*.zip`.
6. **Nghi ngờ → dừng và hỏi.** Không tự quyết "chắc cái này công khai được".

## R-080 · Nếu lỡ commit dữ liệu nhạy cảm

1. **CHƯA push** → sửa file, `git commit --amend` (hoặc `git reset --soft HEAD~1`) rồi commit lại.
2. **ĐÃ push** → coi như đã lộ: báo ngay, **đổi credential/khoá liên quan trước**, xử lý history sau.
   Không tự chạy `git push --force` hay `filter-repo` khi chưa hỏi.

## R-081 · Được phép

Tên hệ thống, tên module/chức năng nghiệp vụ, mô tả quy trình, tên văn bản quy phạm pháp luật đã
công bố công khai, cấu trúc bảng/cột (không kèm dữ liệu thật).
