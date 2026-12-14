#!/usr/bin/env node
// Bài kiểm cho signals.mjs — lọc lượt người thật và bộ đọc transcript Codex (fixture tổng hợp).
//
// ⚠️  BẢN SAO ĐỒNG BỘ — file này tồn tại 3 bản GIỐNG HỆT TỪNG BYTE:
//     packages/agents-private/{claude,agy,codex}/hooks/
//     SỬA MỘT BẢN PHẢI SỬA HAI BẢN KIA. Kiểm: `diff -rq packages/agents-private/claude/hooks packages/agents-private/agy/hooks` và vòng `cmp` ở `CLAUDE.md` cho bản `codex`.
//
//   node hooks/signals.selftest.mjs

import assert from 'node:assert/strict';
import { redactPii, isRealUserTurn, isCodexRollout, codexEvents, skillFromCmd, luongIndex, answerFor, agyAnswer } from './signals.mjs';

// isRealUserTurn
assert.equal(isRealUserTurn('# AGENTS.md instructions\nx'), false, 'AGENTS.md Codex tiêm');
assert.equal(isRealUserTurn('<environment_context>x</environment_context>'), false, 'environment_context');
assert.equal(isRealUserTurn('Sửa lại giúp tôi'), true, 'lời người thật');
assert.equal(isRealUserTurn('This session is being continued from a previous conversation that ran out of context. sai rồi'), false, 'tóm tắt nén context');
assert.equal(isRealUserTurn('Background (from the session that started this one):\nđừng sửa'), false, 'brief phiên phụ');
assert.equal(isRealUserTurn('\n<in-app-browser-context source="x">thiếu</in-app-browser-context>'), false, 'ngữ cảnh trình duyệt có xuống dòng đầu');
assert.equal(isRealUserTurn('\n\n<pasted_content id="a">sai rồi</pasted_content>'), true, 'tin USER chỉ dán, có xuống dòng đầu');
const BC = '<in-app-browser-context source="x">\nthiếu\n</in-app-browser-context>';
assert.equal(isRealUserTurn(BC + '\n\n## My request:\nSai rồi'), true, 'khối ngữ cảnh + lời USER');
assert.equal(isRealUserTurn(BC), false, 'khối ngữ cảnh đứng một mình');
assert.equal(isRealUserTurn('\n' + BC + '\n\n## My request:\n'), false, 'khối + tiêu đề, không có lời');
assert.equal(isRealUserTurn('\nCaveat: x'), true, 'NOISE cũ khớp đầu chuỗi, không trimStart (như trước 43da826)');

// Fixture Codex tổng hợp
const L = (o) => JSON.stringify(o);
const msg = (role, type, t) => L({ type: 'response_item', payload: { type: 'message', role, content: [{ type, text: t }] } });
const BS = '\x5c';
const cmdSkill = `Get-Content 'C:${BS}x${BS}skills${BS}dieu-huong${BS}SKILL.md'`;
const exec = (cmd) => L({ type: 'response_item', payload: { type: 'custom_tool_call', name: 'exec', input: `await tools.exec_command({cmd:${JSON.stringify(cmd)},workdir:"."})` } });
const args = { questions: [{ title: 'Chọn?', options: [{ label: 'A (Đề xuất) #1' }, { label: 'B #2' }] }] };

const raw = [
  L({ type: 'session_meta', payload: { id: 'x' } }),
  msg('developer', 'input_text', 'hệ thống'),
  msg('user', 'input_text', '# AGENTS.md instructions for x'),
  msg('user', 'input_text', 'Sửa lại giúp tôi'),
  exec(cmdSkill),
  exec('git commit -m "x"'),
  L({ type: 'response_item', payload: { type: 'function_call', name: 'request_user_input_async', arguments: JSON.stringify(args) } }),
  'không phải json',
  msg('assistant', 'output_text', 'Xong.'),
].join('\n');

assert.equal(isCodexRollout(raw), true, 'dòng đầu session_meta');
assert.equal(isCodexRollout('\n\n' + raw), true, 'bỏ dòng rỗng đầu');
assert.equal(isCodexRollout(L({ type: 'user', message: { content: 'x' } }) + '\n' + raw), false, 'dòng đầu không phải session_meta');
assert.equal(isCodexRollout(''), false, 'rỗng');
assert.equal(isCodexRollout('không phải json'), false, 'dòng đầu hỏng');

