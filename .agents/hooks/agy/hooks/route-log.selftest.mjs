#!/usr/bin/env node
// Bài kiểm cho route-log.mjs — transcript giả, kiểm tóm tắt và việc ghi đè theo conv.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản trong packages/agents-private/{claude,agy,codex}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/route-log.selftest.mjs

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { summarize } from './route-log.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const SANDBOX = path.join(os.tmpdir(), 'athena-route-log-selftest');
const BI_MAT = 'glpat-ABCDEFGHIJ1234567890';

const L = (o) => JSON.stringify(o);
const user = (text) => L({ type: 'user', message: { content: text } });
const asst = (content, out = 10) => L({ type: 'assistant', message: { content, usage: { output_tokens: out } } });
const tool = (id, name, input) => ({ type: 'tool_use', id, name, input });
const ketQua = (id, text) => L({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: text }] } });

const raw = [
  user(`lỗi tính tổng đơn, token=${BI_MAT}`),
  asst([tool('q1', 'AskUserQuestion', { questions: [{ header: 'Luồng', question: 'Bạn cần sửa lỗi #123 tính tổng đơn?', options: [
    { label: 'Bugfix · #6 (Đề xuất)' }, { label: 'Auth / quyền · #12' }] }] })]),
  ketQua('q1', 'Your questions have been answered: "Bạn cần sửa lỗi #123 tính tổng đơn?"="Bugfix · #6 (Đề xuất)". You can now continue with these answers in mind.'),
  asst([tool('s1', 'Skill', { skill: 'systematic-debugging' })]),
  asst([tool('a1', 'Agent', { subagent_type: 'be-dev', prompt: 'bí mật không được ghi' })]),
  user('sai rồi, phải sửa ở service'),
  asst([{ type: 'text', text: `Luồng: khác — dọn cấu hình ${BI_MAT}` }]),
  asst([tool('b1', 'Bash', { command: 'git commit -m "fix"' })], 5),
].join('\n');

const s = summarize(raw);
assert.equal(s.de_xuat, '#6');
assert.equal(s.chon, '#6');
assert.deepEqual(s.luong, ['khác']);
assert.deepEqual(s.steps, ['skill:systematic-debugging', 'agent:be-dev', 'commit']);
assert.deepEqual(s.sua, ['agent:be-dev']);
assert.equal(s.turns, 2);
assert.equal(s.out_tok, 45);
assert.equal(s.commit, true);

// Tóm tắt nén context giữa phiên không phải lượt USER
assert.equal(summarize([user('sửa lỗi'), user('This session is being continued from a previous conversation that ran out of context. sai rồi'), user('tiếp đi')].join(String.fromCharCode(10))).turns, 2, 'tóm tắt nén context không tăng turns');
assert.ok(!JSON.stringify(s).includes(BI_MAT), 'credential lọt vào tóm tắt');
assert.ok(!JSON.stringify(s).includes('tính tổng đơn'), 'lời chat lọt vào tóm tắt');

// Câu trả lời gõ tự do, không có #N
assert.equal(summarize([asst([tool('q', 'AskUserQuestion', { questions: [{ header: 'Luồng', question: 'Tra cứu lỗi #123?', options: [{ label: 'Tra cứu · #1 (Đề xuất)' }] }] })]),
  ketQua('q', 'Your questions have been answered: "Tra cứu lỗi #123?"="làm luôn đi". You can now continue.')].join('\n')).chon,
  'tu-do', 'số trong question không được tính');

// Gom câu hỏi: câu Luồng tìm theo nội dung (header), câu trả lời theo chuỗi `"<câu>"="…"` của đúng câu đó
const LUONG_Q = { header: 'Luồng', question: 'Chọn luồng?', options: [{ label: 'Code thường · #7 (Đề xuất)' }, { label: 'Auth / quyền · #12' }] };
const PHAM_VI = (...lb) => ({ header: 'Phạm vi', question: 'Phạm vi?', options: lb.map((label) => ({ label })) });
const gom = (qs, ketqua) => summarize([asst([tool('g', 'AskUserQuestion', { questions: qs })]),
  ketQua('g', `Your questions have been answered: ${ketqua}. You can now continue.`)].join('\n'));
