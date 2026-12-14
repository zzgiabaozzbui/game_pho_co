import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ketThuc, kiemLoTrinh } from './kiem-lo-trinh.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(dir, 'kiem-lo-trinh.mjs');
const reference = fs.readFileSync(path.join(dir, '../references/lo-trinh.md'), 'utf8');
const sample = JSON.parse(reference.match(/```json\s*([\s\S]*?)```/)?.[1] ?? 'null');
const sample1 = JSON.parse(`{
  "schemaVersion": 1,
  "module": [
    { "id": "ho-so", "ten": "Hồ sơ" }
  ],
  "dich": [
    {
      "id": "DICH-01",
      "ten": "Hệ thống chạy thật bản 1",
      "loai": "xay_moi",
      "trang_thai": "DOING",
      "han": "2027-03-31",
      "thay_the": null,
      "adr": null,
      "tieu_chi": [
        { "noi_dung": "Người dùng nghiệm thu UAT", "kiem": "biên bản UAT có chữ ký", "dat_luc": null, "bang_chung": null }
      ]
    }
  ],
  "hang_muc": [
    {
      "id": "HM-01",
      "dich": "DICH-01",
      "ten": "Module Hồ sơ chạy thật",
      "loai": "module",
      "module": "ho-so",
      "trang_thai": "TODO",
      "han": null,
      "tieu_chi": []
    }
  ]
}`);
const today = '2026-10-30';
let passed = 0;
let cliSkipped = 0;
const check = (name, run) => { run(); passed++; console.log(`✓ ${name}`); };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lo-trinh-'));
const file = path.join(root, 'docs/du-an/lo-trinh.json');
const intentDir = path.join(root, 'docs/artifact');
const writeRoadmap = (value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
const writeIntent = (id, body) => { const folder = path.join(intentDir, id); fs.mkdirSync(folder, { recursive: true }); fs.writeFileSync(path.join(folder, 'intent.md'), body); };
const cli = (...args) => spawnSync(process.execPath, [script, root, ...args], { encoding: 'utf8' });
const checkCli = (run, status) => {
  if (run.error?.code === 'EPERM') { cliSkipped++; return false; }
  assert.ifError(run.error);
  assert.equal(run.status, status, run.stderr);
  return true;
};
const testRoadmap = (name, edit, type, fragment, status, count = 1) => {
  const data = structuredClone(sample1);
  edit(data);
  writeRoadmap(data);
  check(name, () => {
    const result = kiemLoTrinh(root, today);
    const messages = type === 'canhBao' ? result.canhBao.filter((x) => !x.includes('schemaVersion 1')) : result[type];
    assert.equal(messages.length, count, JSON.stringify(result));
    if (count) assert.match(messages[0], new RegExp(fragment));
    if (type === 'canhBao') assert.deepEqual(result.loi, []);
    checkCli(cli(), status);
  });
};

try {
  check('không có file', () => {
    const result = kiemLoTrinh(root, today);
    assert.equal(result.coFile, false);
    assert.deepEqual(result.loi, []);
    assert.deepEqual(result.canhBao, []);
    const run = cli();
    if (checkCli(run, 0)) assert.match(run.stdout, /chưa có docs\/du-an\/lo-trinh\.json/);
  });
  writeRoadmap(sample);
  check('mẫu bản 2 có tổng hợp điểm', () => {
    const result = kiemLoTrinh(root, today);
    assert.deepEqual(result.loi, []);
    assert.equal(result.phienBan, 2);
    assert.deepEqual(result.quaHan, []);
    assert.deepEqual(result.tongHop['DICH-01'], { dat: 0, datIds: [], tong: 1, diemTB: 0, quaHan: false });
  });
  writeRoadmap(sample1);
  check('mẫu trong reference hợp lệ', () => {
    assert.deepEqual(kiemLoTrinh(root, today).loi, []);
    checkCli(cli(), 0);
  });
  writeRoadmap('{');
  check('JSON hỏng', () => { assert.equal(kiemLoTrinh(root, today).loi.length, 1); checkCli(cli(), 1); });
  testRoadmap('thiếu ten', (d) => { delete d.dich[0].ten; }, 'loi', 'DICH-01', 1);
  testRoadmap('loai sai', (d) => { d.dich[0].loai = 'khac'; }, 'loi', 'DICH-01', 1);
  testRoadmap('id trùng', (d) => { d.dich.push({ ...d.dich[0] }); }, 'loi', 'DICH-01', 1);
  testRoadmap('dich không có', (d) => { d.hang_muc[0].dich = 'DICH-99'; }, 'loi', 'HM-01', 1);
  testRoadmap('module không có', (d) => { d.hang_muc[0].module = 'khac'; }, 'loi', 'HM-01', 1);
  testRoadmap('thay_the không có', (d) => { d.dich[0].thay_the = 'DICH-99'; }, 'loi', 'DICH-01', 1);
  testRoadmap('xay_moi thiếu tiêu chí', (d) => { d.dich[0].tieu_chi = []; }, 'loi', 'DICH-01', 1);
  testRoadmap('hạng mục vắng tieu_chi', (d) => { delete d.hang_muc[0].tieu_chi; }, 'loi', '', 0, 0);
  testRoadmap('Đích van_hanh vắng tieu_chi', (d) => { d.dich[0].loai = 'van_hanh'; delete d.dich[0].tieu_chi; }, 'loi', '', 0, 0);
  testRoadmap('tiêu chí vắng dat_luc và bang_chung', (d) => { d.dich[0].tieu_chi = [{ noi_dung: 'Đạt', kiem: 'Kiểm' }]; }, 'loi', '', 0, 0);
  testRoadmap('DONE thiếu dat_luc', (d) => { d.dich[0].trang_thai = 'DONE'; }, 'canhBao', 'DICH-01', 0);
  testRoadmap('hai đích DOING nêu id và cách xử lý', (d) => { d.dich.push({ ...d.dich[0], id: 'DICH-02' }); }, 'canhBao', 'DICH-01, DICH-02.*để một Đích chính DOING, Đích kia TODO hoặc SKIP', 0);
  testRoadmap('Đích vận hành DOING không tính vào cảnh báo', (d) => {
    d.dich.push({ ...d.dich[0], id: 'DICH-02', loai: 'van_hanh' });
  }, 'canhBao', '', 0, 0);
  writeIntent('2026-10-20-mission', '---\nhang_muc: HM-01\ntrang_thai: draft\n---\n# Mission\n');
  testRoadmap('DONE có mission chưa xong', (d) => { d.hang_muc[0].trang_thai = 'DONE'; }, 'canhBao', 'HM-01', 0);
  fs.rmSync(path.join(intentDir, '2026-10-20-mission'), { recursive: true });
  writeIntent('2026-10-20-mission', '---\nhang_muc: HM-99\n---\n# Mission\n');
  testRoadmap('intent trỏ hạng mục thiếu', () => {}, 'canhBao', '2026-10-20-mission', 0);
  fs.rmSync(path.join(intentDir, '2026-10-20-mission'), { recursive: true });
  testRoadmap('hạng mục quá hạn', (d) => { d.hang_muc[0].han = '2026-10-01'; d.hang_muc[0].trang_thai = 'DOING'; }, 'canhBao', 'HM-01', 0);
  testRoadmap('hạn bằng hôm nay', (d) => { d.hang_muc[0].han = today; }, 'canhBao', '', 0, 0);
  writeRoadmap(sample1);
  writeIntent('2026-10-20-done', '---\ntrang_thai: "done"\nhang_muc: HM-01\nxong_luc: 2026-10-20\n---\n# Mission Done\n');
  writeIntent('2026-10-21-draft', '---\ntrang_thai: draft\n---\n# Mission Draft\n');
  fs.mkdirSync(path.join(intentDir, '2026-10-22-no-intent'));
  check('mission metadata và thư mục không intent', () => {
    assert.deepEqual(kiemLoTrinh(root, today).mission, [
      { id: '2026-10-20-done', title: 'Mission Done', trang_thai: 'done', hang_muc: 'HM-01', module: null, xong_luc: '2026-10-20', tieu_chi: [], sprint: null },
      { id: '2026-10-21-draft', title: 'Mission Draft', trang_thai: null, hang_muc: null, module: null, xong_luc: null, tieu_chi: [], sprint: null },
    ]);
  });
  check('--json đủ khóa', () => {
    const run = cli('--json');
    if (checkCli(run, 0)) assert.deepEqual(Object.keys(JSON.parse(run.stdout)), ['coFile', 'phienBan', 'loi', 'quaHan', 'canhBao', 'loTrinh', 'tongHop', 'mission', 'nhip', 'sprint']);
  });
  check('bundle tên khác không chạy CLI', () => {
    const bundle = path.join(root, 'bundle.mjs');
    fs.copyFileSync(script, bundle);
    const run = spawnSync(process.execPath, [bundle, root], { encoding: 'utf8' });
    if (checkCli(run, 0)) assert.equal(run.stdout, '');
  });
  const testV2 = (name, edit, verify) => {
    const data = structuredClone(sample);
    delete data.nhip; delete data.sprint; // mẫu có nhịp (T08); ca cần nhịp tự dựng bằng withSprint
    edit(data);
    writeRoadmap(data);
    check(name, () => verify(kiemLoTrinh(root, today)));
  };
  for (const [name, edit, fragment] of [
    ['diem sai', (d) => { d.dich[0].tieu_chi[0].diem = 1.5; }, 'diem'],
    ['nguong sai', (d) => { d.dich[0].nguong = 0; }, 'nguong'],
    ['pha sai', (d) => { d.hang_muc[0].pha = 'x'; }, 'pha'],
    ['chu có email', (d) => { d.dich[0].chu = 'a@b'; }, 'chu'],
    ['doi_han thiếu lý do', (d) => { d.dich[0].doi_han = [{ han_cu: '2026-01-01' }]; }, 'doi_han'],
    ['id tiêu chí sai', (d) => { d.dich[0].tieu_chi[0].id = 'X'; }, 'tieu_chi'],
    ['thiếu khong_lam', (d) => { delete d.dich[0].khong_lam; }, 'khong_lam'],
    ['thiếu tieu_chi hạng mục', (d) => { delete d.hang_muc[0].tieu_chi; }, 'tieu_chi'],
    ['schemaVersion sai', (d) => { d.schemaVersion = 3; }, 'schemaVersion'],
  ]) testV2(name, edit, (result) => {
    assert.equal(result.loi.length, 1, JSON.stringify(result.loi));
    assert.match(result.loi[0], new RegExp(fragment));
    assert.deepEqual(result.tongHop, {});
  });
  testV2('id tiêu chí trùng giữa Đích và hạng mục', (d) => {
    d.hang_muc[0].tieu_chi = [{ ...d.dich[0].tieu_chi[0] }];
  }, (r) => { assert.equal(r.loi.length, 1); assert.match(r.loi[0], /id trùng/); });
  testV2('Đích quá hạn bản 2', (d) => { d.dich[0].han = '2026-10-29'; }, (r) => {
    assert.equal(r.quaHan.length, 1);
    assert.match(r.quaHan[0], /quá han 2026-10-29/);
    assert.equal(r.tongHop['DICH-01'].quaHan, true);
    const run = cli();
    if (checkCli(run, 1)) assert.match(run.stdout, /QUÁ HẠN ·/);
  });
  testV2('SKIP không quá hạn', (d) => { d.dich[0].han = '2026-10-29'; d.dich[0].trang_thai = 'SKIP'; }, (r) => assert.deepEqual(r.quaHan, []));
  writeRoadmap({ ...sample1, dich: [{ ...sample1.dich[0], han: '2026-10-29' }] });
  check('bản 1 quá hạn chỉ cảnh báo', () => {
    const r = kiemLoTrinh(root, today);
    assert.deepEqual(r.quaHan, []);
    assert.equal(r.tongHop['DICH-01'].quaHan, true);
    assert.ok(r.canhBao.some((x) => x.includes('schemaVersion 1')));
    assert.ok(r.canhBao.some((x) => x.includes('quá han')));
    checkCli(cli(), 0);
  });
  testV2('điểm đạt so số gốc', (d) => {
    d.dich[0].nguong = 0.7;
    d.dich[0].tieu_chi.push({ ...d.dich[0].tieu_chi[0], id: 'TC-02', diem: 0.6 });
    d.dich[0].tieu_chi[0].diem = 0.7;
  }, (r) => assert.deepEqual(r.tongHop['DICH-01'], { dat: 1, datIds: ['TC-01'], tong: 2, diemTB: 0.65, quaHan: false }));
  testV2('DONE compares unrounded average', (d) => {
    d.dich[0].trang_thai = 'DONE'; d.dich[0].nguong = 1;
    d.dich[0].tieu_chi = [1, 1, 0.99].map((diem, i) => ({ ...d.dich[0].tieu_chi[0], id: `TC-${i + 1}`, diem }));
  }, (r) => {
    assert.equal(r.tongHop['DICH-01'].diemTB, 1);
    assert.deepEqual(r.tongHop['DICH-01'].datIds, ['TC-1', 'TC-2']);
    assert.ok(r.canhBao.some((x) => x.includes('DONE') && x.includes('nguong')));
  });
  testV2('hạng mục dùng ngưỡng Đích cha', (d) => {
    d.dich[0].nguong = 0.5;
    d.hang_muc[0].tieu_chi = [{ ...d.dich[0].tieu_chi[0], id: 'TC-02', diem: 0.5 }];
  }, (r) => assert.equal(r.tongHop['HM-01'].dat, 1));
  testV2('Đích DONE điểm dưới ngưỡng', (d) => {
    d.dich[0].trang_thai = 'DONE'; d.dich[0].tieu_chi[0].diem = 0.9;
  }, (r) => assert.ok(r.canhBao.some((x) => x.includes('điểm trung bình dưới nguong'))));
  testV2('hạng mục DONE còn tiêu chí chưa đạt', (d) => {
    d.hang_muc[0].trang_thai = 'DONE';
    d.hang_muc[0].tieu_chi = [{ ...d.dich[0].tieu_chi[0], id: 'TC-02', diem: null }];
  }, (r) => assert.ok(r.canhBao.some((x) => x.includes('còn tiêu chí chưa đạt'))));
  for (const [day, expected] of [['2026-07-31', true], ['2026-08-01', false]]) testV2(`tiêu chí đạt ${day}`, (d) => {
    d.hang_muc[0].tieu_chi = [{ ...d.dich[0].tieu_chi[0], id: 'TC-02', dat_luc: day }];
  }, (r) => assert.equal(r.canhBao.some((x) => x.includes('91 ngày')), expected));
  testV2('hạng mục DONE không cảnh báo tiêu chí cũ', (d) => {
    d.hang_muc[0].trang_thai = 'DONE';
    d.hang_muc[0].tieu_chi = [{ ...d.dich[0].tieu_chi[0], id: 'TC-02', dat_luc: '2026-07-31', diem: 1 }];
  }, (r) => assert.ok(!r.canhBao.some((x) => x.includes('91 ngày'))));
  for (const [phase, expected] of [[null, true], ['do', false]]) testV2(`pha ${phase}`, (d) => {
    d.hang_muc[0].trang_thai = 'DOING'; d.hang_muc[0].pha = phase;
  }, (r) => assert.equal(r.canhBao.some((x) => x.includes('chưa có pha')), expected));
  testV2('dời hạn không tiến', (d) => {
    d.dich[0].han = '2027-01-01'; d.dich[0].doi_han = [{ han_cu: '2027-02-01', ly_do: 'x' }];
  }, (r) => assert.ok(r.canhBao.some((x) => x.includes('han không sau han_cu'))));
  writeIntent('2026-10-23-criteria', '---\nhang_muc: HM-01\ntieu_chi: TC-01, TC-99\n---\n# Criteria\n');
  testV2('intent tiêu chí Đích cha và id thiếu', () => {}, (r) => {
    const mission = r.mission.find((x) => x.id === '2026-10-23-criteria');
    assert.deepEqual(mission.tieu_chi, ['TC-01', 'TC-99']);
    assert.equal(r.canhBao.filter((x) => x.includes('TC-99')).length, 1);
    assert.equal(r.canhBao.filter((x) => x.includes('TC-01')).length, 0);
  });
  writeIntent('2026-10-23-criteria', '---\nhang_muc: HM-01\ntieu_chi: TC-02\n---\n# Criteria\n');
  testV2('intent tiêu chí thuộc Đích khác', (d) => {
    d.dich.push({ ...structuredClone(d.dich[0]), id: 'DICH-02', trang_thai: 'TODO', tieu_chi: [{ ...d.dich[0].tieu_chi[0], id: 'TC-02' }] });
  }, (r) => assert.ok(r.canhBao.some((x) => x.includes('TC-02 không thuộc'))));
  fs.rmSync(path.join(intentDir, '2026-10-23-criteria'), { recursive: true });
  const legacyDone = structuredClone(sample1);
  legacyDone.hang_muc[0].trang_thai = 'DONE';
  legacyDone.hang_muc[0].tieu_chi = [{ noi_dung: 'Chưa đạt', kiem: 'kiểm tay', dat_luc: null, bang_chung: null }];
  writeRoadmap(legacyDone);
  check('bản 1 hạng mục DONE còn tiêu chí chưa đạt', () => {
    const r = kiemLoTrinh(root, today);
    assert.ok(r.canhBao.some((x) => x.includes('còn tiêu chí chưa đạt')));
  });
  const noReason = (r) => r.canhBao.some((x) => x.includes('SKIP chưa có ly_do_bo'));
  const noLoi = (r) => assert.deepEqual(r.loi, [], JSON.stringify(r.loi));
  const oneLoi = (fragment) => (r) => { assert.equal(r.loi.length, 1, JSON.stringify(r.loi)); assert.match(r.loi[0], new RegExp(fragment)); };
  const entry = { noi_dung: 'A', ly_do: 'B', ngay: '2026-01-01', adr: null };
  testV2('khong_lam chuỗi hợp lệ', (d) => { d.dich[0].khong_lam = ['A']; }, noLoi);
  testV2('khong_lam object đủ khoá', (d) => { d.dich[0].khong_lam = [entry]; }, noLoi);
  testV2('khong_lam object thiếu ngay, adr', (d) => { d.dich[0].khong_lam = [{ noi_dung: 'A', ly_do: 'B' }]; }, noLoi);
  testV2('khong_lam object thiếu ly_do', (d) => { d.dich[0].khong_lam = [{ noi_dung: 'A' }]; }, oneLoi('khong_lam\\[0\\]'));
  testV2('khong_lam noi_dung rỗng', (d) => { d.dich[0].khong_lam = [{ noi_dung: '', ly_do: 'B' }]; }, oneLoi('khong_lam\\[0\\]'));
  testV2('khong_lam ngay sai mẫu', (d) => { d.dich[0].khong_lam = [{ ...entry, ngay: '2026/01/01' }]; }, oneLoi('ngay'));
  testV2('khong_lam adr không phải chuỗi', (d) => { d.dich[0].khong_lam = [{ ...entry, adr: 1 }]; }, oneLoi('adr'));
  testV2('hạng mục SKIP chưa ly_do_bo cảnh báo', (d) => { d.hang_muc[0].trang_thai = 'SKIP'; }, (r) => assert.ok(noReason(r), JSON.stringify(r.canhBao)));
  testV2('hạng mục SKIP có ly_do_bo', (d) => { d.hang_muc[0].trang_thai = 'SKIP'; d.hang_muc[0].ly_do_bo = 'X'; }, (r) => { noLoi(r); assert.ok(!noReason(r)); });
  testV2('hạng mục DOING có ly_do_bo', (d) => { d.hang_muc[0].trang_thai = 'DOING'; d.hang_muc[0].pha = 'do'; d.hang_muc[0].ly_do_bo = 'X'; }, (r) => { noLoi(r); assert.ok(!r.canhBao.some((x) => x.includes('ly_do_bo'))); });
  for (const status of ['DOING', 'SKIP']) testV2(`Đích bị thay (B ${status}) không cảnh báo`, (d) => {
    d.dich[0].trang_thai = 'SKIP';
    d.dich.push({ ...structuredClone(d.dich[0]), id: 'DICH-02', trang_thai: status, thay_the: 'DICH-01', ly_do_bo: 'X', tieu_chi: [{ ...d.dich[0].tieu_chi[0], id: 'TC-02' }] });
  }, (r) => { noLoi(r); assert.ok(!r.canhBao.some((x) => x.includes('DICH-01') && x.includes('ly_do_bo')), JSON.stringify(r.canhBao)); });
  testV2('ly_do_bo nhiều dòng', (d) => { d.hang_muc[0].ly_do_bo = 'a\nb'; }, oneLoi('ly_do_bo'));
  testV2('ly_do_bo rỗng', (d) => { d.dich[0].ly_do_bo = ''; }, oneLoi('ly_do_bo'));
  testV2('hạng mục adr không phải chuỗi', (d) => { d.hang_muc[0].adr = 1; }, oneLoi('adr'));
  for (const key of ['dich', 'hang_muc']) testV2(`${key}: [null] không ném`, (d) => { d[key] = [null]; }, (r) => assert.ok(r.loi.some((x) => x.includes('thiếu mục')), JSON.stringify(r.loi)));
  writeRoadmap({ ...sample1, dich: [{ ...sample1.dich[0], trang_thai: 'SKIP' }] });
  check('bản 1 SKIP không cảnh báo ly_do_bo', () => assert.ok(!noReason(kiemLoTrinh(root, today))));
  check('ketThuc', () => {
    assert.equal(ketThuc('2026-12-01', 10), '2026-12-10');
    assert.equal(ketThuc('2026-12-28', 7), '2027-01-03');
  });
  const mk = (id, batDau, status = 'TODO') => ({ id, muc_tieu: `Mục tiêu ${id}`, bat_dau: batDau, trang_thai: status });
  const withSprint = (list, soNgay = 10) => (d) => { d.nhip = { kieu: 'sprint', so_ngay: soNgay }; d.sprint = list; };
  testV2('v2 không nhip: nhip null, sprint rỗng, sạch', () => {}, (r) => {
    assert.equal(r.nhip, null);
    assert.deepEqual(r.sprint, []);
    assert.deepEqual(r.loi, []);
    assert.deepEqual(r.canhBao, []);
  });
  for (const [name, edit, fragment] of [
    ['nhip kieu ngoài danh sách', (d) => { d.nhip = { kieu: 'scrum' }; }, 'nhip'],
    ['kanban wip 0', (d) => { d.nhip = { kieu: 'kanban', wip: 0 }; }, 'wip'],
    ['sprint so_ngay lẻ', (d) => { d.nhip = { kieu: 'sprint', so_ngay: 1.5 }; }, 'so_ngay'],
    ['kanban kèm sprint', (d) => { d.nhip = { kieu: 'kanban', wip: 3 }; d.sprint = [mk('S-01', '2026-12-01')]; }, 'sprint'],
    ['sprint không có nhip', (d) => { d.sprint = [mk('S-01', '2026-12-01')]; }, 'sprint'],
    ['id sprint sai mẫu', withSprint([mk('S-1', '2026-12-01')]), 'id'],
    ['id sprint trùng', withSprint([mk('S-01', '2026-12-01'), mk('S-01', '2027-01-01')]), 'id trùng'],
    ['bat_dau sai', withSprint([mk('S-01', '2026-13-01')]), 'bat_dau'],
    ['trang_thai sprint sai', withSprint([mk('S-01', '2026-12-01', 'DOING ')]), 'trang_thai'],
  ]) testV2(name, edit, (r) => {
    assert.ok(r.loi.length >= 1, JSON.stringify(r));
    assert.ok(r.loi.some((x) => x.includes(fragment)), JSON.stringify(r.loi));
  });
  testV2('nhip hợp lệ và sprint kèm ket_thuc', withSprint([mk('S-01', '2026-12-28', 'DOING')], 7), (r) => {
    assert.deepEqual(r.loi, []);
    assert.deepEqual(r.nhip, { kieu: 'sprint', so_ngay: 7 });
    assert.deepEqual(r.sprint, [{ ...mk('S-01', '2026-12-28', 'DOING'), ket_thuc: '2027-01-03' }]);
  });
  testV2('hai DOING', withSprint([mk('S-01', '2026-12-01', 'DOING'), mk('S-02', '2027-01-01', 'DOING')]), (r) => {
    assert.ok(r.canhBao.some((x) => x.includes('DOING') && x.includes('S-01') && x.includes('S-02')), JSON.stringify(r.canhBao));
  });
  for (const [day, expected] of [['2026-12-10', false], ['2026-12-11', true]]) testV2(`hết hạn biên ${day}`, withSprint([mk('S-01', '2026-12-01', 'DOING')]), () => {
    assert.equal(kiemLoTrinh(root, day).canhBao.some((x) => x.includes('hết hạn')), expected, day);
  });
  for (const [start, expected] of [['2026-12-10', true], ['2026-12-11', false]]) testV2(`trùng biên ${start}`, withSprint([mk('S-01', '2026-12-01'), mk('S-02', start)]), (r) => {
    assert.equal(r.canhBao.some((x) => x.includes('trùng ngày')), expected, JSON.stringify(r.canhBao));
  });
  writeIntent('2026-10-24-sprint', '---\nsprint: S-09\n---\n# Sprint\n');
  testV2('intent sprint không có', withSprint([mk('S-01', '2026-12-01')]), (r) => {
    assert.ok(r.canhBao.some((x) => x.includes('S-09')), JSON.stringify(r.canhBao));
  });
  writeIntent('2026-10-24-sprint', '---\nsprint: S-01\n---\n# Sprint\n');
  testV2('intent sprint có', withSprint([mk('S-01', '2026-12-01')]), (r) => {
    assert.equal(r.mission.find((x) => x.id === '2026-10-24-sprint').sprint, 'S-01');
    assert.ok(!r.canhBao.some((x) => x.includes('S-01') && x.includes('intent')), JSON.stringify(r.canhBao));
  });
  console.log(`${passed} ca đạt${cliSkipped ? `, ${cliSkipped} lượt CLI bỏ qua vì spawn EPERM` : ''}`);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
