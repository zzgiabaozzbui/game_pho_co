#!/usr/bin/env node
// Hook `PreToolUse` — chặn Grep/Glob dò code khi repo đã có index CodeGraph (R-008).
//
// Vì sao cần: R-008 dặn bằng lời "hỏi về code → CodeGraph trước", nhưng model vẫn quen tay grep/glob
// (anthropics/claude-code #47565, #39979). Luật phải chặn cứng thì đặt ở tầng hook, không ở tầng chữ.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   Claude Code  →  PreToolUse matcher `Grep|Glob`
//   Antigravity  →  PreToolUse (mọi tool) — tên tool khác Grep/Glob → hook im
// Cố ý không bắt Bash `rg`: đó là lối fallback R-008 cho phép khi CodeGraph lỗi — chặn luôn là khoá chết.
// ponytail: "nhắm code" đoán bằng đuôi file + dạng tên symbol — grep tên class trong .md có thể bị chặn nhầm
// (lách: thêm glob/type không phải code, hoặc `rg` qua Bash). Siết heuristic khi có ca nhầm thật.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CODE_EXT = /\.(cs|cshtml|razor|ts|tsx|js|jsx|mjs|cjs|py|java|kt|go|rs|php|rb|vue|svelte|c|cc|cpp|h|hpp|swift|scala)\b/i;
const CODE_TYPES = new Set(['cs', 'csharp', 'ts', 'typescript', 'js', 'py', 'java', 'kotlin', 'go', 'rust', 'php', 'ruby', 'vue', 'c', 'cpp', 'swift', 'scala']);
const TEXT_EXT = /\.(md|mdx|txt|json|ya?ml|toml|ini|env|xml|sql|csv|html?|css|scss)\b/i;
// Một từ, có "bướu" camel/Pascal: CheckDataScopeAccess, getUser. Chữ thường trơn (vd "timeout") không tính.
const SYMBOL = /^[A-Za-z_]\w*$/;
const HUMP = /[a-z0-9][A-Z]/;

export const REASON =
  'R-008: repo có index CodeGraph — hỏi về code (hàm, class, luồng, file mã nguồn) → dùng ' +
  '`codegraph_search` / `codegraph_context` / `codegraph_explore` (deferred thì nạp qua ToolSearch trước). ' +
  'Chỉ tìm chữ tĩnh → thu hẹp glob/type vào md/json/yaml. CodeGraph lỗi → fallback `rg` qua Bash và báo USER.';

/** Lệnh Grep/Glob này có đang dò code không. */
export function targetsCode(tool, input = {}) {
  const glob = String(input.glob || '');
  const type = String(input.type || '').toLowerCase();
  const where = String(input.path || '');
  const pattern = String(input.pattern || '');

  if (tool === 'Glob') return CODE_EXT.test(pattern) || CODE_EXT.test(where);
  if (tool !== 'Grep') return false;

  // Đã tự thu hẹp vào file chữ → tìm chữ hợp lệ.
  if ((glob && TEXT_EXT.test(glob) && !CODE_EXT.test(glob)) || (where && TEXT_EXT.test(where))) return false;
  if (CODE_EXT.test(glob) || CODE_TYPES.has(type) || CODE_EXT.test(where)) return true;
  return SYMBOL.test(pattern) && HUMP.test(pattern);
}

/**
 * Gốc có `.codegraph/` gần nhất, đi ngược từ `start`; không có → null.
 * Dừng ở gốc git và bỏ qua `~`: `~/.codegraph` là thư mục dữ liệu global của CodeGraph, không phải index repo.
 */
export function codegraphRoot(start, home = os.homedir()) {
  let dir = path.resolve(start);
  for (;;) {
    if (dir !== path.resolve(home) && fs.existsSync(path.join(dir, '.codegraph'))) return dir;
    if (fs.existsSync(path.join(dir, '.git'))) return null;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }

  const tool = payload.tool_name || '';
  if (!targetsCode(tool, payload.tool_input || {})) return;

  const start = process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd();
  if (!codegraphRoot(start)) return;

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: REASON },
  }));
}

if (process.argv[1]?.endsWith('codegraph-guard.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