const CAP_LUONG = '"Chọn luồng?"="Code thường · #7 (Đề xuất)"';
const KIEU = { header: 'Kiểu', question: 'Kiểu?', options: [{ label: 'Kiểu A' }] };
for (const [ten, qs, kq, chon] of [
  ['gom-luong-dau', [LUONG_Q, PHAM_VI('Chỉ module'), KIEU], `${CAP_LUONG}, "Phạm vi?"="Chỉ module", "Kiểu?"="Kiểu A"`, '#7'],
  ['gom-luong-giua', [PHAM_VI('Chỉ module'), LUONG_Q, KIEU], `"Phạm vi?"="Chỉ module", ${CAP_LUONG}, "Kiểu?"="Kiểu A"`, '#7'],
  ['cau-khac-co-so', [LUONG_Q, PHAM_VI('#11', 'Chỉ module')], `${CAP_LUONG}, "Phạm vi?"="#11"`, '#7'],
  ['gom-luong-cuoi', [PHAM_VI('Chỉ module'), LUONG_Q], `"Phạm vi?"="Chỉ module", ${CAP_LUONG}`, '#7'],
  ['luong-rong', [PHAM_VI('Chỉ module'), LUONG_Q], '"Phạm vi?"="Chỉ module", "Chọn luồng?"=""', 'tu-do'],
  ['thieu-cap-luong', [PHAM_VI('Chỉ module'), LUONG_Q], '"Phạm vi?"="Chỉ module"', 'tu-do'],
]) {
  const r = gom(qs, kq);
  assert.equal(r.de_xuat, '#7', `${ten}: de_xuat`);
  assert.equal(r.chon, chon, `${ten}: chon`);
}
const hai2 = summarize([
  asst([tool('g1', 'AskUserQuestion', { questions: [PHAM_VI('Chỉ module'), LUONG_Q] }), tool('g2', 'AskUserQuestion', { questions: [PHAM_VI('#11')] })]),
  ketQua('g1', `Your questions have been answered: "Phạm vi?"="Chỉ module", ${CAP_LUONG}. You can now continue.`),
  ketQua('g2', 'Your questions have been answered: "Phạm vi?"="#11". You can now continue.')].join('\n'));
assert.equal(hai2.chon, '#7', 'hai-lan-goi: chon theo câu trả lời Luồng');

// Gate đầu phiên: dau · muon · luong · thieu
const g = (...ls) => summarize(ls.join('\n')).gate;
assert.equal(s.gate, 'luong');
assert.equal(g(user('sửa lỗi'), asst([tool('r', 'Skill', { skill: 'dieu-huong' })]), asst([tool('x', 'Read', {})])), 'dau');
assert.equal(g(user('sửa lỗi'), asst([tool('x', 'Read', {})]), asst([tool('r', 'Skill', { skill: 'dieu-huong' })])), 'muon');
assert.equal(g(user('sửa lỗi'), asst([tool('x', 'Read', {})])), 'thieu');
assert.equal(g(user('<command-message>x</command-message>'), asst([tool('r', 'Skill', { skill: 'dieu-huong' })]), user('tiếp đi'), asst([tool('x', 'Bash', {})])), 'dau', 'phiên mở bằng lệnh slash');

// Chạy thật như hook: 2 lần Stop cùng phiên → vẫn đúng 1 dòng
fs.rmSync(SANDBOX, { recursive: true, force: true });
fs.mkdirSync(SANDBOX, { recursive: true });
execFileSync('git', ['-C', SANDBOX, 'init', '-q']);
const tr = path.join(SANDBOX, 'phien-1.jsonl');
fs.writeFileSync(tr, raw);
const env = { ...process.env, CLAUDE_PROJECT_DIR: SANDBOX };
const input = JSON.stringify({ session_id: 'phien-1', transcript_path: tr });
for (let i = 0; i < 2; i++) execFileSync('node', [path.join(HERE, 'route-log.mjs')], { env, input });
const dir = path.join(SANDBOX, 'docs', 'agent', 'route-log');
const rows = fs.readdirSync(dir).flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean));
assert.equal(rows.length, 1, 'Stop hai lần phải ghi đè, không nhân dòng');
assert.equal(JSON.parse(rows[0]).conv, 'phien-1');

