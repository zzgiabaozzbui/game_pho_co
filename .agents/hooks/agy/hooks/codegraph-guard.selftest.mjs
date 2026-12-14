#!/usr/bin/env node
// Bài kiểm cho codegraph-guard.mjs.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/codegraph-guard.selftest.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { targetsCode, codegraphRoot } from './codegraph-guard.mjs';

// Dò code → chặn
assert.equal(targetsCode('Glob', { pattern: '**/EmployeeService.cs' }), true);
assert.equal(targetsCode('Grep', { pattern: 'CheckDataScopeAccess' }), true);
assert.equal(targetsCode('Grep', { pattern: 'foo', type: 'cs' }), true);
assert.equal(targetsCode('Grep', { pattern: 'foo', glob: '**/*.tsx' }), true);

// Tìm chữ → cho qua
assert.equal(targetsCode('Grep', { pattern: 'CheckDataScopeAccess', glob: '**/*.md' }), false);
assert.equal(targetsCode('Grep', { pattern: 'ConnectionStrings', path: 'appsettings.json' }), false);
assert.equal(targetsCode('Grep', { pattern: 'timeout' }), false);
assert.equal(targetsCode('Grep', { pattern: 'không tìm thấy' }), false);
assert.equal(targetsCode('Glob', { pattern: '**/*.md' }), false);
assert.equal(targetsCode('Bash', { command: 'rg Foo' }), false);
assert.equal(targetsCode('Read', { file_path: 'a.cs' }), false);

// Tìm .codegraph/ đi ngược lên
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-cg-test-'));
try {
  const repo = path.join(dir, 'repo');
  const sub = path.join(repo, 'src', 'a');
  fs.mkdirSync(sub, { recursive: true });
  fs.mkdirSync(path.join(repo, '.git'));
  fs.mkdirSync(path.join(dir, '.codegraph')); // ngoài gốc git → không tính
  assert.equal(codegraphRoot(sub), null);
  fs.mkdirSync(path.join(repo, '.codegraph'));
  assert.equal(codegraphRoot(sub), path.resolve(repo));
  assert.equal(codegraphRoot(repo, repo), null, '`.codegraph` ở home không tính');
  console.log('Tất cả ĐỖ');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
