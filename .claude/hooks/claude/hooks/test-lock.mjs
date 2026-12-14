#!/usr/bin/env node
// Hook `PreToolUse` — khoá file test trong lúc bugfix: agent phải sửa code cho test xanh, không sửa test.
//
// Vì sao cần: bugfix đúng = test đỏ trước → sửa code → xanh. Model hay "sửa test cho xanh" khi fix khó;
// dặn bằng lời (R-087, R-115) không đủ, luật phải chặn cứng thì đặt ở tầng hook.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   Claude Code  →  PreToolUse matcher `Edit|Write|MultiEdit|NotebookEdit`
//   Antigravity  →  PreToolUse (mọi tool) — `toolCall.name` ∈ AGY_WRITE_TOOLS, chặn bằng `{ decision: 'deny' }`
//
// Khoá: file `.test-lock` ở gốc repo, mỗi dòng một đường dẫn file test (tương đối gốc repo); `#` là comment.
// Sửa chính `.test-lock` khi nó đã tồn tại cũng bị chặn — gỡ khoá là việc của USER.
// ponytail: chỉ chặn tool ghi file; Bash `rm`/`sed` vẫn lách được. Chặn Bash khi có ca lách thật.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import path from 'node:path';

export const LOCK = '.test-lock';
const WRITE_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
// Đo từ transcript Antigravity thật (2026-10-05): ba tool ghi file, đường dẫn ở `args.TargetFile`.
const AGY_WRITE_TOOLS = new Set(['write_to_file', 'replace_file_content', 'multi_replace_file_content']);

export const REASON =
  'Test đang khoá cho bugfix (`.test-lock`) — sửa code cho test xanh, không sửa test. ' +
  'Test sai thật → báo USER, USER xoá dòng trong `.test-lock`.';

/** Gốc git gần nhất đi ngược từ `start`; không có → null. */
export function repoRoot(start) {
  let dir = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(dir, '.git'))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export const norm = (p) => path.resolve(p).replace(/\\/g, '/').toLowerCase();

/** Danh sách file đang khoá (đường dẫn tuyệt đối đã chuẩn hoá). */
export function lockedFiles(root) {
  let text;
  try { text = fs.readFileSync(path.join(root, LOCK), 'utf8'); } catch { return []; }
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    .map((l) => norm(path.resolve(root, l)));
}

/** Có chặn lần ghi `file` này không. */
export function isBlocked(root, file) {
  if (!file) return false;
  const target = norm(path.resolve(root, file));
  const lockPath = path.join(root, LOCK);
  if (target === norm(lockPath)) return fs.existsSync(lockPath);
  return lockedFiles(root).includes(target);
}

/** Lần ghi file trong payload của hai harness; không phải lần ghi → null. */
export function writeTarget(payload) {
  const call = payload.toolCall;
  if (call) {
    if (!AGY_WRITE_TOOLS.has(call.name || '')) return null;
    return { agy: true, file: call.args?.TargetFile, cwd: payload.workspacePaths?.[0] };
  }
  if (!WRITE_TOOLS.has(payload.tool_name || '')) return null;
  const input = payload.tool_input || {};
  return { agy: false, file: input.file_path || input.notebook_path, cwd: payload.cwd };
}

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }
  const w = writeTarget(payload);
  if (!w) return;

  const root = repoRoot(process.env.CLAUDE_PROJECT_DIR || w.cwd || process.cwd());
  if (!root || !isBlocked(root, w.file)) return;

  process.stdout.write(JSON.stringify(w.agy
    ? { decision: 'deny', reason: REASON }
    : { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: REASON } }));
}

if (process.argv[1]?.endsWith('test-lock.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
