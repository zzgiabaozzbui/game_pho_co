---
name: nextjs-standards
description: Quy chuẩn Next.js App Router hoặc Pages Router và TypeScript. Dùng trước khi sửa route, component, dữ liệu, cache, auth, metadata, SEO hoặc lệnh build trong project Next.js.
---

# Quy chuẩn Next.js

Đọc quy ước của project và kiểm phiên bản Next.js trước khi chọn API hay lệnh. Project có thể dùng Pages Router; khi đó đối chiếu tài liệu đúng phiên bản và không ép chuyển sang App Router.

Việc đổi thứ người dùng nhìn thấy (từ L1: câu chữ trên UI, màu, vị trí component, trạng thái màn) → gọi thêm skill `thiet-ke-ui` (gói `athena-ui-design`) ngay sau skill này, trước dòng code đầu tiên.

| Việc | Đọc |
|---|---|
| Route, layout, Server/Client Component, lấy dữ liệu, mutation | references/app-router.md |
| Auth, dữ liệu riêng, cache, hiệu năng, accessibility | references/security-performance.md |
| Metadata, sitemap, robots, JSON-LD, trang cần index | references/seo.md |
| Dependency, lint, typecheck, test, build | references/tooling.md |
| Cần agent Antigravity cho project tiêu thụ | references/antigravity-agent.md |
| Test e2e, test phân quyền route và API | skill `kiem-thu` › `e2e.md`, `bao-mat.md` |
| Giao diện, màu, vị trí đặt component, landing / trang công khai, phê bình | skill `thiet-ke-ui` (gói `athena-ui-design`), reference `trang-cong-khai.md` |

Code hoặc cấu hình của project tiêu thụ có quy ước cụ thể thì làm theo quy ước đó. Không tự thêm thư viện hay đổi kiến trúc chỉ vì skill nêu một lựa chọn.


## Verify (R-119)

Trước khi báo xong, chạy theo thứ tự: `lint`, `typecheck`, `test`, `build`. Lệnh chính xác của project ở
`references/tooling.md`. Báo kèm lệnh và dòng kết quả cuối.