const ev = codexEvents(raw);
assert.equal(ev.length, 6, 'bỏ session_meta, developer, dòng hỏng');
assert.deepEqual(ev[0], { k: 'user', text: '# AGENTS.md instructions for x' });
assert.deepEqual(ev[1], { k: 'user', text: 'Sửa lại giúp tôi' });
assert.equal(ev[2].k, 'call');
assert.equal(ev[2].name, 'exec');
assert.equal(ev[2].cmd, cmdSkill, 'bóc cmd bằng JSON.parse');
assert.equal(ev[3].cmd, 'git commit -m "x"');
assert.deepEqual(ev[4], { k: 'call', name: 'request_user_input_async', args, cmd: '' });
assert.deepEqual(ev[5], { k: 'assistant', text: 'Xong.' });
assert.equal(skillFromCmd(ev[2].cmd), 'dieu-huong');
assert.equal(skillFromCmd('cat /a/skills/foo-bar/skill.md'), 'foo-bar', 'dấu / và không phân biệt hoa thường');
assert.equal(skillFromCmd('git commit -m x'), null);

// Không bóc được cmd → lùi về cả input; arguments hỏng → {}
const lui = codexEvents([
  L({ type: 'session_meta', payload: {} }),
  L({ type: 'response_item', payload: { type: 'custom_tool_call', name: 'exec', input: 'ls -la' } }),
  L({ type: 'response_item', payload: { type: 'function_call', name: 'f', arguments: '{hỏng' } }),
].join('\n'));
assert.equal(lui[0].cmd, 'ls -la');
assert.deepEqual(lui[1].args, {});

// redactPii: số 9–12 chữ số và email bị che, số ngắn giữ nguyên
assert.equal(redactPii('a 012345678901 b an@example.com năm 2026'), 'a [ĐÃ CẮT:SO] b [ĐÃ CẮT:EMAIL] năm 2026');

// luongIndex: câu Luồng theo header, hoặc theo nhãn (Antigravity không có header)
const op = (...l) => l.map((label) => ({ label }));
assert.equal(luongIndex([{ header: 'Phạm vi', options: op('A') }, { header: 'Luồng', options: op('Code thường · #7 (Đề xuất)') }]), 1, 'header Luồng ở giữa');
assert.equal(luongIndex([{ header: 'Luồng' }, { header: 'Phạm vi' }, { header: 'Luồng' }]), 0, 'hai header Luồng lấy câu đầu');
assert.equal(luongIndex([{ question: 'Phạm vi', options: ['A', 'B #11'] }, { question: 'Chọn luồng', options: ['Code thường · #7 (Đề xuất)', 'Sửa nhỏ · #6'] }]), 1, 'Antigravity: không header, nhãn #N + đề xuất');
assert.equal(luongIndex([{ header: 'Phạm vi', options: op('#11') }]), -1, 'header khác Luồng');
assert.equal(luongIndex('abc'), -1, 'không phải mảng');
assert.equal(luongIndex([{ question: 'Chọn issue', options: ['#11', '#12'] }]), -1, 'không header, không nhãn đề xuất');

// answerFor
const KQ = 'User has answered your questions: "Phạm vi?"="Kiểm tra code #11", "Chọn luồng?"="Code thường · #7". You can now continue';
assert.equal(answerFor(KQ, 'Chọn luồng?'), 'Code thường · #7', 'câu sau');
assert.equal(answerFor(KQ, 'Phạm vi?'), 'Kiểm tra code #11', 'câu đầu');
assert.equal(answerFor(KQ, 'Khác?'), '', 'không có câu');
assert.equal(answerFor(KQ, ''), '', 'câu hỏi rỗng');
assert.equal(answerFor(null, 'Q'), '', 'answerFor-khong-phai-chuoi: null');
assert.equal(answerFor(['a'], 'Q'), '', 'answerFor-khong-phai-chuoi: mảng');
assert.equal(answerFor('Your questions have been answered: "Sửa "nút Duyệt" ở đâu?"="Chỉ đọc · #1". You can now continue', 'Sửa "nút Duyệt" ở đâu?'), 'Chỉ đọc · #1', 'câu hỏi có dấu nháy');

// agyAnswer
const AGY = 'Created At: x\nCompleted At: y\nA1: Chỉ module\nA2: Code thường · #7';
assert.equal(agyAnswer(AGY, 1), 'Code thường · #7', 'theo chỉ số');
assert.equal(agyAnswer(AGY, 3), '', 'chỉ số ngoài');

console.log('signals selftest: ĐẠT');
