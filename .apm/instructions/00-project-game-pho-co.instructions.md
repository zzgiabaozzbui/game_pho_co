---
description: Thong tin rieng du an game-pho-co - stack, duong dan, verify
---

# Dự án game-pho-co

## Tổng quan
- Tên: Kho báu Phố cổ — web app truy tìm kho báu văn hoá 36 phố phường Hà Nội (trạm, check-in, gợi ý, kho báu).
- Stack chính: Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4 + Prisma 7 (SQLite dev, MySQL production).
- Chi tiết sản phẩm, lệnh, quirks: `AGENTS.md` (phần ngoài khối apm) và `README.md` › "Bản đồ repo".

## Cấu trúc repo
- Project chính: `web/` — việc không nói rõ thư mục thì mặc định là đây.
- Project phụ: `side-projects/game-3d/` (Vite + Three.js, JS), `side-projects/web-3/` (Next.js + Framer), `side-projects/web-2/` (Next.js nháp).
- `references/`: chỉ tham khảo, không sửa.

## Bản đồ stack
| Thư mục | Stack | Dev agent | Skill chuẩn | Verify |
|---|---|---|---|---|
| `web` | Next.js 16 + Prisma 7 | `nextjs-dev` | `nextjs-standards` | `npm run lint ; npm run typecheck ; npm run test ; npm run build` (trong `web/`) |
| `side-projects/web-3` | Next.js 16 | `nextjs-dev` | `nextjs-standards` | `npm run lint ; npm run typecheck ; npm test ; npm run build` (trong `side-projects/web-3/`) |
| `side-projects/web-2` | Next.js (nháp, 1 trang) | `nextjs-dev` | `nextjs-standards` | `npm run build` |
| `side-projects/game-3d` | Vite + Three.js (JS) | `node-dev` | `node-standards` | `npm test ; npm run build` (trong `side-projects/game-3d/`) |

## Verify (R-119)
- UI web: `npm run dev` trong thư mục tương ứng (web: port 3000, web-3: 3003, game-3d: `npm run dev -- --port 4173`) rồi kiểm trình duyệt.
- Check-in ảnh, WebXR, Quick Look, PWA cần thiết bị thật + HTTPS; thiếu thì báo phần chưa kiểm.

## CSDL (bổ sung R-009)
- Dev: SQLite `web/dev.db` qua Prisma; chưa cấu hình cửa MCP CSDL.

## Commit (R-015)
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`) — lịch sử repo đang dùng mô tả tiếng Anh, giữ như vậy.
