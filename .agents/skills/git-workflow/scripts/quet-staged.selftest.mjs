// Selftest quet-staged.mjs: repo git tạm, stage file mẫu (giá trị bịa), kiểm nhãn + số dòng + không in giá trị.
// Chạy: node quet-staged.selftest.mjs   (thoát 0 = xanh)
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'quet-staged.mjs'); // giải mã %20, chữ có dấu
const ch = (...c) => c.map((x) => String.fromCharCode(x)).join('');
let fail = 0;
const check = (ok, msg, info = '') => { console.log(`${ok ? '✓' : '✗'} ${msg}${ok ? '' : `\n    ${info}`}`); if (!ok) fail++; };

function repo(files, commitFirst = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'quet-'));
  const g = (...a) => execFileSync('git', a, { cwd: d, stdio: 'pipe' });
  g('init', '-q'); g('config', 'user.email', 'selftest@example.invalid'); g('config', 'user.name', 'selftest');
  g('config', 'core.autocrlf', 'false');
  for (const [f, t] of Object.entries(commitFirst)) fs.writeFileSync(path.join(d, f), t);
  if (Object.keys(commitFirst).length) { g('add', '--', ...Object.keys(commitFirst)); g('commit', '-q', '-m', 'goc'); }
  for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(d, f), t);
  if (Object.keys(files).length) g('add', '--', ...Object.keys(files));
  const r = spawnSync('node', [SCRIPT], { cwd: d, encoding: 'utf8' });
  fs.rmSync(d, { recursive: true, force: true });
  return { code: r.status, out: r.stdout + r.stderr };
}

const V = 'Sup3rSecret99'; // giá trị bịa
const B = ch(92);          // gạch ngược
{
  const r = repo({
    'a.txt': [`DB_PASSWORD=${V}`, 'xin chào', 'máy 192.0.2.10', 'gửi a.b@example.com', 'số 012345678901',
      `C:${B}Users${B}someone${B}x`, `có${ch(0xfeff)}ẩn`, `https://u:${V}@h.example/x`, `++ token: ${V}`, 'loopback 127.0.0.1'].join('\n'),
    'tài-liệu.md': `api_key: "${V}"\n`,
    'cert.pem': 'x\n',
    'sach.md': 'Không có gì nhạy cảm.\n',
  });
  check(r.code === 1, 'có dòng cần xem → thoát 1', r.out);
  for (const want of ['a.txt:1 · CREDENTIAL', 'a.txt:3 · IP', 'a.txt:4 · EMAIL', 'a.txt:5 · SO_DAI', 'a.txt:6 · DUONG_DAN_MAY',
    'a.txt:7 · KY_TU_AN', 'a.txt:8 · CREDENTIAL', 'a.txt:9 · CREDENTIAL', 'tài-liệu.md:1 · CREDENTIAL', 'cert.pem · FILE_KHOA']) {
    check(r.out.includes(want), `báo ${want}`, r.out);
  }
  check(!r.out.includes(V), 'không in giá trị bí mật', r.out);
  check(!r.out.includes('a.txt:2 ') && !r.out.includes('a.txt:10 ') && !r.out.includes('sach.md'), 'dòng sạch, 127.0.0.1, file sạch không bị báo', r.out);
}
{
  const r = repo({ 'b.md': ['một', 'hai', 'ba', 'bốn', `secret=${V}`, 'sáu'].join('\n') }, { 'b.md': ['một', 'hai', 'ba', 'bốn', 'năm', 'sáu'].join('\n') });
  check(r.code === 1 && r.out.includes('b.md:5 · CREDENTIAL'), 'file sửa: số dòng theo bản mới', r.out);
}
{
  const r = repo({ 'ok.md': 'chỉ có chữ thường\n' });
  check(r.code === 0 && r.out.includes('sạch: 1 file'), 'không có gì → thoát 0', r.out);
}
{
  const r = repo({});
  check(r.code === 2, 'chưa stage gì → thoát 2', r.out);
}
{ // review 2026-10-03: tên có khoảng trắng, hai hunk, mysqldump, số cuối câu, đường JSON đã thoát, .env.*, trùng nhãn
  const goc = Array.from({ length: 30 }, (_, i) => `dòng ${i + 1}`);
  const moi = [...goc]; moi[2] = `token: ${V}`; moi[24] = `mysqldump -u r -p${V} db`;
  const r = repo({
    'có khoảng trắng.txt': `pwd=${V}\n`, 'c.md': moi.join('\n'),
    'd.txt': ['CCCD 012345678901.', `"C:${B}${B}Users${B}${B}bob"`, `password=${V} --password=${V}`].join('\n'),
    '.env.local': 'x\n', '.env.example': 'X=\n',
  }, { 'c.md': goc.join('\n') });
  for (const want of ['có khoảng trắng.txt:1 · CREDENTIAL', 'c.md:3 · CREDENTIAL', 'c.md:25 · CREDENTIAL', 'd.txt:1 · SO_DAI',
    'd.txt:2 · DUONG_DAN_MAY', '.env.local · FILE_KHOA']) check(r.out.includes(want), `báo ${want}`, r.out);
  check(!r.out.includes('.env.example'), '.env.example không bị báo', r.out);
  check(r.out.split('\n').filter((l) => l === 'd.txt:3 · CREDENTIAL').length === 1, 'một dòng khớp nhiều mẫu cùng nhãn: báo một lần', r.out);
  check(!r.out.includes(V), 'không in giá trị bí mật', r.out);
}
{ // dòng dài không có `@`, nhiều `mysql`: regex phải tuyến tính
  const t0 = Date.now();
  const r = repo({ 'min.js': 'a'.repeat(200000) + '\n' + 'mysql '.repeat(40000) + '\n' });
  const ms = Date.now() - t0;
  check(r.code === 0 && ms < 5000, `dòng 200 KB + 240 KB chạy nhanh (${ms} ms gồm git init)`, r.out);
}
console.log(fail ? `${fail} TRƯỢT` : 'XANH');
process.exit(fail ? 1 : 0);
