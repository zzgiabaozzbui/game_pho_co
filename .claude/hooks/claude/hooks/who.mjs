#!/usr/bin/env node
// Tên ngắn của người dùng hiện tại + danh sách team, đọc từ file cấu hình của project
// đang dùng gói này — KHÔNG hard-code tên người thật (thiết kế ở dự án gốc).
//
// ⚠️  BẢN SAO ĐỒNG BỘ — file này tồn tại 3 bản GIỐNG HỆT TỪNG BYTE:
//     packages/agents-private/{claude,agy,codex}/hooks/
//     APM không chia sẻ script giữa hai package (mỗi package deploy script của riêng nó) →
//     SỬA MỘT BẢN PHẢI SỬA HAI BẢN KIA. Kiểm cả hai cặp: `diff -rq packages/agents-private/claude/hooks packages/agents-private/agy/hooks` và `diff -rq packages/agents-private/claude/hooks packages/agents-private/codex/hooks`.
//
// Nguồn: gộp từ 3 bản trùng `whoAmI`/map tên (capture.mjs, skill-log.mjs, gate.mjs) ở dự án gốc —
// mỗi bản hard-code map email → tên ngắn của từng người trong team. Ở đây map đọc từ file
// `docs/agent/team.json` của project consumer (đường override: env ATHENA_TEAM_PATH).
//
// Định dạng team.json: {"<khoá — khớp theo substring vào phần trước @ của git user.email>": "<tên ngắn>"}
// Không có file / không khớp khoá nào → suy tên từ phần trước @ trong git email (quy tắc gốc cho
// người lạ: bỏ ký tự không phải a-z0-9, rỗng thì 'unknown').

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function teamPath(repo) {
  return process.env.ATHENA_TEAM_PATH
    ? path.join(repo, process.env.ATHENA_TEAM_PATH)
    : path.join(repo, 'docs', 'agent', 'team.json');
}

/** Map thô đọc từ team.json của repo, hoặc {} nếu không có / hỏng. */
export function teamMap(repo) {
  try { return JSON.parse(fs.readFileSync(teamPath(repo), 'utf8')); } catch { return {}; }
}

/** Danh sách tên ngắn khai báo trong team.json — thay cho danh sách người hard-code. */
export function teamNames(repo) {
  return Object.values(teamMap(repo));
}

/** Tên ngắn từ git user.email, ánh xạ qua team.json của repo. */
export function whoAmI(repo) {
  let email = '';
  try {
    email = execFileSync('git', ['-C', repo, 'config', 'user.email'], { encoding: 'utf8' }).trim().toLowerCase();
  } catch { /* không có git */ }
  const local = email.split('@')[0] || '';
  const team = teamMap(repo);
  for (const [khoa, ten] of Object.entries(team)) {
    if (khoa && local.includes(khoa.toLowerCase())) return ten;
  }
  return local.replace(/[^a-z0-9]/g, '') || 'unknown';
}
