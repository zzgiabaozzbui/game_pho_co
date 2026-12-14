#!/usr/bin/env node
// Bài kiểm cho plan-table.mjs.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/plan-table.selftest.mjs

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INTENT_FROM, META_FROM, XONG_KHI_FROM, checkIntent, checkMeta, checkPlan, checkXongKhi, isLegacy, parsePlan, planPaths, reasonsFor } from './plan-table.mjs';

const HOOK = path.join(path.dirname(fileURLToPath(import.meta.url)), 'plan-table.mjs');

const GOOD = [
  '# Plan',
  '',
  '| ID | Task | Phụ thuộc | Trạng thái | File đụng |',
  '|---|---|---|---|---|',
  '| T1 | Làm A | — | DONE — `abc1234` · R1 · F0 | `a.ts` |',
  '| T2 | Làm B | T1 | CHỜ-USER — duyệt | `b.ts` |',
  '',
  '| File | Rủi ro |',
  '|---|---|',
  '| a.ts | thấp |',
  '',
  '### Task 1: Làm A',
  'Xong khi: `pnpm test` thoát 0.',
  '',
  '### T2: Làm B',
  'Xong khi: USER duyệt.',
].join('\n');
const TABLE = (rows) => `| ID | Task | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n${rows}\n\n### Task 1: A\n### Task 2: B\n`;

// Đạt hợp đồng
assert.deepEqual(checkPlan(GOOD), []);
const p = parsePlan(GOOD);
assert.equal(p.tasks.length, 2);
assert.deepEqual(p.tasks[1].deps, ['T1']);
assert.equal(p.tasks[0].sha, 'abc1234');

