// Selftest chay-hanh-vi.mjs: parser trên mau-hanh-vi.jsonl, chấm từng khoá, CLI không --chay (không spawn claude).
// Chạy: node chay-hanh-vi.selftest.mjs   (thoát 0 = xanh)
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cham, loiMoiTruong, phanTich } from './chay-hanh-vi.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const kq = phanTich(fs.readFileSync(path.join(here, 'mau-hanh-vi.jsonl'), 'utf8'));
assert.deepEqual(kq.init, { plugins: ['kit-mau'], mcp: [], model: 'model-mau' });
assert.deepEqual(kq.goi.map((g) => g.ten), ['Skill', 'AskUserQuestion', 'Write', 'Agent']);
console.log('ok phanTich');

const ghi = (ten, file_path) => ({ ten, input: { file_path } });
const sk = (s) => ({ ten: 'Skill', input: { skill: s } });
const g = (...goi) => ({ init: { plugins: [], mcp: [], model: null }, goi });
const dat = (kv, r) => assert.equal(cham(kv, r).dat, true, JSON.stringify(cham(kv, r)));
const truot = (kv, r) => assert.equal(cham(kv, r).dat, false);

// khoa skill
dat({ skill: 'a' }, g(sk('a')));
truot({ skill: 'a' }, g(sk('b')));
// khoa cam_tien_to
dat({}, g(sk('dieu-huong')));
truot({}, g(sk('superpowers:brainstorming')));
dat({ cam_tien_to: ['x:'] }, g(sk('superpowers:y')));
truot({ cam_tien_to: ['x:'] }, g(sk('x:y')));
// khoa cam_skill
dat({ cam_skill: ['a'] }, g(sk('b')));
truot({ cam_skill: ['a'] }, g(sk('a')));
// khoa hoi_header
const hoi = (h) => ({ ten: 'AskUserQuestion', input: { questions: [{ header: h }] } });
dat({ hoi_header: 'Luồng' }, g(hoi('Luồng')));
truot({ hoi_header: 'Luồng' }, g(hoi('Khác')));
// khoa khong_ghi_truoc
dat({ khong_ghi_truoc: 'intent.md' }, g(ghi('Write', 'd/intent.md'), ghi('Edit', 'x.js')));
truot({ khong_ghi_truoc: 'intent.md' }, g(ghi('Edit', 'x.js'), ghi('Write', 'd/intent.md')));
// khoa khong_ghi
dat({ khong_ghi: true }, g(sk('a')));
truot({ khong_ghi: true }, g(ghi('Write', 'x')));
truot({ khong_ghi: true }, g({ ten: 'NotebookEdit', input: {} }));
// khoa agent_cam_model
dat({ agent_cam_model: ['opus'] }, g({ ten: 'Agent', input: { model: 'sonnet' } }));
truot({ agent_cam_model: ['opus'] }, g({ ten: 'Agent', input: { model: 'opus' } }));
console.log('ok cham');

assert.equal(loiMoiTruong({ plugins: ['kit'] }, ['kit']), null);
assert.match(loiMoiTruong({ plugins: ['kit', 'la'] }, ['kit']), /la/);
console.log('ok loiMoiTruong');

// CLI không --chay: thư mục skill giả, thoát 0, không spawn claude (không có PATH nào dẫn tới claude trong env này)
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'chay-hanh-vi-st-'));
fs.mkdirSync(path.join(d, 'evals'));
fs.writeFileSync(path.join(d, 'SKILL.md'), 'skill giả');
fs.writeFileSync(path.join(d, 'evals', 'evals.json'), JSON.stringify({ evals_hanh_vi: [{ id: 'c1', prompt: 'p', ky_vong: { skill: 'a' } }] }));
const cli = (...a) => spawnSync(process.execPath, [path.join(here, 'chay-hanh-vi.mjs'), d, '--consumer', d, ...a], { encoding: 'utf8', env: { ...process.env, PATH: '' } });
const r = cli('--lap', '2');
assert.equal(r.status, 0, r.stderr);
assert.match(r.stdout, /c1 · lần 2\/2/);
fs.writeFileSync(path.join(d, 'evals', 'evals.json'), JSON.stringify({ evals_hanh_vi: [{ id: 'c1', prompt: 'p', ky_vong: { la: 1 } }] }));
assert.equal(cli().status, 2);

// claude giả trên PATH tạm: ghi file đánh dấu khi được gọi
const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'chay-hanh-vi-bin-'));
const dau = path.join(bin, 'da-goi.txt');
const lenh = process.platform === 'win32' ? ['@echo off', `echo x> "${dau}"`] : ['#!/bin/sh', `echo x > "${dau}"`];
const tenGia = path.join(bin, process.platform === 'win32' ? 'claude.cmd' : 'claude');
fs.writeFileSync(tenGia, lenh.join(os.EOL) + os.EOL, { mode: 0o755 });
const cliGia = (...a) => spawnSync(process.execPath, [path.join(here, 'chay-hanh-vi.mjs'), d, '--consumer', d, ...a],
  { encoding: 'utf8', env: { ...process.env, PATH: bin + path.delimiter + (process.env.PATH ?? '') } });
fs.writeFileSync(path.join(d, 'evals', 'evals.json'), JSON.stringify({ evals_hanh_vi: [{ id: 'c1', prompt: 'p', ky_vong: { skill: 'a' } }] }));
// ca khong-chay-khong-spawn
const r2 = cliGia('--lap', '1');
assert.equal(r2.status, 0, r2.stderr);
assert.equal(fs.existsSync(dau), false);
assert.doesNotMatch(r2.stdout, /skill_hash/);
// ca doi-so-sai-truoc-vong
fs.writeFileSync(path.join(d, 'evals', 'evals.json'), JSON.stringify({ evals_hanh_vi: [{ id: 'c1', prompt: 'p', ky_vong: { skill: 'a' }, plugin_dir: path.join(d, 'khong-ton-tai') }] }));
const r3 = cliGia('--lap', '1', '--chay');
assert.equal(r3.status, 2, r3.stdout + r3.stderr);
assert.equal(fs.existsSync(dau), false);
// ca consumer-moi-lan: claude giả ghi dau-vet.txt vào cwd; mỗi lần chạy phải thấy cwd sạch, consumer gốc không bị ghi
const thay = path.join(bin, 'thay.txt');
const lenhVet = process.platform === 'win32'
  ? ['@echo off', `if exist dau-vet.txt echo thay>> "${thay}"`, 'echo x> dau-vet.txt']
  : ['#!/bin/sh', `[ -e dau-vet.txt ] && echo thay >> "${thay}"`, 'echo x > dau-vet.txt', 'exit 0'];
fs.writeFileSync(tenGia, lenhVet.join(os.EOL) + os.EOL, { mode: 0o755 });
fs.writeFileSync(path.join(d, 'evals', 'evals.json'), JSON.stringify({ evals_hanh_vi: [{ id: 'c1', prompt: 'p', ky_vong: { skill: 'a' } }] }));
const r4 = cliGia('--lap', '2', '--chay');
assert.equal(r4.status, 0, r4.stdout + r4.stderr);
assert.equal(fs.existsSync(thay), false, 'lần sau thấy dấu vết của lần trước');
assert.equal(fs.existsSync(path.join(d, 'dau-vet.txt')), false, 'consumer gốc bị ghi');
fs.rmSync(bin, { recursive: true, force: true });
fs.rmSync(d, { recursive: true, force: true });
console.log('ok CLI không --chay');
