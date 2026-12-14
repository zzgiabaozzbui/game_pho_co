#!/usr/bin/env node
// Bài kiểm cho config-protection.mjs.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/config-protection.selftest.mjs

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isProtected, REASON } from './config-protection.mjs';

const NAMES = [
  '.eslintrc', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc.json', '.eslintrc.yml', '.eslintrc.yaml',
  ...['js', 'mjs', 'cjs', 'ts', 'mts', 'cts'].map((e) => `eslint.config.${e}`),
  '.prettierrc', ...['js', 'cjs', 'json', 'yml', 'yaml'].map((e) => `.prettierrc.${e}`),
  ...['js', 'cjs', 'mjs'].map((e) => `prettier.config.${e}`),
  'biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc',
  '.stylelintrc', ...['json', 'yml', 'yaml', 'js', 'cjs', 'mjs'].map((e) => `.stylelintrc.${e}`),
  ...['js', 'cjs', 'mjs', 'ts', 'mts', 'cts'].map((e) => `stylelint.config.${e}`),
  ...['json', 'jsonc', 'yaml', 'yml', 'cjs', 'mjs'].map((e) => `.markdownlint.${e}`), '.markdownlintrc',
  ...['jsonc', 'yaml', 'cjs', 'mjs'].map((e) => `.markdownlint-cli2.${e}`),
  'ruff.toml', '.ruff.toml', '.shellcheckrc',
  '.eslintignore', '.prettierignore', '.stylelintignore', '.markdownlintignore',
];
for (const n of NAMES) assert.equal(isProtected(n), true, n);
assert.equal(isProtected('ESLINT.CONFIG.MJS'), true, 'hoa thường');
for (const n of ['.prettierrc.ts', '.prettierrc.mts', '.prettierrc.cts', '.prettierrc.json5', '.eslintrc.base.ts']) assert.equal(isProtected(n), true, n);
assert.equal(isProtected('eslint.config.base.mjs'), true, 'mẫu');
for (const n of ['tsconfig.json', 'tsconfig.app.json', 'vite.config.ts', 'package.json', '.editorconfig', 'vitest.config.ts', 'biome.ts']) {
  assert.equal(isProtected(n), false, n);
}
assert.match(REASON, /bảo vệ/);

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-cp-test-'));
try {
  const repo = path.join(dir, 'repo');
  fs.mkdirSync(path.join(repo, '.git'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'src'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'new'));
  for (const f of ['biome.json', '.eslintrc.json', 'ESLINT.CONFIG.MJS', 'commitlint.config.ts', '.commitlintrc.json', '.commitlintrc', '.commitlintrc.mts', '.prettierrc', 'tsconfig.json', 'vite.config.ts', 'src/biome.ts']) {
    fs.writeFileSync(path.join(repo, f), '{}');
  }
  const hook = path.join(path.dirname(fileURLToPath(import.meta.url)), 'config-protection.mjs');
  const run = (payload, input) => execFileSync('node', [hook], {
    input: input ?? JSON.stringify({ cwd: repo, ...payload }), env: { ...process.env, CLAUDE_PROJECT_DIR: '' },
  }).toString();
  const edit = (tool, f) => run({ tool_name: tool, tool_input: { file_path: path.join(repo, f) } });

  // Chặn: Edit biome.json đã có
  assert.match(edit('Edit', 'biome.json'), /"deny"/);
  // Chặn: Write .eslintrc.json đã có
  assert.match(edit('Write', '.eslintrc.json'), /"deny"/);
  // Chặn: tên viết hoa
  assert.match(edit('Write', 'ESLINT.CONFIG.MJS'), /"deny"/);
  // Chặn: commitlint.config.ts đã có
  assert.match(edit('Write', 'commitlint.config.ts'), /"deny"/);
  // Chặn: .commitlintrc.* đã có; REASON đúng chuỗi mới
  assert.match(edit('Write', '.commitlintrc.json'), /"deny"/);
  assert.match(edit('Write', '.commitlintrc'), /"deny"/);
  assert.doesNotMatch(edit('Write', '.commitlintrc.mts'), /"deny"/); // không nằm trong danh sách tên chính xác
  assert.equal(JSON.parse(edit('Edit', '.commitlintrc.json')).hookSpecificOutput.permissionDecisionReason,
    'File cấu hình lint / format đang được bảo vệ — sửa code cho qua kiểm, không nới cấu hình. Cần đổi thật → báo USER: USER tự sửa hoặc tắt hook, kể cả khi USER đã cho phép trong chat. Không sửa qua Bash (sed, echo >).');
  // Chặn: đường dẫn tương đối theo cwd
  assert.match(run({ tool_name: 'Edit', tool_input: { file_path: 'biome.json' } }), /"deny"/);
  // Chặn: agy write_to_file vào .prettierrc đã có
  const agy = JSON.parse(run({ workspacePaths: [repo], toolCall: { name: 'write_to_file', args: { TargetFile: path.join(repo, '.prettierrc') } } }, JSON.stringify({ workspacePaths: [repo], toolCall: { name: 'write_to_file', args: { TargetFile: path.join(repo, '.prettierrc') } } })));
  assert.equal(agy.decision, 'deny');

  // Cho qua: Write biome.json chưa có
  assert.equal(edit('Write', 'new/biome.json'), '');
  // Cho qua: tsconfig.json đã có
  assert.equal(edit('Edit', 'tsconfig.json'), '');
  // Cho qua: vite.config.ts đã có
  assert.equal(edit('Edit', 'vite.config.ts'), '');
  // Cho qua: src/biome.ts
  assert.equal(edit('Edit', 'src/biome.ts'), '');
  // Cho qua: Bash
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'echo > biome.json' } }), '');
  // Cho qua: stdin rỗng
  assert.equal(run({}, ''), '');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log('config-protection selftest OK');
