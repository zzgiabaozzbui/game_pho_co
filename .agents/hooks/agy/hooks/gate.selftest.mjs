#!/usr/bin/env node
// Bài kiểm cho gate.mjs — gate đã tắt (issue #9): sổ quá hạn vẫn không in gì, ở cả ba chế độ.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản hooks/ trong agents-private/{claude,agy,codex} GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/gate.selftest.mjs

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const GATE = path.join(HERE, 'gate.mjs');
const SANDBOX = path.join(os.tmpdir(), 'athena-gate-selftest');

// Ngày local (sv-SE = YYYY-MM-DD).
const ngayTruoc = (n) => new Date(Date.now() - n * 86400000).toLocaleDateString('sv-SE');

function dungSo(rows) {
  fs.rmSync(SANDBOX, { recursive: true, force: true });
  fs.mkdirSync(path.join(SANDBOX, 'docs'), { recursive: true });
  execFileSync('git', ['-C', SANDBOX, 'init', '-q']);
  const head = '| # | Luật (1 câu) | Miền | Nguồn | Ai | Ngày | Trạng thái |\n|---|---|---|---|---|---|---|\n';
  fs.writeFileSync(path.join(SANDBOX, 'docs', 'sotay-luat.md'), '# Sổ tay luật\n\n' + head + rows.join('\n') + '\n');
}

function chay(mode = 'claude', input) {
  const env = { ...process.env, TMP: SANDBOX, TEMP: SANDBOX, TMPDIR: SANDBOX };
  delete env.CLAUDE_PROJECT_DIR; // nếu không, biến của phiên đang chạy đè lên sandbox
  return execFileSync('node', [GATE, mode], { cwd: SANDBOX, encoding: 'utf8', env, input });
}

const dong = (n, mien, ai, ngay, tt) => `| ${n} | luật thử ${n} | ${mien} | test | ${ai} | ${ngay} | ${tt} |`;

let fail = 0;
const check = (ok, msg, chiTiet = '') => {
  console.log(`${ok ? 'ĐỖ  ' : 'TRƯỢT'} ${msg}`);
  if (!ok) { fail++; if (chiTiet) console.log('        ' + chiTiet.replace(/\n/g, '\n        ')); }
};

// Sổ 25 dòng CHỜ, 30 ngày tuổi — gate cũ sẽ in [SỔ TAY QUÁ HẠN]; gate đã tắt thì im ở mọi chế độ.
dungSo(Array.from({ length: 25 }, (_, i) => dong(i + 1, 'BE', 'an', ngayTruoc(30), 'CHỜ')));
for (const [mode, input] of [['claude'], ['antigravity', '{}'], ['codex']]) {
  const out = chay(mode, input);
  check(out.trim() === '', `${mode}: sổ quá hạn vẫn không in gì`, out.slice(0, 200));
}

fs.rmSync(SANDBOX, { recursive: true, force: true });
console.log(fail ? `\n${fail} điều kiện TRƯỢT` : '\nTất cả ĐỖ');
process.exit(fail ? 1 : 0);