// Không bảng (mẫu writing-plans: ### Task N + checkbox)
assert.match(checkPlan('# Plan\n\n### Task 1: A\n- [ ] bước')[0], /không có bảng task/);
// Thiếu cột Phụ thuộc
assert.match(checkPlan('| # | Task | Trạng thái |\n|---|---|---|\n| 1 | A | DONE |')[0], /không có bảng task/);
// Tên cột `Việc` thay `Task`
assert.match(checkPlan('| ID | Việc | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n| T1 | A | — | TODO |')[0], /không có bảng task/);
// Cột `#` — parser đọc được, hook báo lỗi
const hash = '| # | Task | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n| 1 | A | — | TODO |';
assert.equal(parsePlan(hash).tasks.length, 1);
assert.ok(checkPlan(hash).some((e) => /không dùng `#`/.test(e)));
// Bảng khác đứng trước bảng tiến độ
assert.ok(checkPlan('| File | Rủi ro |\n|---|---|\n| a | b |\n\n' + GOOD.split('\n').slice(2, 6).join('\n')).some((e) => /bảng đầu tiên/.test(e)));
// Trạng thái sai từ khoá, dải và chữ ở ô Phụ thuộc, ID trùng
const bad = '| ID | Task | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n| T1 | A | — | FAIL |\n| T2 | B | T1–T4 | TODO |\n| T3 | C | tất cả | TODO |\n| T3 | D | — | TODO |';
const errs = checkPlan(bad);
assert.ok(errs.some((e) => /T1: ô Trạng thái sai/.test(e)), 'FAIL không phải từ khoá');
assert.ok(errs.some((e) => /T2: phụ thuộc lạ "T1–T4"/.test(e)), 'dải');
assert.ok(errs.some((e) => /T3: phụ thuộc lạ "tất"/.test(e)), 'chữ');
assert.ok(errs.some((e) => /ID trùng "T3"/.test(e)), 'trùng');
// Thiếu mục ### của task
assert.ok(checkPlan(TABLE('| T1 | A | — | TODO |\n| T3 | C | — | TODO |')).some((e) => /T3: thiếu mục/.test(e)));
assert.ok(!checkPlan(TABLE('| T1 | A | — | TODO |')).some((e) => /thiếu mục/.test(e)));
// Heading trong fence không tính là mục task; bảng trong fence không tính là bảng đầu tiên
const fenced = '```\n| a | b |\n|---|---|\n### Task 1: giả\n```\n' + TABLE('| T1 | A | — | TODO |').replace(/### Task 1: A\n/, '');
assert.deepEqual(checkPlan(fenced).map((e) => e.slice(0, 20)), ['T1: thiếu mục `### T']);
// DONE phải có bằng chứng; DOING — chờ → CHỜ-USER
assert.ok(checkPlan(TABLE('| T1 | A | — | DONE |')).some((e) => /T1: DONE thiếu bằng chứng/.test(e)));
assert.deepEqual(checkPlan(TABLE('| T1 | A | — | DONE — PASS check-kit |\n| T2 | B | T1, T1 | CHO-USER |')), []);
assert.ok(checkPlan(TABLE('| T1 | A | — | DOING — chờ USER duyệt |')).some((e) => /CHỜ-USER/.test(e)));
// Separator căn lề `:-:` / `--`
assert.deepEqual(checkPlan('| ID | Task | Phụ thuộc | Trạng thái |\n|:-:|--|:--|--:|\n| T1 | A | — | TODO |\n\n### Task 1: A'), []);
// Bảng rỗng
assert.ok(checkPlan('| ID | Task | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n').some((e) => /không có dòng task/.test(e)));

// Tìm đường dẫn plan trong input (mọi tên tool, mọi dấu phân cách)
assert.deepEqual(planPaths({ file_path: 'C:\\r\\docs\\artifact\\2026-10-05-1146-x\\plan.md' }), ['C:\\r\\docs\\artifact\\2026-10-05-1146-x\\plan.md']);
assert.deepEqual(planPaths({ TargetFile: '/r/docs/artifact/x/plan.md', other: { deep: 'docs/artifact/y/plan.md' } }), ['/r/docs/artifact/x/plan.md', 'docs/artifact/y/plan.md']);
assert.deepEqual(planPaths({ file_path: '/r/docs/artifact/x/spec.md', command: 'cat docs/artifact/x/plan.md' }), []);
assert.deepEqual(planPaths({ file_path: '/r/docs/artifact/x/intent.md' }), ['/r/docs/artifact/x/intent.md']);
// Plan trước ngày R-132 hiệu lực → không kiểm
assert.equal(isLegacy('/r/docs/artifact/2026-10-02-0900-x/plan.md'), true);
assert.equal(isLegacy('/r/docs/artifact/2026-10-03-0900-x/plan.md'), false);
assert.equal(isLegacy('/r/docs/artifact/khong-ngay/plan.md'), false);

// Front-matter ai tạo / lúc nào (R-132)
const FM = (luc) => `---\ntao_boi: A · main (m)\ntao_luc: ${luc}\n---\n`;
assert.deepEqual(checkMeta(FM('2026-10-08T10:00+07:00') + GOOD), []);
assert.deepEqual(checkPlan(FM('2026-10-08T10:00+07:00') + GOOD), [], 'front-matter không phá bảng đầu tiên');
assert.equal(checkMeta(GOOD).length, 2);
const badLuc = checkMeta(FM('2026-10-08 10:00') + GOOD);
assert.equal(badLuc.length, 1);
assert.match(badLuc[0], /sai dạng/);
assert.deepEqual(checkMeta(FM('"2026-10-08T10:00Z"') + GOOD), []);
const holder = checkMeta('---\ntao_boi: <git user.name> · <agent> (<model>)\ntao_luc: 2026-10-08T10:00+07:00\n---\n' + GOOD);
assert.equal(holder.length, 1);
assert.match(holder[0], /chưa điền/);
assert.deepEqual(checkMeta(String.fromCharCode(0xfeff) + '---\ntao_boi: A · main (m)\ntao_luc: 2026-10-08T10:00+07:00\n---\n' + GOOD), [], 'BOM đầu file');
assert.deepEqual(checkMeta('---\n  tao_boi: A · main (m)\ntao_luc: 2026-10-08T10:00+07:00\n---\n' + GOOD), [], 'khoá thụt lề');
const emptyBoi = checkMeta('---\ntao_boi:\ntao_luc: 2026-10-08T10:00+07:00\n---\n' + GOOD);
assert.equal(emptyBoi.length, 1);
assert.match(emptyBoi[0], /thiếu/);
assert.deepEqual(checkMeta(FM('2026-10-08T10:00:30Z') + GOOD), [], 'nhận Z và giây');
assert.equal(isLegacy('docs/artifact/2026-10-07-1200-x/plan.md', META_FROM), true);
assert.equal(isLegacy('docs/artifact/2026-10-08-0900-x/plan.md', META_FROM), false);
assert.equal(isLegacy('docs/artifact/2026-10-07-1200-x/plan.md'), false);

// progress.md + plan.md (R-132) — rẽ theo tên file qua reasonsFor
const PROG = TABLE('| T1 | A | — | TODO |\n| T2 | B | T1 | TODO |');
const PLAN_NO_TABLE = FM('2026-10-09T10:00+07:00') + '# Plan\n\n### Task 1: A\n### T2: B\n';
const PLAN_OTHER_TABLE = FM('2026-10-09T10:00+07:00') + '# Plan\n\n| File | Rủi ro |\n|---|---|\n| a | b |\n\n### Task 1: A\n### T2: B\n';
const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-table2-'));
const NOW = Date.now();
let n = 0;
/** Dựng thư mục tác vụ; trả `rs(tên file)` = lỗi hook khi vừa ghi file đó. */
const mk = ({ plan, prog }) => {
  const d = path.join(tmp2, 'docs', 'artifact', `2026-10-09-09${String(n++).padStart(2, '0')}-x`);
  fs.mkdirSync(d, { recursive: true });
  if (plan != null) fs.writeFileSync(path.join(d, 'plan.md'), plan);
  if (prog != null) fs.writeFileSync(path.join(d, 'progress.md'), prog);
  return (name) => reasonsFor(path.join(d, name), tmp2, NOW);
};
try {
  // ca a
  const a = mk({ plan: PLAN_NO_TABLE, prog: PROG });
  assert.deepEqual(a('progress.md'), []);
  assert.deepEqual(a('plan.md'), []);
  // ca b
  assert.ok(mk({ plan: PLAN_NO_TABLE, prog: '| ID | Task | Phụ thuộc |\n|---|---|---|\n| T1 | A | — |\n' })('progress.md').length > 0);
  // ca c
  const c = mk({ plan: FM('2026-10-09T10:00+07:00') + GOOD, prog: PROG });
  assert.ok(c('progress.md').some((e) => /hai nguồn/.test(e)));
  assert.ok(c('plan.md').some((e) => /đã ở `progress\.md`/.test(e)));
  // ca d
  const d = mk({ plan: PLAN_OTHER_TABLE, prog: PROG });
  assert.deepEqual(d('progress.md'), []);
  assert.deepEqual(d('plan.md'), []);
  // ca e
  const e = mk({ plan: PLAN_NO_TABLE })('plan.md');
  assert.ok(e.some((x) => /không có bảng task/.test(x) && /progress\.md/.test(x)));
  // ca f
  assert.deepEqual(mk({ plan: FM('2026-10-09T10:00+07:00') + GOOD })('plan.md'), []);
  // ca g
  const g = mk({ plan: FM('2026-10-09T10:00+07:00') + '# Plan\n\n### Task 1: A\n', prog: PROG });
  assert.ok(g('progress.md').some((x) => /T2: thiếu mục/.test(x)));
  assert.ok(g('plan.md').some((x) => /T2: thiếu mục/.test(x)));
  // ca h
  assert.deepEqual(mk({ prog: PROG })('progress.md'), []);
  // ca j: progress.md tồn tại nhưng không bảng, plan.md có bảng hợp lệ
  assert.deepEqual(mk({ plan: FM('2026-10-09T10:00+07:00') + GOOD, prog: '# x\n' })('plan.md'), []);
  // ca i
  const i = mk({ plan: '# Plan\n\n### Task 1: A\n### T2: B\n', prog: PROG });
  assert.deepEqual(i('progress.md'), []);
  assert.ok(i('plan.md').some((x) => /tao_boi/.test(x)));
  // checkPlan: tham số mục (`null` = bỏ kiểm mục)
  assert.ok(checkPlan(PROG).some((x) => /thiếu mục/.test(x)) === false);
  assert.deepEqual(checkPlan('| ID | Task | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n| T1 | A | — | TODO |\n', null), []);
  // qua stdin: ghi progress.md sai → block, reason nhắc progress.md
  const dir = path.join(tmp2, 'docs', 'artifact', '2026-10-09-0990-s');
  fs.mkdirSync(dir, { recursive: true });
  const bf = path.join(dir, 'progress.md');
  fs.writeFileSync(bf, '# không bảng\n');
  const so = JSON.parse(execFileSync(process.execPath, [HOOK], { input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: bf } }), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: tmp2 } }));
  assert.equal(so.decision, 'block');
  assert.match(so.reason, /progress\.md/);
} finally {
  fs.rmSync(tmp2, { recursive: true, force: true });
}
// planPaths: progress.md khớp cả hai dấu phân cách; tên gần giống không khớp
const BS = String.fromCharCode(92);
const win = ['C:', 'r', 'docs', 'artifact', 'x', 'progress.md'].join(BS);
assert.deepEqual(planPaths({ f: win, g: 'docs/artifact/y/progress.md' }), [win, 'docs/artifact/y/progress.md']);
assert.deepEqual(planPaths({ a: 'docs/artifact/x/progress.md.bak', b: 'docs/artifact/x/report/progress.md', c: 'docs/artifact/x/myprogress.md' }), []);

