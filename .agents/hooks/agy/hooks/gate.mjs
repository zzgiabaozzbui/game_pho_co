#!/usr/bin/env node
// Hook đầu phiên — đã tắt (issue #9). Luật không còn chờ duyệt ở consumer; nhắc chưng cất đã bỏ cùng
// inbox (ADR 2026-12-02-go-inbox-khoi-kit). Giữ file và entry trong athena.json: apm install
// không gỡ entry cũ, gỡ file thì consumer chạy hook hỏng. Gỡ hẳn ở bản sau, kèm hướng dẫn apm uninstall.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản hooks/ trong agents-private/{claude,agy,codex} GIỐNG HỆT TỪNG BYTE.
import fs from 'node:fs';

// Antigravity gửi payload qua stdin mỗi lượt: đọc hết để host không gặp lỗi ghi pipe khi hook thoát sớm.
if (process.argv[2] === 'antigravity') try { fs.readFileSync(0); } catch { /* không có stdin */ }
process.exit(0);