// ── Antigravity: transcript khác định dạng (mẫu dựng theo transcript thật 2026-10-09, không nội dung thật) ──
// Lời gọi tool không có id, giá trị args là chuỗi JSON, kết quả là dòng GENERIC theo thứ tự lời gọi.
const BS = String.fromCharCode(92);
const A = (type, x = {}) => L({ step_index: 0, source: type === 'USER_INPUT' ? 'USER_EXPLICIT' : 'MODEL', type, status: 'DONE', ...x });
const goi = (tcs, x = {}) => A('PLANNER_RESPONSE', { ...x, tool_calls: tcs.map(([name, args]) => ({ name,
  args: Object.fromEntries(Object.entries(args).map(([k, v]) => [k, JSON.stringify(v)])) })) });
const kq = (content) => A('GENERIC', { content });
const uAgy = (t) => A('USER_INPUT', { content: `<USER_REQUEST>\n${t}\n</USER_REQUEST>\n<ADDITIONAL_METADATA>x</ADDITIONAL_METADATA>` });
const skillAgy = (ten) => ['view_file', { AbsolutePath: ['c:', 'repo', '.agents', 'skills', ten, 'SKILL.md'].join(BS) }];

const rawAgy = [
  uAgy(`lỗi tính tổng đơn, token=${BI_MAT}`),
  A('EPHEMERAL_MESSAGE', { content: 'nhắc đầu phiên' }),
  goi([skillAgy('dieu-huong')]), kq('thân skill'),
  goi([
    ['ask_question', { questions: [{ question: 'Sửa lỗi #123?', options: ['Bugfix · #6 (Đề xuất)', 'Auth / quyền · #12'], is_multi_select: false }] }],
    ['ask_question', { questions: [{ question: 'Khác?', options: ['Có · #9', 'Không'] }] }],
  ], { output_tokens: 10 }),
  kq('Created At: x\nCompleted At: y\nA1: Bugfix · #6 (Đề xuất)'),
  kq('Created At: x\r\nA1: Có · #9'), // cố ý thiếu `Completed At:` → ngoài khuôn KQ_HOI, bị loại (câu này không phải câu hỏi luồng)
  goi([skillAgy('systematic-debugging')], { content: 'Luồng: #6\nĐang sửa.', output_tokens: 20 }), kq('thân skill'),
  uAgy('sai rồi, phải sửa ở service'),
  goi([['run_command', { CommandLine: 'git commit -m "fix"' }]], { output_tokens: 5 }), kq('Exit code 0'),
].join('\n');

const sa = summarize(rawAgy);
assert.equal(sa.de_xuat, '#6');
assert.equal(sa.chon, '#6', 'câu trả lời lấy từ GENERIC của đúng lời gọi ask_question luồng');
assert.deepEqual(sa.luong, ['#6']);
assert.deepEqual(sa.steps, ['skill:dieu-huong', 'skill:systematic-debugging', 'commit']);
assert.deepEqual(sa.sua, ['skill:systematic-debugging']);
assert.equal(sa.turns, 2);
assert.equal(sa.out_tok, 35);
assert.equal(sa.commit, true);
assert.equal(sa.gate, 'dau');
assert.ok(!JSON.stringify(sa).includes(BI_MAT), 'credential lọt vào tóm tắt (agy)');
assert.ok(!JSON.stringify(sa).includes('tính tổng đơn'), 'lời chat lọt vào tóm tắt (agy)');

// Câu hỏi luồng không đứng đầu → đọc đúng dòng A<i>; gõ tự do → tu-do
const hai = (tl) => summarize([goi([['ask_question', { questions: [
  { question: 'Phạm vi?', options: ['a', 'b'] }, { question: 'Luồng?', options: ['(Recommended) Tra cứu · #1 — đọc', 'Research nhiều file · #2 — đào sâu'] }] }]]),
kq(`Created At: x\nCompleted At: y\nA1: a\nA2: ${tl}`)].join('\n')).chon;
assert.equal(hai('Research nhiều file · #2 — đào sâu'), '#2', 'nhãn agy thật: (Recommended) đầu, mô tả sau —');
assert.equal(hai('làm luôn đi #3'), 'tu-do');

