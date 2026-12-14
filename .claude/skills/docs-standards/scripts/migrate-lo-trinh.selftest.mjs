import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kiemLoTrinh } from './kiem-lo-trinh.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(dir, 'migrate-lo-trinh.mjs');
const moduleUnderTest = await import('./migrate-lo-trinh.mjs').catch(() => null);
let passed = 0;
let cliSkipped = 0;
const check = (name, run) => { run(); passed++; console.log(`✓ ${name}`); };
check('script migrate xuất hàm', () => assert.equal(typeof moduleUnderTest?.migrateLoTrinh, 'function'));

const sample1 = {
  schemaVersion: 1,
  module: [{ id: 'ho-so', ten: 'Hồ sơ' }],
  dich: [{ id: 'DICH-01', ten: 'Hệ thống chạy thật bản 1', loai: 'xay_moi', trang_thai: 'DOING', han: '2027-03-31', thay_the: null, adr: null,
    tieu_chi: [{ noi_dung: 'Đã đạt', kiem: 'kiểm tay', dat_luc: '2026-10-01', bang_chung: 'biên bản' }, { noi_dung: 'Chưa đạt', kiem: 'kiểm tay', dat_luc: null, bang_chung: null }] }],
  hang_muc: [{ id: 'HM-01', dich: 'DICH-01', ten: 'Module Hồ sơ chạy thật', loai: 'module', module: 'ho-so', trang_thai: 'TODO', han: null }],
};
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'migrate-lo-trinh-'));
const file = path.join(root, 'docs/du-an/lo-trinh.json');
const write = (value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, value); };
const cli = (...args) => spawnSync(process.execPath, [script, root, ...args], { encoding: 'utf8' });
const checkCli = (run, status) => {
  if (run.error?.code === 'EPERM') { cliSkipped++; return false; }
  assert.ifError(run.error);
  assert.equal(run.status, status, run.stderr);
  return true;
};

try {
  const before = structuredClone(sample1);
  const migrated = moduleUnderTest.migrateLoTrinh(sample1);
  check('migrate giữ input và sinh schema hợp lệ', () => {
    assert.deepEqual(sample1, before);
    assert.equal(migrated.schemaVersion, 2);
    assert.equal(migrated.dich[0].tieu_chi[0].diem, 1);
    assert.equal(migrated.dich[0].tieu_chi[1].diem, null);
    assert.deepEqual(migrated.dich[0].tieu_chi.map((x) => x.id), ['TC-01', 'TC-02']);
    assert.deepEqual(migrated.hang_muc[0].tieu_chi, []);
    write(JSON.stringify(migrated));
    assert.deepEqual(kiemLoTrinh(root, '2026-10-30').loi, []);
  });
  const reference = fs.readFileSync(path.join(dir, '../references/lo-trinh.md'), 'utf8');
  const sample2 = JSON.parse(reference.match(/```json\s*([\s\S]*?)```/)?.[1] ?? 'null');
  check('thứ tự khóa theo mẫu bản 2', () => {
    for (const key of ['dich', 'hang_muc']) assert.deepEqual(Object.keys(migrated[key][0]), Object.keys(sample2[key][0]));
    assert.deepEqual(Object.keys(migrated.dich[0].tieu_chi[0]), Object.keys(sample2.dich[0].tieu_chi[0]));
  });
  check('giữ giá trị cũ', () => {
    for (const key of ['ten', 'han', 'trang_thai']) assert.equal(migrated.dich[0][key], sample1.dich[0][key]);
    for (const key of ['ten', 'han', 'trang_thai']) assert.equal(migrated.hang_muc[0][key], sample1.hang_muc[0][key]);
    for (const key of ['dat_luc', 'bang_chung']) assert.equal(migrated.dich[0].tieu_chi[0][key], sample1.dich[0].tieu_chi[0][key]);
  });
  check('id tiêu chí tiếp tục qua hạng mục', () => {
    const input = structuredClone(sample1);
    input.hang_muc[0].tieu_chi = [{ noi_dung: 'Hạng mục đạt', kiem: 'kiểm tay', dat_luc: null, bang_chung: null }];
    assert.equal(moduleUnderTest.migrateLoTrinh(input).hang_muc[0].tieu_chi[0].id, 'TC-03');
  });
  const original = JSON.stringify(sample1, null, 2) + '\n';
  write(original);
  check('CLI xem trước không ghi file', () => {
    const run = cli();
    if (checkCli(run, 0)) assert.deepEqual(JSON.parse(run.stdout), migrated);
    assert.equal(fs.readFileSync(file, 'utf8'), original);
  });
  check('CLI --write ghi JSON hai dấu cách và newline', () => {
    const run = cli('--write');
    if (checkCli(run, 0)) assert.equal(fs.readFileSync(file, 'utf8'), JSON.stringify(migrated, null, 2) + '\n');
  });
  write(JSON.stringify(migrated));
  check('bản 2 không đổi', () => {
    const beforeBytes = fs.readFileSync(file);
    const run = cli('--write');
    if (checkCli(run, 0)) assert.match(run.stdout, /đã là schemaVersion 2/);
    assert.deepEqual(fs.readFileSync(file), beforeBytes);
  });
  for (const [name, value] of [['JSON hỏng', '{'], ['file có lỗi', JSON.stringify({ ...sample1, dich: [] })]]) {
    write(value);
    check(name, () => {
      const run = cli('--write');
      checkCli(run, 1);
      assert.equal(fs.readFileSync(file, 'utf8'), value);
    });
  }
  fs.rmSync(file);
  check('thiếu file', () => { checkCli(cli('--write'), 1); assert.equal(fs.existsSync(file), false); });
  console.log(`${passed} ca đạt${cliSkipped ? `, ${cliSkipped} lượt CLI bỏ qua vì spawn EPERM` : ''}`);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
