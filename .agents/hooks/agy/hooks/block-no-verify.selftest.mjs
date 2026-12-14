#!/usr/bin/env node
// Bài kiểm cho block-no-verify.mjs.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản trong packages/agents-private/{claude,agy,codex}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/block-no-verify.selftest.mjs
//
// Rút từ github.com/affaan-m/ecc · scripts/hooks/block-no-verify.js (MIT, © 2026 Affaan Mustafa), bản 2.2.3.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockReason, shellCommand } from './block-no-verify.mjs';

const blocked = [
  'git commit --no-verify -m x', // cờ đầy đủ
  'git commit --no-v -m x', // tiền tố ngắn nhất được nhận
  'git commit -anm x', // n đứng trước m trong cụm cờ
  'git commit -n -m x', // -n của commit = --no-verify
  'git push --no-verify', // lệnh con khác cũng được bảo vệ
  'git merge --no-verify dev',
  'git -c core.hooksPath=/dev/null commit -m x', // đổi thư mục hook
  'git -c CORE.HOOKSPATH=x push', // khoá không phân biệt hoa thường
  'HUSKY=0 git commit -m x', // tắt husky bằng biến
  'cd a && git commit --no-verify -m x', // đoạn sau &&
  'GIT.EXE commit --no-verify -m x', // basename git.exe, hoa thường
  'git commit 2>&1 --no-verify -m x', // & trong chuyển hướng không tách đoạn
  'git commit \\\n --no-verify -m x', // nối dòng bằng backslash
  'git commit &> o --no-verify', // &> là chuyển hướng
  'git commit &>o -n',
  'git commit --no-verify |& cat', // |& là một dấu tách
];
for (const c of blocked) assert.ok(blockReason(c), `phải chặn: ${c}`);

const allowed = [
  'git commit -m "fix --no-verify doc"', // chữ trong nháy
  'git commit -mn', // n là giá trị của -m
  'git push -n', // push -n là dry-run
  'git log --no-verify', // lệnh con không được bảo vệ
  'echo git commit --no-verify', // không phải lệnh git
  'git commit -m x -- -n', // sau -- hết cờ
  'git status',
  'git status 2>&1 && echo ok', // chuyển hướng + && vẫn đúng
  'git status &> o && echo ok',
  'git commit -m x |& cat --no-verify', // cờ nằm ở đoạn cat, không phải git
];
for (const c of allowed) assert.equal(blockReason(c), null, `phải cho qua: ${c}`);

// Hai harness
assert.deepEqual(shellCommand({ tool_name: 'Bash', tool_input: { command: 'ls' } }), { agy: false, cmd: 'ls' });
assert.equal(shellCommand({ tool_name: 'Edit', tool_input: { command: 'ls' } }), null, 'không phải Bash');
assert.deepEqual(shellCommand({ toolCall: { name: 'run_command', args: { CommandLine: 'ls' } } }), { agy: true, cmd: 'ls' });
assert.deepEqual(shellCommand({ toolCall: { name: 'run_command', args: { CommandLine: '"ls"' } } }), { agy: true, cmd: 'ls' }, 'CommandLine là chuỗi JSON');
assert.equal(shellCommand({ toolCall: { name: 'view_file', args: {} } }), null);

// Chạy thật qua stdin
const hook = path.join(path.dirname(fileURLToPath(import.meta.url)), 'block-no-verify.mjs');
const run = (input) => execFileSync('node', [hook], { input }).toString();
const bash = (command) => run(JSON.stringify({ tool_name: 'Bash', tool_input: { command } }));
assert.equal(JSON.parse(bash('git commit --no-verify -m x')).hookSpecificOutput.permissionDecision, 'deny');
assert.equal(bash('git status'), '');
assert.equal(run(JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: 'a' } })), '', 'payload Edit → im');
assert.equal(JSON.parse(run(JSON.stringify({ toolCall: { name: 'run_command', args: { CommandLine: 'git commit --no-verify -m x' } } }))).decision, 'deny', 'agy chuỗi thường');
assert.equal(JSON.parse(run(JSON.stringify({ toolCall: { name: 'run_command', args: { CommandLine: '"git push --no-verify"' } } }))).decision, 'deny', 'agy chuỗi JSON');
assert.equal(run(''), '', 'stdin rỗng → im');

// Lệnh git phá cây: hỏi (Claude / Codex), deny (Antigravity)
const decision = (command) => { const o = bash(command); return o ? JSON.parse(o).hookSpecificOutput.permissionDecision : ''; };
const asks = [
  'git reset --hard HEAD~1', 'git -C sub clean -fd', 'git stash', 'git stash pop', 'git stash drop',
  'git checkout -- src/a.ts', 'git checkout .', 'git restore --staged a.ts', 'echo ok && git reset --soft HEAD~1',
];
for (const c of asks) assert.equal(decision(c), 'ask', `phải hỏi: ${c}`);
const quiet = ['git stash list', 'git stash show -p', 'git checkout main', 'git switch -c x', 'git status'];
for (const c of quiet) assert.equal(bash(c), '', `phải im: ${c}`);
assert.equal(decision('git commit --no-verify -m x'), 'deny', 'ca --no-verify vẫn deny');
const agy = JSON.parse(run(JSON.stringify({ toolCall: { name: 'run_command', args: { CommandLine: 'git reset --hard HEAD~1' } } })));
assert.equal(agy.decision, 'deny', 'agy phá cây → deny');
assert.match(agy.reason, /R-114/);

console.log('block-no-verify selftest OK');
