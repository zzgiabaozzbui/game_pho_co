#!/usr/bin/env node
// Bài kiểm cho skill-log.mjs: dòng log không mang credential trong `args` (R-172 bắt commit file log).
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản hooks/ trong agents-private/{claude,agy} GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/skill-log.selftest.mjs

import assert from 'node:assert/strict';
import { rowOf } from './skill-log.mjs';

const V = 'Sup3rSecret99'; // giá trị bịa
const now = new Date('2026-11-01T00:00:00.000Z');

// skill-log-redact
const r = rowOf({ tool_input: { args: `DB_PASSWORD=${V} chạy lại` } }, 'x', now);
assert.ok(!r.includes(V), 'args phải được che credential');
assert.ok(JSON.parse(r).args.includes('ĐÃ CẮT'), 'args phải có dấu đã cắt');

// skill-log-thuong
assert.deepEqual(JSON.parse(rowOf({ tool_input: { args: 'app/fe' } }, 'dieu-huong', now)),
  { t: '2026-11-01T00:00:00.000Z', skill: 'dieu-huong', args: 'app/fe' });

// skill-log-pii
const p = JSON.parse(rowOf({ tool_input: { args: `cho 012345678901 và an@example.com năm 2026` } }, 'x', now)).args;
assert.ok(!p.includes('012345678901') && !p.includes('an@example.com'), 'số dài và email phải bị che');
assert.ok(p.includes('[ĐÃ CẮT:SO]') && p.includes('[ĐÃ CẮT:EMAIL]'), 'phải có dấu đã cắt');
assert.ok(p.includes('2026'), 'dãy 4 số không bị che');

// skill-log-khong-args
assert.equal(JSON.parse(rowOf({ tool_input: { args: 5 } }, 'x', now)).args, '');
assert.equal(JSON.parse(rowOf({}, 'x', now)).args, '');

console.log('skill-log selftest OK');
