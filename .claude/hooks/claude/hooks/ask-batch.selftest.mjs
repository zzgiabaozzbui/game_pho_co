#!/usr/bin/env node
// Bài kiểm cho ask-batch.mjs — transcript giả, kiểm khi nào chặn, khi nào im.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản trong packages/agents-private/{claude,agy,codex}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/ask-batch.selftest.mjs

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { asksChoice, shouldBlock, scan, REASON } from './ask-batch.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

const L = (o) => JSON.stringify(o);
const user = (text) => L({ type: 'user', message: { content: text } });
const asst = (content) => L({ type: 'assistant', message: { content } });
const text = (t) => ({ type: 'text', text: t });
const ask = { type: 'tool_use', id: 'q1', name: 'AskUserQuestion', input: { questions: [] } };
const ketQua = L({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'q1', content: 'answered' }] } });

const ABC = 'Tôi đề xuất:\n- **A.** Áp cho cả 5 đường.\n- **B.** Chỉ sửa hai service.\n- **C.** Để nguyên.\n\nBạn chọn A, B hay C?';

// asksChoice
assert.equal(asksChoice(ABC), true, 'danh sách A/B/C + "chọn"');
assert.equal(asksChoice('Bạn chọn A hay B?'), true, '"chọn" không cần danh sách');
assert.equal(asksChoice('Phương án:\nA. một\nB. hai\n\nĐi hướng nào?'), true, 'danh sách A./B. + câu hỏi');
assert.equal(asksChoice('Sau khi duyệt:\n1. ghi file\n2. chạy test\n\nTôi ghi file được chưa?'), false, 'câu có/không, danh sách số');
assert.equal(asksChoice('Xong. Luồng gồm 4 bước.\n\nVẽ sơ đồ?'), false, 'ngoại lệ R-131');
assert.equal(asksChoice('Bạn chọn A hay B?\n\nĐã sửa xong, test xanh.'), true, 'câu hỏi trong 3 dòng cuối');
assert.equal(asksChoice('Bạn chọn A hay B?\na\nb\nc\nd\ne\nf\ng\nĐã xong.'), false, 'câu hỏi xa cuối → không phải kết lượt');
assert.equal(asksChoice('Chọn cách nào?\nA. một\nB. hai\nC. ba'), true, 'câu hỏi trước danh sách');
assert.equal(asksChoice('Phương án:\n- **A.** a\n- **B.** b\n- **C.** c\n- **D.** d\n\nĐi hướng nào?'), true, 'danh sách 4 mục');
assert.equal(asksChoice('Tôi đã chọn phương án 2 vì rẻ hơn. Bạn đồng ý không?'), false, '"chọn" trong câu có/không');
assert.equal(asksChoice('Bạn chọn nhánh nào: main hay tạo mới?'), true, '"chọn … nào"');
assert.equal(asksChoice('```\nchọn A hay B?\n```\nĐã xong.'), false, 'bỏ qua khối code');
assert.equal(asksChoice('Đã sửa lỗi chọn ngày.'), false, 'không có dấu hỏi');

// shouldBlock
assert.equal(shouldBlock([user('sửa luồng duyệt'), asst([text(ABC)])].join('\n')), true, 'kết bằng A/B/C viết chữ');
assert.equal(shouldBlock([user('sửa luồng duyệt'), asst([text('Gom câu hỏi.')]), asst([ask]), ketQua,
  asst([text(ABC)])].join('\n')), false, 'lượt đã gọi AskUserQuestion → im');
assert.equal(shouldBlock([user('x'), asst([ask]), ketQua, user('tiếp đi'), asst([text(ABC)])].join('\n')), true,
  'AskUserQuestion ở lượt trước không tính');
assert.equal(shouldBlock([user('x'), asst([text('Đã xong.')])].join('\n')), false, 'không hỏi → im');
assert.equal(shouldBlock('rác\n{không phải json'), false, 'transcript hỏng → im');

// Tóm tắt nén context không phải lượt USER mới: không reset trạng thái đã hỏi
assert.equal(shouldBlock([user('x'), asst([ask]), ketQua, user('This session is being continued from a previous conversation that ran out of context.'), asst([text(ABC)])].join(String.fromCharCode(10))), false, 'tóm tắt nén context không reset asked');
assert.equal(scan([user('sửa luồng'), user('This session is being continued from a previous conversation that ran out of context.')].join(String.fromCharCode(10))).turns, 1, 'tóm tắt nén context không tăng turns');

// Antigravity — schema theo route-log.mjs (USER_INPUT · PLANNER_RESPONSE + tool_calls · GENERIC)
const uAgy = (t) => L({ type: 'USER_INPUT', content: `<USER_REQUEST>\n${t}\n</USER_REQUEST>` });
const pAgy = (content, tcs = []) => L({ type: 'PLANNER_RESPONSE', content, tool_calls: tcs.map((name) => ({ name, args: {} })) });
const gAgy = L({ type: 'GENERIC', content: 'A1: x' });
assert.equal(shouldBlock([uAgy('sửa luồng duyệt'), pAgy(ABC)].join('\n')), true, 'agy: kết bằng A/B/C viết chữ');
assert.equal(shouldBlock([uAgy('sửa luồng duyệt'), pAgy('', ['ask_question']), gAgy, pAgy(ABC)].join('\n')), false,
  'agy: lượt đã gọi ask_question → im');
