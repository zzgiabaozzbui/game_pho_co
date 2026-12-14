#!/usr/bin/env node
// Bài kiểm cho capture.mjs (stub): hook im lặng, không ghi file, không đọc transcript.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản hooks/ trong agents-private/{claude,agy,codex} GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/capture.selftest.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const CAPTURE = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'capture.mjs');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-capture-'));
const REPO = path.join(TMP, 'repo');
const STATE = path.join(TMP, 'state');
const TRANSCRIPT = path.join(TMP, 't.jsonl');

fs.mkdirSync(REPO);
execFileSync('git', ['init', '-q'], { cwd: REPO });
fs.writeFileSync(TRANSCRIPT, JSON.stringify({ type: 'user', message: { role: 'user', content: 'làm tính năng X cho tôi' } }) + '\n');
const PAYLOAD = JSON.stringify({ session_id: 'x', transcript_path: TRANSCRIPT, stop_hook_active: false });

const run = (args) => spawnSync(process.execPath, [CAPTURE, ...args], {
  cwd: REPO, input: PAYLOAD, encoding: 'utf8', env: { ...process.env, ATHENA_HOC_STATE: STATE },
});
const khongGhi = () => {
  assert.equal(fs.existsSync(path.join(REPO, 'docs', 'agent', 'inbox')), false, 'không được tạo docs/agent/inbox/');
  assert.equal(fs.existsSync(STATE), false, 'không được tạo thư mục ATHENA_HOC_STATE');
};

try {
  const r = run([]);
  assert.equal(r.status, 0, 'capture-stub-im-lang: mã thoát phải là 0');
  assert.equal(r.stdout, '', 'capture-stub-im-lang: stdout phải rỗng');
  khongGhi(); // capture-stub-khong-ghi

  const a = run(['--apm-src=x']);
  assert.equal(a.status, 0, 'capture-stub-agy: mã thoát phải là 0');
  assert.equal(a.stdout, '', 'capture-stub-agy: stdout phải rỗng');
  khongGhi();
  console.log('capture.selftest: 3 ca qua');
} finally {
  fs.rmSync(TMP, { recursive: true, force: true });
}
