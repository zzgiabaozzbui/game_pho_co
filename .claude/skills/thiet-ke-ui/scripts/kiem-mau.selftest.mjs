import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { dat, kiemCap, moPhong, timHexNgoai, tyLeTuongPhan } from './kiem-mau.mjs';

assert.equal(tyLeTuongPhan('#000000', '#ffffff'), 21);
assert.ok(tyLeTuongPhan('#767676', '#ffffff') >= 4.5);
assert.ok(tyLeTuongPhan('#777777', '#ffffff') < 4.5);
assert.ok(Math.abs(tyLeTuongPhan('#ffffffd9', '#ffffff14') - 1) < 1e-9, 'không nen: như 0.26.0');
const treNen = tyLeTuongPhan('#ffffffd9', '#ffffff14', '#141414');
assert.ok(treNen >= 11 && treNen <= 12, `trộn lên nen tối: ${treNen}`);
for (const x of ['rgba(0, 0, 0, 0.5)', 'rgba(0,0,0,.5)', 'RGB(0 0 0/50%)']) {
  assert.ok(Math.abs(tyLeTuongPhan(x, '#fff') - tyLeTuongPhan('#00000080', '#fff')) < 1e-9, x);
}
assert.equal(dat(4.5, 'text'), true);
assert.equal(dat(4.499, 'text'), false);
assert.equal(dat(3, 'large'), true);
assert.equal(dat(2.999, 'ui'), false);
for (const kieu of ['protan', 'deutan', 'tritan']) {
  const simulated = moPhong('#808080', kieu).match(/[0-9a-f]{2}/gi).map((kenh) => Number.parseInt(kenh, 16));
  assert.ok(simulated.every((kenh) => Math.abs(kenh - 128) <= 1));
}
assert.equal(kiemCap({ light: { fg: '#000', bg: '#fff' }, dark: { fg: '#fff', bg: '#000' } }, [['fg', 'bg', 'text']]).length, 2);
assert.throws(() => kiemCap({ light: { fg: '#000', bg: '#fff' } }, [['missing', 'bg', 'text']]), /không có/);

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem mau-'));
try {
  const source = path.join(root, 'src');
  fs.mkdirSync(source);
  const script = fileURLToPath(new URL('./kiem-mau.mjs', import.meta.url));
  const tokenFile = path.join(root, 'tokens.json');
  const json = (ink = '#000000') => JSON.stringify({ themes: { light: { ink, paper: '#ffffff' } }, pairs: [['ink', 'paper', 'text']] });
  fs.writeFileSync(tokenFile, json());
  fs.writeFileSync(path.join(source, 'a.tsx'), 'const a = "#fff"; const b = "#FFFFFF"; const c = "#1677ffcc";\r\nconst link = \'href="#abc"\';\r\nconst c = \'#ff0000\' {\r\n.a #abc {\r\n}\r\n// #fff\r\n');
  fs.writeFileSync(path.join(source, 'a.test.tsx'), 'const test = "#123456";');
  fs.writeFileSync(path.join(source, 'a.css'), '/* #123456 */\n.button #abc {\n color: #1234;\n color: #12345678;\n}\n');
  fs.mkdirSync(path.join(source, 'node_modules'));
  fs.writeFileSync(path.join(source, 'node_modules', 'lib.js'), 'const x = "#abcdef";');
  const found = timHexNgoai(root, tokenFile);
  assert.deepEqual(found.map(({ hex }) => hex), ['#1234', '#12345678', '#fff', '#FFFFFF', '#1677ffcc', '#ff0000', '#abc']);
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  for (const args of [['--token'], ['--token', '--quet'], ['--token', tokenFile, '--quet'], ['--token', tokenFile, '--unknown']]) {
    const result = run(...args);
    assert.equal(result.status, 2, `${args.join(' ')} phải thoát 2`);
    assert.match(result.stderr, /Cần|Thiếu|Tham số/);
  }
  const spaced = path.join(root, 'thu muc co dau cach');
  fs.mkdirSync(spaced);
  fs.copyFileSync(script, path.join(spaced, 'kiem-mau.mjs'));
  const spacedRun = spawnSync(process.execPath, [path.join(spaced, 'kiem-mau.mjs'), '--token', tokenFile], { encoding: 'utf8' });
  assert.match(spacedRun.stdout, /ĐẠT/, 'đường dẫn có dấu cách vẫn phải chạy main');
  let result = run('--token', tokenFile);
  assert.equal(result.status, 0, result.stderr);
  result = run('--token', path.join(root, 'missing.json'));
  assert.equal(result.status, 2);
  assert.match(result.stderr, /ENOENT/);
  const badToken = path.join(root, 'bad.json');
  fs.writeFileSync(badToken, json('#777'));
  result = run('--token', badToken);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /TRƯỢT/);
  const uiToken = path.join(root, 'ui.json');
  fs.writeFileSync(uiToken, JSON.stringify({ themes: { light: { ink: '#000', paper: '#fff' } }, pairs: [['ink', 'paper', 'ui']] }));
  assert.equal(run('--token', uiToken).status, 0);
  const chay = (token, ...them) => {
    const file = path.join(root, 'cap.json');
    fs.writeFileSync(file, JSON.stringify(token));
    return run('--token', file, ...them);
  };
  assert.equal(chay({ nen: { dark: '#141414' }, themes: { dark: { ink: '#ffffffd9', fill: '#ffffff14' } }, pairs: [['ink', 'fill', 'text']] }).status, 0, 'nen tối');
  result = chay({ themes: { light: { border: '#00000026', paper: '#ffffff' } }, pairs: [['border', 'paper', 'ui']] }, '--json');
  assert.equal(result.status, 1);
  let sims = JSON.parse(result.stdout).simulations;
  assert.equal(sims.length, 3);
  assert.ok(sims.every((item) => item.ty_le < 3), 'mô phỏng trên màu đã trộn');
  result = chay({ nen: { dark: '#141414' }, themes: { dark: { line: '#ffffff26', bg: '#00000000' } }, pairs: [['line', 'bg', 'ui']] }, '--json');
  assert.equal(result.status, 1);
  sims = JSON.parse(result.stdout).simulations;
  assert.equal(sims.length, 3);
  assert.ok(sims.every((item) => item.ty_le > 1.2), 'mô phỏng trộn lên nen tối');
  const themDark = { themes: { dark: { ink: '#fff', paper: '#000' } }, pairs: [['ink', 'paper', 'text']] };
  for (const nen of [{ dark: '#14141480' }, { Dark: '#141414' }, '#141414', { dark: 5 }]) {
    assert.equal(chay({ ...themDark, nen }).status, 2, `nen ${JSON.stringify(nen)} phải thoát 2`);
  }
  assert.equal(chay({ themes: { light: { ink: 'rgb(50%, 0, 0)', paper: '#fff' } }, pairs: [['ink', 'paper', 'text']] }).status, 2, 'kênh phần trăm');
  assert.equal(run('--token', tokenFile, '--quet', path.join(root, 'khong-co')).status, 2, '--quet không có');
  const src2 = path.join(root, 'src2');
  fs.mkdirSync(src2);
  fs.writeFileSync(path.join(src2, 'a.less'), 'color: #abcdef;\n');
  fs.writeFileSync(path.join(src2, 'b.ts'), "const c = 'rgba(0, 0, 0, 0.5)';\n");
  fs.writeFileSync(path.join(src2, 'c.ts'), 'color: var(--x)\nconst h = "hsl(210 40% 50%)";\n');
  assert.deepEqual(timHexNgoai(src2, tokenFile).map(({ file, hex }) => [file, hex]), [['a.less', '#abcdef'], ['b.ts', 'rgba(0, 0, 0, 0.5)']]);
  assert.match(run('--token', tokenFile, '--quet', src2).stdout, /HEX NGOÀI a\.less:1 #abcdef[\s\S]*MÀU NGOÀI b\.ts:1 rgba/);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log('Tất cả selftest kiem-mau đều đạt');