// Chạy thật qua stdin
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-table-'));
const run = (input) => execFileSync(process.execPath, [HOOK], { input, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: tmp } });
const put = (dir, md) => {
  const f = path.join(tmp, 'docs', 'artifact', dir, 'plan.md');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, md);
  return f;
};
try {
  const badFile = put('2026-10-05-0900-sai', '# Plan\n\n### Task 1: A\n');
  const out = JSON.parse(run(JSON.stringify({ tool_name: 'Write', tool_input: { file_path: badFile } })));
  assert.equal(out.decision, 'block');
  assert.match(out.reason, /R-132/);
  assert.equal(run(JSON.stringify({ tool_name: 'Write', tool_input: { file_path: put('2026-10-05-0901-dung', GOOD) } })), '', 'plan đúng → im');
  assert.equal(run(JSON.stringify({ tool_name: 'Write', tool_input: { file_path: put('2026-10-01-0900-cu', '# cũ') } })), '', 'plan cũ → im');
  const stale = put('2026-10-05-0902-lau', '# chưa sửa gần đây');
  fs.utimesSync(stale, new Date(Date.now() - 3_600_000), new Date(Date.now() - 3_600_000));
  assert.equal(run(JSON.stringify({ tool_name: 'view_file', tool_input: { AbsolutePath: stale } })), '', 'chỉ đọc file cũ → im');
  const noMeta = JSON.parse(run(JSON.stringify({ tool_name: 'Write', tool_input: { file_path: put('2026-10-08-0900-x', GOOD) } })));
  assert.equal(noMeta.decision, 'block');
  assert.match(noMeta.reason, /tao_boi/);
  assert.equal(run(JSON.stringify({ tool_name: 'Write', tool_input: { file_path: put('2026-10-08-0901-ok', FM('2026-10-08T10:00+07:00') + GOOD) } })), '', 'đủ front-matter → im');
  assert.equal(run(JSON.stringify({ tool_name: 'Write', tool_input: { file_path: put('2026-10-07-0900-cu', GOOD) } })), '', 'plan trước META_FROM không cần front-matter → im');
  assert.equal(run('không phải json'), '', 'stdin hỏng → im');
  assert.equal(run(JSON.stringify({ tool_input: { file_path: path.join(tmp, 'docs/artifact/2026-10-05-x/plan.md') } })), '', 'file không tồn tại → im');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

// Khung intent.md (R-092, R-133) và "Xong khi" của mục task
assert.equal(INTENT_FROM, '2026-11-04');
assert.equal(XONG_KHI_FROM, '2026-11-04');
const INTENT_OK = '---\nmuc_rui_ro: LOW\n---\n# Intent\n\n## Vấn đề\nx\n\n## Muốn\nx\n\n## Scope\nx\n\n## Không làm\nx\n\n## Acceptance\nx\n\n## Nguồn\nx\n\n## Đã chốt\nx\n';
// ca 1
assert.deepEqual(checkIntent(INTENT_OK), []);
// ca 2
const noScope = checkIntent(INTENT_OK.replace('## Scope\nx\n\n', ''));
assert.equal(noScope.length, 1);
assert.match(noScope[0], /`## Scope`/);
// ca 3
assert.ok(checkIntent(INTENT_OK.replace('## Vấn đề', '## TMP').replace('## Scope', '## Vấn đề').replace('## TMP', '## Scope')).some((e) => /sai thứ tự/.test(e)));
// ca 4
assert.ok(checkIntent(INTENT_OK.replace('## Nguồn\nx\n\n', '').concat('\n## Nguồn\nx\n')).some((e) => /mục `##` cuối/.test(e)));
assert.ok(checkIntent(INTENT_OK.replace('## Scope\nx', '```\n## Scope\n```')).some((e) => /thiếu heading khung `## Scope`/.test(e)));
// ca 5
assert.ok(checkIntent(INTENT_OK.replace('muc_rui_ro: LOW', 'x: 1')).some((e) => /thiếu front-matter `muc_rui_ro/.test(e)));
assert.ok(checkIntent(INTENT_OK.replace('muc_rui_ro: LOW', 'muc_rui_ro: cao')).some((e) => /sai giá trị "cao"/.test(e)));
// ca 6
const planXk = '# Plan\n\n### T1: A\nXong khi: `x`\n\n### T2: B\n**Xong khi:** USER duyệt\n\n### T3: C\n```\nXong khi: giả\n```\n\n### T4: D\n';
const xk = checkXongKhi(planXk, ['T1', 'T2', 'T3']);
assert.equal(xk.length, 1);
assert.match(xk[0], /^T3: /);
// rào ~~~~ chứa heading `##` và cặp ``` lồng bên trong; "Xong khi" nằm sau khối
const planTilde = '# Plan\n\n### T1: A\n~~~~markdown\n## heading giả\n```\nlồng\n```\n### T9: giả\n~~~~\nXong khi: `x`\n\n### T2: B\n````\nXong khi: giả\n````\n';
assert.deepEqual(checkXongKhi(planTilde, ['T1']), []);
assert.match(checkXongKhi(planTilde, ['T1', 'T2'])[0], /^T2: /, 'rào dài hơn không đóng bởi rào ngắn');
assert.ok(checkIntent(INTENT_OK.replace('## Scope\nx', '~~~\n## Scope\n~~~')).some((e) => /thiếu heading khung `## Scope`/.test(e)), 'intent: rào ~~~');
// ca 7, 8, 9
const tmp3 = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-table3-'));
try {
  const at = (day, files) => {
    const d = path.join(tmp3, 'docs', 'artifact', `2026-11-0${day}-x`);
    fs.mkdirSync(d, { recursive: true });
    for (const [k, v] of Object.entries(files)) fs.writeFileSync(path.join(d, k), v);
    return d;
  };
  const noScopeMd = INTENT_OK.replace('## Scope\nx\n\n', '');
  const old = at(3, { 'intent.md': noScopeMd });
  const nw = at(4, { 'intent.md': noScopeMd });
  assert.deepEqual(reasonsFor(path.join(old, 'intent.md'), tmp3, Date.now()), []);
  assert.ok(reasonsFor(path.join(nw, 'intent.md'), tmp3, Date.now()).some((e) => /## Scope/.test(e)));
  const PLN = '# Plan\n\n### T1: A\nviệc\n';
  const PRG = '| ID | Task | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n| T1 | A | — | TODO |\n';
  const pOld = at(3, { 'plan.md': PLN, 'progress.md': PRG });
  const pNew = at(4, { 'plan.md': PLN, 'progress.md': PRG });
  assert.ok(!reasonsFor(path.join(pOld, 'plan.md'), tmp3, Date.now()).some((e) => /Xong khi/.test(e)));
  assert.ok(reasonsFor(path.join(pNew, 'plan.md'), tmp3, Date.now()).some((e) => /Xong khi/.test(e)));
  const blk = JSON.parse(execFileSync(process.execPath, [HOOK], { input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: path.join(nw, 'intent.md') } }), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: tmp3 } }));
  assert.equal(blk.decision, 'block');
  assert.match(blk.reason, /R-092/);
  assert.deepEqual(reasonsFor('docs/artifact/2026-11-04-khong/intent.md', tmp3, Date.now()), []);
  const lau = new Date(Date.now() - 3_600_000);
  fs.utimesSync(path.join(nw, 'intent.md'), lau, lau);
  assert.deepEqual(reasonsFor(path.join(nw, 'intent.md'), tmp3, Date.now()), []);
} finally {
  fs.rmSync(tmp3, { recursive: true, force: true });
}

console.log('✓ plan-table selftest');