// agy-cau-khac-co-so: câu ngữ cảnh nhãn #N không có nhãn đề xuất đứng trước câu Luồng
const agyCtx = summarize([goi([['ask_question', { questions: [
  { question: 'Issue?', options: ['PR · #11', 'Issue · #12'] }, { question: 'Luồng?', options: ['(Recommended) Tra cứu · #1 — đọc', 'Research nhiều file · #2 — đào sâu'] }] }]]),
kq('Created At: x\nCompleted At: y\nA1: PR · #11\nA2: Research nhiều file · #2 — đào sâu')].join('\n'));
assert.equal(agyCtx.de_xuat, '#1', 'agy-cau-khac-co-so: de_xuat');
assert.equal(agyCtx.chon, '#2', 'agy-cau-khac-co-so: chon theo câu Luồng');

// Gom ask_question 3 câu: câu Luồng ở chỉ số 0 / 1 → đọc đúng dòng A<i>; câu trả lời rỗng → tu-do; câu thiếu options không ném
const AGY_L = { question: 'Luồng?', options: ['(Recommended) Tra cứu · #1 — đọc', 'Research nhiều file · #2 — đào sâu'] };
const AGY_P = { question: 'Phạm vi?', options: ['a', 'b'] };
const AGY_K = { question: 'Kiểu?', options: ['x', 'y'] };
const agyGom = (qs, ...ans) => summarize([goi([['ask_question', { questions: qs }]]),
  kq(['Created At: x', 'Completed At: y', ...ans.map((a, i) => `A${i + 1}: ${a}`)].join('\n'))].join('\n'));
for (const [ten, qs, ans, chon] of [
  ['agy-gom-luong-dau', [AGY_L, AGY_P, AGY_K], [AGY_L.options[1], 'a', 'x'], '#2'],
  ['agy-gom-luong-giua', [AGY_P, AGY_L, AGY_K], ['a', AGY_L.options[1], 'x'], '#2'],
  ['agy-luong-rong', [AGY_P, AGY_L, AGY_K], ['a', '', 'x'], 'tu-do'],
]) {
  const r = agyGom(qs, ...ans);
  assert.equal(r.de_xuat, '#1', `${ten}: de_xuat`);
  assert.equal(r.chon, chon, `${ten}: chon`);
}
assert.doesNotThrow(() => summarize(goi([['ask_question', { questions: [{ header: 'Luồng', question: 'Luồng?' }] }]])), 'agy-luong-khong-options');

// KQ_HOI tuyến tính: đáp án có chuỗi dấu cách dài rồi chữ (khớp thất bại ở đuôi) — đuôi `\s*$` cũ mất ~8 s ở 80k
{
  const t0 = Date.now();
  summarize([goi([['ask_question', { questions: [{ question: 'Q?', options: ['A · #1 (Đề xuất)', 'B · #2'] }] }]]),
    kq(`Created At: x\nCompleted At: y\nA1: x${' '.repeat(200000)}y\nthêm`)].join('\n'));
  assert.ok(Date.now() - t0 < 1000, `KQ_HOI chậm: ${Date.now() - t0} ms`);
}

// Chạy thật như hook: file luôn tên transcript.jsonl → khoá theo conversationId
const trAgy = path.join(SANDBOX, 'agy', 'transcript.jsonl');
fs.mkdirSync(path.dirname(trAgy), { recursive: true });
fs.writeFileSync(trAgy, rawAgy);
const inAgy = JSON.stringify({ conversationId: 'agy-1', transcriptPath: trAgy, executionNum: 1 });
for (let i = 0; i < 2; i++) execFileSync('node', [path.join(HERE, 'route-log.mjs')], { env, input: inAgy });
const rows2 = fs.readdirSync(dir).flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean)).map((l) => JSON.parse(l));
assert.deepEqual(rows2.map((r) => r.conv).sort(), ['agy-1', 'phien-1'], 'agy ghi một dòng theo conversationId');