assert.equal(shouldBlock([uAgy('x'), pAgy('', ['ask_question']), gAgy, uAgy('tiếp đi'), pAgy(ABC)].join('\n')), true,
  'agy: ask_question ở lượt trước không tính');
assert.equal(shouldBlock([uAgy('x'), pAgy('Đã xong.')].join('\n')), false, 'agy: không hỏi → im');

// Codex — rollout: session_meta · response_item message/function_call (fixture tổng hợp)
const cx = (p) => L({ type: 'response_item', payload: p });
const mCx = (role, t) => cx({ type: 'message', role, content: [{ type: role === 'assistant' ? 'output_text' : 'input_text', text: t }] });
const metaCx = L({ type: 'session_meta', payload: { id: 'x' } });
const agentsCx = mCx('user', '# AGENTS.md instructions for x');
const askCx = cx({ type: 'function_call', name: 'request_user_input_async', arguments: '{}' });
assert.equal(shouldBlock([metaCx, agentsCx, mCx('user', 'sửa luồng duyệt'), mCx('assistant', 'Bạn chọn A hay B?')].join(String.fromCharCode(10))), true,
  'codex: kết bằng câu hỏi chọn viết chữ');
assert.equal(shouldBlock([metaCx, agentsCx, mCx('user', 'sửa luồng duyệt'), askCx, mCx('assistant', 'Bạn chọn A hay B?')].join(String.fromCharCode(10))), false,
  'codex: lượt đã gọi request_user_input_async → im');
assert.equal(scan([metaCx, agentsCx, mCx('assistant', 'Bạn chọn A hay B?')].join(String.fromCharCode(10))).turns, 0, 'codex: AGENTS.md không tính lượt người');
assert.equal(scan([metaCx, agentsCx, mCx('user', 'sửa luồng duyệt'), mCx('assistant', 'ok'), mCx('user', 'tiếp đi')].join(String.fromCharCode(10))).turns, 2, 'codex: hai lượt người');
assert.match(REASON, /request_user_input_async/, 'REASON nhắc tool hỏi của Codex');

// main(): output theo harness, guard chống lặp, trần cứng một lần mỗi lượt USER
const SANDBOX = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-ask-batch-selftest-'));
const chay = (payload) => spawnSync(process.execPath, [path.join(HERE, 'ask-batch.mjs')], {
  input: JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, ATHENA_ASK_BATCH_DIR: SANDBOX } }).stdout;
const ghi = (ten, dong) => { const f = path.join(SANDBOX, ten); fs.writeFileSync(f, dong.join('\n')); return f; };
const trC = ghi('c.jsonl', [user('x'), asst([text(ABC)])]);
const trA = ghi('transcript.jsonl', [uAgy('x'), pAgy(ABC)]);
const trX = ghi('rollout-x.jsonl', [metaCx, agentsCx, mCx('user', 'x'), mCx('assistant', ABC)]);
try {
  const outX = JSON.parse(chay({ session_id: 'x1', transcript_path: trX, stop_hook_active: false }));
  assert.equal(outX.decision, 'block', 'Codex → block (không phải continue)');
  assert.ok(outX.reason, 'Codex: có reason');
  assert.equal(chay({ session_id: 'x1', transcript_path: trX, stop_hook_active: false }), '', 'Codex: trần cứng lượt này → im');
  assert.equal(chay({ session_id: 'x2', transcript_path: trX, stop_hook_active: true }), '', 'Codex: stop_hook_active → im');
  assert.equal(JSON.parse(chay({ session_id: 's1', transcript_path: trC })).decision, 'block', 'Claude → block');
  assert.equal(chay({ session_id: 's1', transcript_path: trC }), '', 'trần cứng: lượt này đã chặn → im');
  assert.equal(chay({ session_id: 's2', transcript_path: trC, stop_hook_active: true }), '', 'stop_hook_active → im');
  assert.equal(JSON.parse(chay({ conversationId: 'c1', transcriptPath: trA, executionNum: 1 })).decision, 'continue',
    'agy (camelCase) → continue');
  assert.equal(JSON.parse(chay({ conversationId: 'c2', transcriptPath: trA, executionNum: 7 })).decision, 'continue',
    'agy: executionNum cộng dồn không làm hook im');
  assert.equal(chay({ conversationId: 'c1', transcriptPath: trA, executionNum: 1 }), '',
    'agy: executionNum không tăng → trần cứng vẫn chặn lặp');
  fs.appendFileSync(trA, '\n' + [uAgy('tiếp'), pAgy(ABC)].join('\n'));
  assert.equal(JSON.parse(chay({ conversationId: 'c1', transcriptPath: trA, executionNum: 1 })).decision, 'continue',
    'lượt USER mới → chặn lại được');
} finally { fs.rmSync(SANDBOX, { recursive: true, force: true }); }

console.log('ask-batch selftest: PASS');
