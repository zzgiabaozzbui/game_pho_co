#!/usr/bin/env node
// Hook `PreToolUse` — bảo vệ file cấu hình lint / format: agent phải sửa code cho qua kiểm, không nới cấu hình.
//
// Vì sao cần: khi lint đỏ, model hay sửa `biome.json` / `.eslintrc` cho xanh thay vì sửa code;
// dặn bằng lời không đủ, luật phải chặn cứng thì đặt ở tầng hook.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   Claude Code  →  PreToolUse matcher `Edit|Write|MultiEdit|NotebookEdit`
//   Antigravity  →  PreToolUse (mọi tool) — `toolCall.name` ∈ tool ghi file, chặn bằng `{ decision: 'deny' }`
//
// Chặn khi tên file (basename, không phân biệt hoa thường) thuộc danh sách VÀ file đã tồn tại; tạo mới thì cho qua.
// Không bảo vệ: tsconfig*, vite.config.*, package.json, .editorconfig, cấu hình test.
// Rút từ github.com/affaan-m/ecc · scripts/hooks/config-protection.js (MIT, © 2026 Affaan Mustafa), bản 2.2.3.
// ponytail: chỉ chặn tool ghi file; Bash sed/echo vẫn lách được. Chặn Bash khi có ca lách thật.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import path from 'node:path';
import { repoRoot, writeTarget } from './test-lock.mjs';

export const REASON =
  'File cấu hình lint / format đang được bảo vệ — sửa code cho qua kiểm, không nới cấu hình. ' +
  'Cần đổi thật → báo USER: USER tự sửa hoặc tắt hook, kể cả khi USER đã cho phép trong chat. Không sửa qua Bash (sed, echo >).';

const NAMES = new Set([
  '.eslintrc', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc.json', '.eslintrc.yml', '.eslintrc.yaml',
  'eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs', 'eslint.config.ts', 'eslint.config.mts', 'eslint.config.cts',
  '.prettierrc', '.prettierrc.js', '.prettierrc.cjs', '.prettierrc.json', '.prettierrc.yml', '.prettierrc.yaml',
  'prettier.config.js', 'prettier.config.cjs', 'prettier.config.mjs',
  '.commitlintrc', '.commitlintrc.json', '.commitlintrc.yml', '.commitlintrc.yaml', '.commitlintrc.js', '.commitlintrc.cjs', '.commitlintrc.mjs', '.commitlintrc.ts',
  'biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc',
  '.stylelintrc', '.stylelintrc.json', '.stylelintrc.yml', '.stylelintrc.yaml', '.stylelintrc.js', '.stylelintrc.cjs', '.stylelintrc.mjs',
  'stylelint.config.js', 'stylelint.config.cjs', 'stylelint.config.mjs', 'stylelint.config.ts', 'stylelint.config.mts', 'stylelint.config.cts',
  '.markdownlint.json', '.markdownlint.jsonc', '.markdownlint.yaml', '.markdownlint.yml', '.markdownlint.cjs', '.markdownlint.mjs',
  '.markdownlintrc',
  '.markdownlint-cli2.jsonc', '.markdownlint-cli2.yaml', '.markdownlint-cli2.cjs', '.markdownlint-cli2.mjs',
  'ruff.toml', '.ruff.toml', '.shellcheckrc',
  '.eslintignore', '.prettierignore', '.stylelintignore', '.markdownlintignore',
]);

const PATTERNS = [
  /^(eslint|prettier|stylelint|commitlint|oxlint)\.config(\.[A-Za-z0-9_-]+)*\.(js|mjs|cjs|ts|mts|cts)$/i,
  /^\.(eslintrc|prettierrc|stylelintrc|markdownlintrc)(\.[A-Za-z0-9_-]+)*\.(js|cjs|mjs|ts|mts|cts|json|jsonc|json5|yml|yaml|toml)$/i,
];

/** Tên file (basename) có thuộc danh sách bảo vệ không. */
export function isProtected(name) {
  return NAMES.has(name.toLowerCase()) || PATTERNS.some((re) => re.test(name));
}

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }
  const w = writeTarget(payload);
  if (!w || !w.file || !isProtected(path.basename(w.file))) return;

  const base = process.env.CLAUDE_PROJECT_DIR || w.cwd || process.cwd();
  if (!fs.existsSync(path.resolve(repoRoot(base) || base, w.file))) return;

  process.stdout.write(JSON.stringify(w.agy
    ? { decision: 'deny', reason: REASON }
    : { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: REASON } }));
}

if (process.argv[1]?.endsWith('config-protection.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
