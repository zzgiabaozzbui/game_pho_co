# Game 3D độc lập

- Đây là mô phỏng chơi tại nhà; không gọi API, DB, check-in hoặc reward của `../web`.
- `src/stations.json` là snapshot công khai từ seed, không dữ liệu admin; nhập lại bằng `npm run import:stations` (cần TypeScript ở `../web/node_modules`). Không đưa QR token vào bundle.
- `src/world.js` tạo Three.js world, `src/main.js` nối HUD; `setActive(false)` dừng input khi dialog mở. `setPosition()` kiểm tra va chạm trước khi khôi phục vị trí.
- `npm test` dùng node:test; `npm run build` build Vite static ra `dist/`. `npm run dev -- --port 4173`. Không có DB/codegen/typecheck vì package dùng JS.
- Chuỗi giao diện ở `src/i18n.js`; nội dung trạm có Vi/En. Mọi trạm mở tự do; hints chỉ sau solve, tính phí một lần; rương cuối cần 36.
- Save `phoco3d-save-v1`, vị trí `phoco3d-position`, ngôn ngữ `phoco3d-lang` nằm trong localStorage. Không dùng save như nguồn thưởng ngoài đời.