// ── Codex: rollout `response_item` (fixture tổng hợp, không nội dung thật) ──
const CR = (payload) => L({ type: 'response_item', payload });
const cMsg = (role, kind, text) => CR({ type: 'message', role, content: [{ type: kind, text }] });
const cExec = (cmd) => CR({ type: 'custom_tool_call', name: 'exec', input: `await tools.exec_command({cmd:${JSON.stringify(cmd)}})` });
const rawCodex = [
  L({ type: 'session_meta', payload: { id: 'x' } }),
  cMsg('developer', 'input_text', 'chỉ dẫn hệ thống'),
  cMsg('user', 'input_text', '# AGENTS.md instructions for repo\nnội dung tiêm'),
  cMsg('user', 'input_text', 'sửa lỗi tính tổng'),
  cExec(['Get-Content', "'C:", 'x', 'skills', 'dieu-huong', "SKILL.md'"].join(BS)),
  cMsg('assistant', 'output_text', 'Luồng: #17\nĐang xử lý.'),
  CR({ type: 'function_call', name: 'request_user_input_async', arguments: JSON.stringify({ questions: [{ title: 'Luồng?', options: ['Sửa lỗi · #17 (Đề xuất)', 'Tra cứu · #1'] }] }) }),
  cMsg('user', 'input_text', 'sai rồi, làm lại'),
  cExec('git commit -m "fix"'),
].join('\n');
const sc = summarize(rawCodex);
assert.equal(sc.gate, 'dau', 'codex: exec đọc SKILL.md điều hướng đầu tiên');
assert.ok(sc.steps.includes('skill:dieu-huong'), 'codex: bước skill từ đường dẫn SKILL.md');
assert.equal(sc.commit, true, 'codex: git commit');
assert.ok(sc.steps.includes('commit'));
assert.deepEqual(sc.luong, ['#17']);
assert.equal(sc.de_xuat, '#17', 'codex: đề xuất từ request_user_input_async');
assert.equal(sc.turns, 2, 'codex: tin user AGENTS.md không tăng turns');
assert.deepEqual(sc.sua, ['skill:dieu-huong']);
assert.equal(sc.chon, null);
assert.equal(sc.out_tok, 0);

// PII trong ô "khác": dãy số dài và email bị che
{
  const k = summarize(asst([{ type: 'text', text: 'Luồng: khác — gọi 012345678901 hoặc an@example.com' }])).khac;
  assert.ok(!k.includes('012345678901') && !k.includes('an@example.com'), 'PII lọt vào khac');
}

// Cờ sua_file: phiên có ghi file trong repo, ngoài docs/artifact/ và docs/agent/
{
  const BS = String.fromCharCode(92);
  const sf = (...tools) => summarize(tools.map((t, i) => asst([tool(`e${i}`, ...t)])).join('\n'), '/r').sua_file;
  assert.equal(sf(['Edit', { file_path: 'packages/x/a.md' }]), true, 'sua-file-ngoai-hien-vat');
  assert.equal(sf(['Write', { file_path: 'docs/artifact/t/intent.md' }], ['Edit', { file_path: 'docs/agent/x.jsonl' }]), false, 'sua-file-chi-hien-vat');
  assert.equal(sf(['Edit', { file_path: `${BS}r${BS}packages${BS}x${BS}a.md` }]), true, 'sua-file-duong-dan-tuyet-doi');
  assert.equal(sf(['Edit', { file_path: '/r/docs/agent/x.jsonl' }]), false, 'sua-file-tuyet-doi-hien-vat');
  assert.equal(sf(['Write', { file_path: '/tmp/scratch/x.md' }]), false, 'sua-file-ngoai-repo');
  assert.equal(sf(['NotebookEdit', { notebook_path: 'packages/x/a.ipynb' }]), true, 'sua-file-notebook');
  assert.equal(sf(['Edit', {}]), false, 'sua-file-thieu-duong-dan');
  assert.equal(summarize(asst([tool('e', 'Edit', { file_path: '/r/a.md' })])).sua_file, false, 'repo rỗng bỏ đường dẫn tuyệt đối');
  assert.equal(summarize(rawCodex).sua_file, null, 'codex: chưa đo');
}

console.log('route-log selftest: ĐẠT');
