#!/usr/bin/env node
// Bài kiểm cho review-scope.mjs — gọi gomBundle trực tiếp, CLI chạy trong sandbox git.
//
//   node review-scope.selftest.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'review-scope.mjs');
const { gomBundle } = await import(pathToFileURL(SCRIPT).href).catch(() => ({}));

let fail = 0;
const ca = (ten, fn) => {
  try {
    fn();
    console.log(`ĐỖ  ${ten}`);
  } catch (e) {
    fail++;
    console.log(`TRƯỢT ${ten}\n        ${String(e.message).split('\n')[0]}`);
  }
};

const f = (file, dong = 1, nhiPhan = false) => ({ file, dong, nhiPhan });
const gom = (files, cauHinh) => {
  assert.equal(typeof gomBundle, 'function', 'review-scope.mjs phải export gomBundle');
  return gomBundle(files, cauHinh);
};
const chung = (kq, ...files) => {
  const b = kq.bundles.find((x) => x.files.includes(files[0]));
  assert.ok(b, `${files[0]} phải nằm trong một bundle`);
  for (const x of files) assert.ok(b.files.includes(x), `${x} phải chung bundle với ${files[0]}`);
};

ca('lockfile', () => {
  const kq = gom([f('pnpm-lock.yaml')]);
  assert.deepEqual(kq.boQua, [{ file: 'pnpm-lock.yaml', lyDo: 'lockfile' }]);
  assert.deepEqual(kq.bundles, []);
});

ca('sinh-ra', () => {
  const kq = gom([f('dist/a.js'), f('src/A.Designer.cs')]);
  assert.deepEqual(kq.boQua.map((x) => x.lyDo), ['sinh ra', 'sinh ra']);
});

ca('nhi-phan', () => {
  assert.deepEqual(gom([f('img/a.png', 0, true)]).boQua, [{ file: 'img/a.png', lyDo: 'nhị phân' }]);
});

ca('test-voi-nguon', () => {
  const kq = gom(
    [f('src/user.ts'), f('src/user.test.ts'), f('src/__tests__/user.test.ts'), f('src/UserTests.cs'), f('src/User.cs')],
    { maxFiles: 1 },
  );
  chung(kq, 'src/user.ts', 'src/user.test.ts', 'src/__tests__/user.test.ts');
  chung(kq, 'src/User.cs', 'src/UserTests.cs');
});

ca('i18n', () => {
  const kq = gom(
    [f('res/message_en.properties'), f('res/message_zh.properties'), f('locales/messages.vi.json'), f('locales/messages.en.json')],
    { maxFiles: 1 },
  );
  chung(kq, 'res/message_en.properties', 'res/message_zh.properties');
  chung(kq, 'locales/messages.vi.json', 'locales/messages.en.json');
  assert.equal(kq.bundles.length, 2);
});

ca('i18n-chi-duoi-i18n', () => {
  assert.equal(gom([f('src/user_id.ts'), f('src/user.ts')], { maxFiles: 1 }).bundles.length, 2);
});

ca('groups', () => {
  const kq = gom(
    [f('Controllers/UserController.cs'), f('Services/UserService.cs'), f('Controllers/OrderController.cs'), f('Services/OrderService.cs')],
    { groups: ['(?:Controllers|Services)/(?<key>\\w+?)(?:Controller|Service)\\.cs$'], maxFiles: 2 },
  );
  assert.equal(kq.bundles.length, 2);
  chung(kq, 'Controllers/UserController.cs', 'Services/UserService.cs');
  chung(kq, 'Controllers/OrderController.cs', 'Services/OrderService.cs');
});

ca('tran', () => {
  const muoi = Array.from({ length: 10 }, (_, i) => f(`d${i}/a.ts`, 10));
  assert.deepEqual(gom(muoi).bundles.map((b) => b.files.length), [8, 2]);
  assert.equal(gom(muoi.slice(0, 8)).bundles.length, 1);
});

ca('tran-dong', () => {
  assert.equal(gom([f('a/x.ts', 300), f('b/y.ts', 300)]).bundles.length, 2);
});

ca('nhom-vuot-tran', () => {
  const kq = gom([f('src/a.ts'), f('src/a.test.ts'), f('src/__tests__/a.test.ts')], { maxFiles: 2 });
  assert.equal(kq.bundles.length, 1);
  assert.equal(kq.bundles[0].files.length, 3);
});

ca('ignore', () => {
  assert.deepEqual(gom([f('src/generated/a.ts')], { ignore: ['^src/generated/'] }).boQua, [
    { file: 'src/generated/a.ts', lyDo: 'ignore' },
  ]);
});

// --- CLI trong sandbox git ---
const SANDBOX = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-review-scope-'));
const git = (...args) => execFileSync('git', ['-C', SANDBOX, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { stdio: 'pipe' });
const ghi = (rel, nd) => {
  fs.mkdirSync(path.dirname(path.join(SANDBOX, rel)), { recursive: true });
  fs.writeFileSync(path.join(SANDBOX, rel), nd);
};
const chay = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: SANDBOX, encoding: 'utf8' });

git('init', '-q');
ghi('src/a.ts', 'a\n');
ghi('src/a.test.ts', 'a\n');
git('add', '.');
git('commit', '-q', '-m', 'nen');
ghi('src/a.ts', 'a\nb\n');
ghi('src/a.test.ts', 'a\nb\n');
ghi('pnpm-lock.yaml', 'x\n');
git('add', '.');
git('commit', '-q', '-m', 'hai');

ca('cli-khoang', () => {
  const r = chay('HEAD~1..HEAD');
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.equal(j.khoang, 'HEAD~1..HEAD');
  assert.equal(j.bundles.length, 1);
  assert.deepEqual([...j.bundles[0].files].sort(), ['src/a.test.ts', 'src/a.ts']);
  assert.ok(j.boQua.some((x) => x.file === 'pnpm-lock.yaml'), 'pnpm-lock.yaml phải trong boQua');
});

ca('cli-working-tree', () => {
  ghi('src/b.ts', 'b\n');
  const r = chay();
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.equal(j.khoang, 'working tree');
  assert.ok(j.bundles.some((b) => b.files.includes('src/b.ts')), 'src/b.ts phải trong bundle');
});

ca('cli-loi', () => {
  assert.equal(chay('khong..co').status, 1, 'khoảng sai phải thoát 1');
  ghi('docs/agent/review-bundles.json', '{');
  const r = chay();
  assert.equal(r.status, 1, 'JSON cấu hình hỏng phải thoát 1');
  assert.match(r.stderr, /review-bundles\.json/);
});

fs.rmSync(SANDBOX, { recursive: true, force: true });
console.log(fail ? `\n${fail} ca trượt` : '\nTất cả đỗ');
process.exit(fail ? 1 : 0);
