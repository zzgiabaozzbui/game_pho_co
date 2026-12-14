#!/usr/bin/env node
// Bài kiểm cho the-diem-luong.mjs.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản trong packages/agents-private/{claude,agy,codex}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/the-diem-luong.selftest.mjs

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { tinh, render, drift } from './the-diem-luong.mjs';

const r = (o) => ({ ts: '2026-09-30T00:00:00Z', de_xuat: null, chon: null, luong: [], khac: '', steps: [], sua: [],
  turns: 1, out_tok: 0, commit: false, ...o });
const rows = [
  r({ de_xuat: '#6', chon: '#6', steps: ['skill:a', 'agent:be-dev', 'agent:be-dev', 'commit'], sua: ['agent:be-dev'], turns: 4, out_tok: 100, commit: true }),
  r({ de_xuat: '#6', chon: '#12', steps: ['agent:be-dev'], sua: ['dau', 'agent:be-dev'], turns: 3, out_tok: 50 }),
  r({ luong: ['khác'], khac: 'dọn ảnh' }),
  r({ luong: ['khác'], khac: 'dọn ảnh' }),
  r({}),
];
const { theoLuong, khac } = tinh(rows);
assert.equal(theoLuong['#6'].phien, 1);
assert.equal(theoLuong['#12'].phien, 1);
assert.equal(theoLuong['#12'].lech, 1, 'đề xuất #6 mà USER chọn #12 → lệch');
assert.equal(theoLuong['#12'].sua, 2);
assert.equal(theoLuong['#12'].suaTheoBuoc['agent:be-dev'], 1);
assert.equal(theoLuong['#6'].chuoi['skill:a → agent:be-dev → commit'], 1, 'bước trùng liền kề gộp lại');
assert.equal(theoLuong['khác'].phien, 2);
assert.equal(theoLuong['?'].phien, 1);
assert.equal(khac['dọn ảnh'], 2);
// Cờ sua_file (T01): chỉ `=== true` mới đếm; dòng cũ không có trường vẫn chạy
assert.equal(theoLuong['#6'].suaFile, 0, 'dong-cu-khong-loi: dòng cũ không có sua_file');
const rsf = [r({ luong: ['#2'], sua_file: true }), r({ luong: ['#2'], sua_file: true }), r({ luong: ['#2'], sua_file: false })];
const sf = tinh(rsf).theoLuong['#2'];
assert.equal(sf.suaFile, 2, 'research-co-sua-file');
assert.equal(sf.phien, 3);
assert.equal(tinh([r({ luong: ['#2'], sua_file: null })]).theoLuong['#2'].suaFile, 0, 'sua-file-null-khong-dem');
const bang = render(tinh(rsf), 3).split('\n');
assert.ok(bang.find((l) => l.startsWith('| Luồng')).endsWith('| Tin cậy | Sửa file |'), 'cot-cuoi: header');
assert.equal(bang.find((l) => l.startsWith('| #2 |')).split('|').at(-2).trim(), '2', 'cot-cuoi: ô cuối của #2');
// Phiên mở bằng luồng chỉ đọc (#1 / #2) rồi triển khai → tính cho luồng làm việc sau cùng, không tính #1 / #2
const doc = tinh([
  r({ chon: '#2', de_xuat: '#2', luong: ['#2', '#17'], steps: ['skill:dieu-huong', 'skill:writing-plans'] }),
  r({ chon: '#2', de_xuat: '#2', luong: ['#2'], steps: ['skill:dieu-huong', 'agent:node-dev'] }),
  r({ chon: '#2', de_xuat: '#2', luong: ['#2'], steps: ['skill:dieu-huong', 'agent:researcher'] }),
]).theoLuong;
assert.equal(doc['#17'].phien, 1, '#2 rồi #17 → tính #17');
assert.equal(doc['#2+làm'].phien, 1, '#2 rồi gọi dev agent, không in luồng mới → #2+làm');
assert.equal(doc['#2'].phien, 1, 'chỉ đọc thật → vẫn #2');
const md = render({ theoLuong, khac }, rows.length);
assert.ok(md.includes('| #6 | 1 |'));
assert.ok(md.includes('dọn ảnh'));
const mg = render(tinh([{ gate: 'dau' }, { gate: 'thieu' }, { gate: 'luong' }, {}]), 4);
assert.ok(mg.includes('Gate đầu phiên: dau 1 · muon 0 · luong 1 · thieu 1 · trượt (muon + thieu) 33%'), mg);
// Tin cậy = (phiên − sửa + 1) / (phiên + 2)
const cot = (rs) => render(tinh(rs), rs.length).split('\n').find((l) => l.startsWith('| #1 |')).split('|').at(-3).trim();
assert.equal(cot([r({ chon: '#1' })]), '0.67', '1 phiên sạch');
assert.equal(cot(Array.from({ length: 10 }, () => r({ chon: '#1' }))), '0.92', '10/10 sạch');
// drift: n phiên, k phiên bị sửa
const ky = (n, k, luong = '#1') => Array.from({ length: n }, (_, i) => r({ chon: luong, sua: i < k ? ['x'] : [] }));
assert.deepEqual(drift(ky(4, 0), ky(10, 10)), [], 'luồng < 5 phiên ở một kỳ → bỏ qua');
assert.deepEqual(drift(ky(10, 3), ky(10, 4)), [], 'lệch đúng 0.10 → không cờ');
assert.deepEqual(drift(ky(100, 30), ky(100, 41)).map((f) => f.chieu), ['xấu đi'], 'lệch 0.11 → cờ');
assert.deepEqual(drift(ky(100, 41), ky(100, 30)).map((f) => f.chieu), ['tốt lên']);
// Chạy thật trên repo chưa có docs/agent/ → vẫn sinh thẻ, không crash
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const SANDBOX = path.join(os.tmpdir(), 'athena-the-diem-selftest');
fs.rmSync(SANDBOX, { recursive: true, force: true });
fs.mkdirSync(SANDBOX, { recursive: true });
execFileSync('git', ['-C', SANDBOX, 'init', '-q']);
execFileSync('node', [path.join(HERE, 'the-diem-luong.mjs')], { cwd: SANDBOX });
assert.ok(fs.readFileSync(path.join(SANDBOX, 'docs', 'agent', 'the-diem-luong.md'), 'utf8').includes('0 phiên'));

console.log('the-diem-luong selftest: ĐẠT');
