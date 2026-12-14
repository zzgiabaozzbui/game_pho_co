#!/usr/bin/env node
// Bài kiểm cho test-lock.mjs.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/test-lock.selftest.mjs

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isBlocked, repoRoot, LOCK } from './test-lock.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-tl-test-'));
try {
  const repo = path.join(dir, 'repo');
  fs.mkdirSync(path.join(repo, '.git'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'tests'), { recursive: true });
  assert.equal(repoRoot(path.join(repo, 'tests')), path.resolve(repo));

  // Chưa có lock → không chặn gì, kể cả tạo `.test-lock`
  assert.equal(isBlocked(repo, 'tests/FooTests.cs'), false);
  assert.equal(isBlocked(repo, LOCK), false);

  fs.writeFileSync(path.join(repo, LOCK), '# bugfix X\ntests/FooTests.cs\n\n');
  assert.equal(isBlocked(repo, 'tests/FooTests.cs'), true);
  assert.equal(isBlocked(repo, path.join(repo, 'tests', 'FooTests.cs')), true, 'đường dẫn tuyệt đối');
  assert.equal(isBlocked(repo, 'tests/BarTests.cs'), false);
  assert.equal(isBlocked(repo, 'src/Foo.cs'), false);
  assert.equal(isBlocked(repo, LOCK), true, 'sửa lock đã tồn tại bị chặn');
  assert.equal(isBlocked(repo, undefined), false);

  // Chạy thật qua stdin
  const hook = path.join(path.dirname(fileURLToPath(import.meta.url)), 'test-lock.mjs');
  const run = (payload) => execFileSync('node', [hook], {
    input: JSON.stringify({ cwd: repo, ...payload }), env: { ...process.env, CLAUDE_PROJECT_DIR: '' },
  }).toString();
  assert.match(run({ tool_name: 'Edit', tool_input: { file_path: path.join(repo, 'tests/FooTests.cs') } }), /"deny"/);
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: path.join(repo, 'src/Foo.cs') } }), '');
  assert.equal(run({ tool_name: 'Read', tool_input: { file_path: path.join(repo, 'tests/FooTests.cs') } }), '');
  // Antigravity: chặn ba tool ghi, đọc thì im; cwd lấy từ workspacePaths
  const agy = (name, file) => run({ cwd: undefined, workspacePaths: [repo], toolCall: { name, args: { TargetFile: file } } });
  for (const t of ['write_to_file', 'replace_file_content', 'multi_replace_file_content']) {
    assert.equal(JSON.parse(agy(t, path.join(repo, 'tests/FooTests.cs'))).decision, 'deny', t);
  }
  assert.equal(agy('replace_file_content', path.join(repo, 'src/Foo.cs')), '', 'agy file không khoá → im');
  assert.equal(run({ workspacePaths: [repo], toolCall: { name: 'view_file', args: { AbsolutePath: path.join(repo, 'tests/FooTests.cs') } } }), '', 'agy đọc → im');
  assert.equal(run({ toolCall: { name: 'write_to_file', args: {} } }), '', 'agy thiếu TargetFile → im');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log('test-lock selftest OK');
