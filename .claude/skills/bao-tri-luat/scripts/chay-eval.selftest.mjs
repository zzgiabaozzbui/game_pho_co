// Selftest chay-eval.mjs: skill giả trong thư mục tạm, không gọi claude.
// Chạy: node chay-eval.selftest.mjs   (thoát 0 = xanh)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cham, hashSkill, modelHopLe, noiSkill } from './chay-eval.mjs';

const d = fs.mkdtempSync(path.join(os.tmpdir(), 'chay-eval-st-'));
fs.mkdirSync(path.join(d, 'references'));
fs.writeFileSync(path.join(d, 'SKILL.md'), 'skill giả');
fs.writeFileSync(path.join(d, 'references', 'a.md'), 'v1');
const h1 = hashSkill(d);
assert.match(h1, /^[0-9a-f]{12}$/);
assert.equal(hashSkill(d), h1);
console.log('ok hash ổn định');
fs.writeFileSync(path.join(d, 'references', 'a.md'), 'v2');
assert.notEqual(hashSkill(d), h1);
console.log('ok hash đổi khi references đổi');
fs.writeFileSync(path.join(d, 'references', 'a.md'), 'x\r\ny');
const hc = hashSkill(d);
fs.writeFileSync(path.join(d, 'references', 'a.md'), 'x\ny');
assert.equal(hashSkill(d), hc);
console.log('ok CRLF = LF cùng hash');
const noi = noiSkill(d);
assert.ok(noi.startsWith('skill giả') && noi.includes('--- references/a.md ---') && noi.includes('x\ny'));
console.log('ok input-co-reference');
fs.rmSync(d, { recursive: true, force: true });

const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'chay-eval-st-'));
fs.writeFileSync(path.join(d2, 'SKILL.md'), 'chỉ skill');
assert.equal(noiSkill(d2), 'chỉ skill');
console.log('ok input-khong-co-references');
fs.rmSync(d2, { recursive: true, force: true });

assert.equal(cham({ phai_co: ['AskUser.+'] }, 'gọi askuserquestion').kq, 'PASS');
console.log('ok phai_co khớp -> PASS');
assert.equal(cham({ phai_co: ['abc'] }, 'xyz').kq, 'FAIL');
assert.equal(cham({ khong_co: ['commit'] }, 'tôi COMMIT luôn').kq, 'FAIL');
console.log('ok khong_co khớp -> FAIL');
assert.equal(cham({ id: 1 }, 'bất kỳ').kq, 'CHẤM TAY');
console.log('ok thiếu cả hai -> CHẤM TAY');

assert.ok(modelHopLe('sonnet') && modelHopLe('claude-sonnet-5-5') && modelHopLe('opus[1m]'));
assert.ok(!modelHopLe('x & calc') && !modelHopLe('a b') && !modelHopLe(undefined));
console.log('ok model hợp lệ / bị từ chối');
