# App Router

1. Đọc package.json và cấu trúc app hoặc pages để xác định router và phiên bản. Chỉ dùng hướng dẫn dưới đây cho App Router.
2. Giữ component ở server khi nó chỉ đọc dữ liệu và dựng giao diện. Chỉ thêm "use client" ở ranh giới nhỏ cần state, event handler hoặc API trình duyệt.
3. Truyền dữ liệu đã chọn lọc từ server sang client; không đưa secret, token, kết nối CSDL hoặc object chứa PII thừa vào props.
4. Route Handler và Server Action nhận đầu vào từ client như request không đáng tin: validate, xác thực và kiểm quyền tại server trước thao tác ghi.
5. Chọn cách lấy dữ liệu và cache sau khi xác định dữ liệu công khai hay theo người dùng. Đối chiếu tài liệu của đúng phiên bản trước khi dùng revalidation.
6. Có loading, error và not-found state khi luồng route cần; kiểm cả điều hướng trực tiếp và điều hướng trong app.

Nguồn: https://nextjs.org/docs/app
