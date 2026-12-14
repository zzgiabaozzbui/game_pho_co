#!/usr/bin/env node
// Quét dòng thêm của mọi file đã `git add`, trước khi commit: dạng credential, dãy số dài, IP, email, đường dẫn máy cá
// nhân, ký tự ẩn, file khoá. In `file:dòng · nhãn`, KHÔNG in giá trị (R-017). Thoát 0 sạch · 1 có dòng cần xem · 2 lỗi.
// Dương tính giả là bình thường (test chứa credential bịa): agent xem từng dòng rồi quyết; script không tự sửa.
// Chạy ở gốc repo: node <thư mục skill>/scripts/quet-staged.mjs        Selftest: quet-staged.selftest.mjs
import { execFileSync } from 'node:child_process';

const git = (...a) => execFileSync('git', ['-c', 'core.quotePath=false', ...a], { encoding: 'utf8', maxBuffer: 256 << 20 });
const ch = (...c) => c.map((x) => String.fromCharCode(x)).join('');

// Theo `redact` của hook (signals.mjs) nhưng chép riêng: skill chạy cả ở repo không cài hook. `\x5c` = gạch ngược.
// Mọi regex phải tuyến tính theo độ dài dòng: file minified / base64 một dòng hàng trăm KB vẫn được quét.
const MAU = [
  ['CREDENTIAL', /glpat-[A-Za-z0-9_-]{10,}|gh[po]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|\bBearer\s+[A-Za-z0-9._-]{20,}/],
  ['CREDENTIAL', /(?:password|passwd|pass|pwd|secret\w{0,40}|api[_-]?key|app[_-]?key|access[_-]?key\w{0,40}|token)\x5c?["']?\s*(?:[:=]|=>)\s*\x5c?["']?[^\s"'\x5c,;]{3,}/i],
  ['CREDENTIAL', /:\/\/[^\s/:@]+:[^\s/]+@|--(?:password|passwd|pass|pwd|token|secret|api[_-]?key)(?:=|\s+)\S/i],
  // `mysql`, `mysqldump`, `mysqlsh`… `-p<giá trị>`: hai bước — một regex `mysql.*-p` chạy O(n²) khi dòng nhiều `mysql`.
  ['CREDENTIAL', { test: (s) => /\bmysql\w*/i.test(s) && /\s-p\S/.test(s) }],
  ['SO_DAI', /(?<!\w|\d\.)\d{9,12}(?!\w|\.\d)/],
  ['IP', /\b(?!127\.0\.0\.1\b|0\.0\.0\.0\b)(?:\d{1,3}\.){3}\d{1,3}\b/],
  // Neo đầu chuỗi (lookbehind): thiếu neo thì dòng dài toàn chữ không có `@` chạy O(n²).
  ['EMAIL', /(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}/],
  ['DUONG_DAN_MAY', /\b[A-Za-z]:[\x5c/]{1,2}Users[\x5c/]{1,2}[^\x5c/\s]+|\/(?:Users|home)\/[^/\s]+/],
  // Soft hyphen, BOM, zero-width, điều khiển hướng chữ (cả isolate — "Trojan Source"): dựng bằng mã số — gõ thẳng ký tự
  // vào source là chính lỗi cần bắt.
  ['KY_TU_AN', new RegExp(`[${ch(0xad, 0xfeff, 0x200b)}-${ch(0x200f, 0x202a)}-${ch(0x202e, 0x2060, 0x2066)}-${ch(0x2069)}]`)],
];
const FILE_KHOA = /\.(?:pfx|p12|key|pem|jks|keystore|zip)$|(?:^|\/)\.env(?:\.(?!example$|sample$|template$)[^/]+)?$|(?:^|\/)id_(?:rsa|ecdsa|ed25519)$|(?:^|\/)settings\.local\.json$/i;

let files, diff;
try {
  files = git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z').split('\0').filter(Boolean);
  // Tiền tố cố định, không textconv: không phụ thuộc diff.noprefix / mnemonicPrefix / gitattributes của máy người chạy.
  diff = git('diff', '--cached', '-U0', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/',
    '--diff-filter=ACMR');
} catch (e) { console.error(`không chạy được git: ${e.message}`); process.exit(2); }
if (!files.length) { console.error('chưa có file staged — `git add <từng file>` trước rồi quét'); process.exit(2); }

const hits = new Set(files.filter((f) => FILE_KHOA.test(f)).map((f) => `${f} · FILE_KHOA`));
// -U0: mỗi hunk `@@ -a,b +c,d @@` có d dòng `+`; đếm d để dòng nội dung bắt đầu bằng `++` không bị đọc thành header.
let file = null, n = 0, con = 0;
for (const l of diff.split('\n')) {
  if (con > 0) {
    if (l[0] !== '+') continue;
    for (const [nhan, re] of MAU) if (re.test(l.slice(1))) hits.add(`${file}:${n} · ${nhan}`);
    n++; con--;
    continue;
  }
  // Tên có khoảng trắng: git thêm TAB sau tên ở dòng `+++`.
  if (l.startsWith('+++ ')) file = l.slice(4).replace(/^b\//, '').replace(/\x09$/, '');
  const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(l);
  if (h) { n = +h[1]; con = h[2] === undefined ? 1 : +h[2]; }
}

const ds = [...hits];
for (const h of ds.slice(0, 200)) console.log(h);
if (ds.length > 200) console.log(`… còn ${ds.length - 200} dòng`);
console.log(ds.length ? `${ds.length} dòng cần xem (${files.length} file staged)` : `sạch: ${files.length} file staged`);
process.exit(ds.length ? 1 : 0);
