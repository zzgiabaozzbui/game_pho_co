#!/usr/bin/env node
// Hook `Stop` — đã tắt (ADR docs/adr/2026-12-02-go-inbox-khoi-kit.md): không đọc transcript, không ghi file.
// Giữ file và entry trong athena.json: apm install không gỡ entry cũ, gỡ file thì consumer chạy hook hỏng.
// Gỡ hẳn ở bản sau, kèm hướng dẫn apm uninstall. Bản cũ: docs/artifact/2026-12-02-1130-bo-inbox/ban-luu/go-inbox.patch.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản hooks/ trong agents-private/{claude,agy,codex} GIỐNG HỆT TỪNG BYTE.

import fs from 'node:fs';

try { fs.readFileSync(0); } catch { /* host có thể không đưa stdin */ }
process.exit(0);
