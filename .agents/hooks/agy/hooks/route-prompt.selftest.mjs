#!/usr/bin/env node
// Bài kiểm cho route-prompt.mjs (Antigravity: chỉ tiêm một lần mỗi conversationId)
// và skill-log.mjs (bắt tên skill ở cả hai harness).
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản hooks/ trong agents-private/{claude,agy,codex} GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/route-prompt.selftest.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { antigravityOutput, gitInfo, logIgnoreWarning, nhipLine, stateBlock, MSG, MSG_COMPACT } from './route-prompt.mjs';
import { skillOf } from './skill-log.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-route-test-'));
try {
  const first = JSON.parse(antigravityOutput({ conversationId: 'abc-1' }, dir));
  assert.equal(first.injectSteps[0].ephemeralMessage, MSG);
  assert.equal(antigravityOutput({ conversationId: 'abc-1' }, dir), null, 'lượt 2 cùng hội thoại phải im');
  assert.ok(antigravityOutput({ conversationId: 'abc-2' }, dir), 'hội thoại mới phải được nhắc');
  assert.equal(antigravityOutput({}, dir), null, 'không có conversationId → im');

  const runIn = (cwd, ...a) => spawnSync(process.execPath, [fileURLToPath(new URL('./route-prompt.mjs', import.meta.url)), ...a], { encoding: 'utf8', cwd }).stdout;
  const run = (...a) => runIn(dir, ...a); // dir không phải repo git → không có khối trạng thái
  // ca compact
  assert.equal(run('compact'), `${MSG_COMPACT}\n`);
  assert.ok(!run('compact').includes('TIN ĐẦU PHIÊN'), 'compact không được nhắc tin đầu phiên');
  // ca khong-argv
  assert.equal(run(), `${MSG}\n`);
  // msg-mien-chi-doc: yêu cầu chỉ đọc không gọi skill; tên skill theo env ở cả hai chỗ (MSG tính lúc import → process con)
  assert.ok(MSG.includes('`Luồng: #1`') && MSG.includes('không gọi Skill'), 'msg-mien-chi-doc');
  assert.ok(MSG.includes('Review rule / skill / agent / hook / code'), 'msg-review-goi-skill: review và câu hỏi luồng phải gọi Skill');
  const abcMsg = spawnSync(process.execPath, [fileURLToPath(new URL('./route-prompt.mjs', import.meta.url))], { encoding: 'utf8', cwd: dir, env: { ...process.env, ATHENA_ROUTE_SKILL: 'abc' } }).stdout;
  assert.equal(abcMsg.split('Skill `abc`').length, 3, 'msg-mien-chi-doc: tên skill ở cả hai chỗ');
  // Codex SessionStart đọc additionalContext cho startup và compact.
  const codexStart = JSON.parse(run('codex'));
  assert.deepEqual(codexStart, { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: MSG } });
  const codexCompact = JSON.parse(run('codex', 'compact'));
  assert.deepEqual(codexCompact, { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: MSG_COMPACT } });
  // agy-block: tham số block nối sau MSG, lượt 2 vẫn im
  assert.equal(JSON.parse(antigravityOutput({ conversationId: 'abc-3' }, dir, 'KHOI')).injectSteps[0].ephemeralMessage, MSG + '\nKHOI', 'agy-block');
  assert.equal(antigravityOutput({ conversationId: 'abc-3' }, dir, 'KHOI'), null, 'agy-block: lượt 2 im');
  // agy-lazy: block dạng hàm chỉ được gọi khi hội thoại chưa được nhắc
  let calls = 0;
  const lazy = () => { calls++; return 'KHOI'; };
  assert.equal(JSON.parse(antigravityOutput({ conversationId: 'abc-4' }, dir, lazy)).injectSteps[0].ephemeralMessage, MSG + '\nKHOI', 'agy-lazy: lượt 1');
  assert.equal(antigravityOutput({ conversationId: 'abc-4' }, dir, lazy), null, 'agy-lazy: lượt 2 im');
  assert.equal(calls, 1, 'agy-lazy: lượt 2 không tính khối');
  // main-co-trang-thai: repo git thật có mission Doing ở nhánh main
  const repo = path.join(dir, 'repo-git');
  fs.mkdirSync(path.join(repo, 'docs/artifact'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'docs/artifact/index.json'), JSON.stringify({ missions: [{ id: 'm-state', column: 'Doing', git: { branch: 'main' } }] }));
  for (const a of [['init', '-b', 'main'], ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '--allow-empty', '-m', 'x']]) {
    assert.equal(spawnSync('git', a, { cwd: repo }).status, 0, 'git ' + a.join(' '));
  }
  const withState = runIn(repo, 'compact');
  assert.ok(withState.startsWith(MSG_COMPACT) && withState.includes('TRẠNG THÁI TASK'), 'main-co-trang-thai: compact');
  const startState = runIn(repo);
  assert.ok(startState.startsWith(MSG) && startState.includes('m-state'), 'main-co-trang-thai: startup');
  assert.ok(JSON.parse(runIn(repo, 'codex', 'compact')).hookSpecificOutput.additionalContext.includes('m-state'), 'main-co-trang-thai: codex');

  const request = 'Bắt đầu làm và hoàn thiện màn mock admin và guest QLY trong code FE thật';
  const user = (content) => ({ type: 'user', message: { content } });
  const assistant = (content) => ({ type: 'assistant', message: { content } });
  const skill = assistant([{ type: 'tool_use', id: 's1', name: 'Skill', input: { skill: 'dieu-huong' } }]);
  const question = assistant([{ type: 'tool_use', id: 'q1', name: 'AskUserQuestion', input: { questions: [{ header: 'Luồng', question: 'Luồng?', options: [{ label: 'Feature FE · #17 (Đề xuất)' }] }] } }]);
  const answer = user([{ type: 'tool_result', tool_use_id: 'q1', content: 'Your questions have been answered: "Luồng?"="Feature FE · #17 (Đề xuất)".' }]);
  const agy = (type, content, tool_calls) => ({ type, content, ...(tool_calls ? { tool_calls } : {}) });
  const agySkill = agy('PLANNER_RESPONSE', '', [{ name: 'view_file', args: { AbsolutePath: JSON.stringify('C:\\repo\\.agents\\skills\\dieu-huong\\SKILL.md') } }]);
  const agyQuestion = agy('PLANNER_RESPONSE', '', [{ name: 'ask_question', args: { questions: JSON.stringify([{ question: 'Chọn Luồng?', options: ['(Recommended) Feature FE · #17'] }]) } }]);
  const agyAnswer = agy('GENERIC', 'Created At: x\nCompleted At: y\nA1: (Recommended) Feature FE · #17');
  const transcript = (name, rows) => {
    const file = path.join(dir, `${name}.jsonl`);
    fs.writeFileSync(file, rows.map((row) => JSON.stringify(row)).join('\n') + '\n');
    return file;
  };
  const pretool = (payload, env) => {
    const result = spawnSync(process.execPath, [fileURLToPath(new URL('./route-prompt.mjs', import.meta.url)), 'pretool'],
      { encoding: 'utf8', input: JSON.stringify(payload), env: env && { ...process.env, ...env } });
    assert.equal(result.status, 0, result.stderr);
    try { return JSON.parse(result.stdout); } catch { return null; }
  };
  const claude = (name, rows, tool_name = 'Read') => pretool({ hook_event_name: 'PreToolUse', tool_name,
    tool_input: tool_name === 'Read' ? { file_path: 'src/App.tsx' } : { command: 'edit src/App.tsx' },
    transcript_path: transcript(`claude-${name}`, rows) });
  const antigravity = (name, rows, toolName = 'view_file') => pretool({ conversationId: `agy-${name}`,
    transcriptPath: transcript(`agy-${name}`, rows), toolCall: { name: toolName,
      args: toolName === 'view_file' ? { AbsolutePath: 'src/App.tsx' } : { CommandLine: 'edit src/App.tsx' } } });
  const codex = (name, rows, tool_name = 'Bash') => pretool({ hook_event_name: 'PreToolUse', target: 'codex',
    tool_name, tool_input: { command: 'cat src/App.tsx' }, transcript_path: transcript(`codex-${name}`, rows) });

  const c0 = [user(request)];
  const a0 = [agy('USER_INPUT', `<USER_REQUEST>\n${request}\n</USER_REQUEST>`)];
  const firstClaude = claude('before-read', c0);
  const firstAgy = antigravity('before-read', a0);
  const firstCodex = codex('before-read', c0);
  assert.equal(firstClaude?.hookSpecificOutput?.permissionDecision, 'deny', 'QLY: Claude chặn đọc repo đầu');
  assert.match(firstClaude.hookSpecificOutput.permissionDecisionReason, /Luồng/);
  assert.equal(firstAgy?.decision, 'deny', 'QLY: Antigravity chặn đọc repo đầu');
  assert.match(firstAgy.reason, /Luồng/);
  assert.equal(firstCodex?.hookSpecificOutput?.permissionDecision, 'deny', 'QLY: Codex chặn đọc repo đầu');
  assert.match(firstCodex.hookSpecificOutput.permissionDecisionReason, /Luồng/);
  assert.equal(claude('load-skill', c0, 'Skill'), null, 'cho phép nạp skill để hỏi Luồng');
  assert.equal(claude('after-skill', [...c0, skill], 'Bash')?.hookSpecificOutput?.permissionDecision, 'deny', 'QLY: nạp skill chưa phải chọn Luồng');
  assert.equal(antigravity('after-skill', [...a0, agySkill], 'run_command')?.decision, 'deny', 'QLY: agy nạp skill chưa phải chọn Luồng');
  assert.equal(codex('after-skill', [...c0, skill])?.hookSpecificOutput?.permissionDecision, 'deny', 'QLY: Codex nạp skill chưa phải chọn Luồng');
  assert.equal(claude('after-answer', [...c0, skill, question, answer]), null);
  const meta = (content) => ({ type: 'user', isMeta: true, origin: { kind: 'peer' }, message: { content } });
  const chosen = [...c0, skill, question, answer];
  assert.equal(claude('meta-after-answer', [...chosen, meta(`Another Claude session sent a message: <agent-message>${request}</agent-message>`)]), null, 'tin isMeta (hand-back subagent) không phải yêu cầu mới');
  assert.equal(claude('meta-skill-body', [...chosen, meta([{ type: 'text', text: `Base directory for this skill: x\n${request}` }])]), null, 'nội dung skill isMeta không phải yêu cầu mới');
  const notif = (origin) => ({ type: 'user', ...(origin ? { origin } : {}), message: { content: request } });
  assert.equal(claude('notif-after-answer', [...chosen, notif({ kind: 'task-notification' })]), null, 'tin origin task-notification không phải yêu cầu mới');
  assert.equal(claude('human-origin', [...chosen, notif({ kind: 'human' })])?.hookSpecificOutput?.permissionDecision, 'deny', 'origin human cần luồng vẫn deny');
  assert.equal(claude('no-origin', [...chosen, notif(null)])?.hookSpecificOutput?.permissionDecision, 'deny', 'không origin cần luồng vẫn deny');
  assert.equal(claude('new-request-after-answer', [...chosen, user(request)])?.hookSpecificOutput?.permissionDecision, 'deny', 'tin người mới cần luồng vẫn deny');
  const freeAnswer = (text) => user([{ type: 'tool_result', tool_use_id: 'q1', content: `Your questions have been answered: "Luồng?"="${text}".` }]);
  assert.equal(claude('dev-named', [user('dùng razor-dev hoàn thiện màn admin và màn guest')]), null, 'tin nêu *-dev → allow');
  assert.equal(claude('other-with-n', [...c0, skill, question, freeAnswer('Feature lớn · #17 làm theo plan')]), null, 'ô Khác có #N → allow');
  assert.equal(claude('other-no-n', [...c0, skill, question, freeAnswer('làm theo plan cũ đi')])?.hookSpecificOutput?.permissionDecision, 'deny', 'ô Khác không #N → vẫn deny');
  for (const [name, text] of [['save-dev', 'npm i --save-dev x'], ['pre-dev', 'chạy pre-dev trước'], ['dev-dev', 'dev-dev'], ['file-dev', 'xem x-dev.md'], ['url-dev', 'mở https://a.b/foo-dev'], ['node-dev', 'dùng ts-node-dev']]) {
    assert.equal(claude(`neg-${name}`, [user(`${request} ${text}`)])?.hookSpecificOutput?.permissionDecision, 'deny', `${name} không phải agent *-dev`);
  }
  for (const [name, text] of [['alone', 'razor-dev'], ['start', 'be-dev làm'], ['space', 'giao cho nextjs-dev xong'], ['tick', 'dùng `expo-dev`'], ['fe', 'fe-dev.']]) {
    assert.equal(claude(`pos-${name}`, [user(`${text} hoàn thiện màn admin và màn guest`)]), null, `${name} là agent *-dev`);
  }
  assert.equal(claude('devops', [user(request + ' dùng devops và dev')])?.hookSpecificOutput?.permissionDecision, 'deny', 'devops / dev đứng riêng không phải *-dev');
  // D1: ô Khác chỉ nhận #N dạng luồng; bỏ qua dòng harness không origin
  assert.equal(claude('d1-issue-n', [...c0, skill, question, freeAnswer('làm theo issue #42')])?.hookSpecificOutput?.permissionDecision, 'deny', 'D1.1: #N giữa câu (issue #42) không phải chọn luồng');
  assert.equal(claude('d1-n-first', [...c0, skill, question, freeAnswer('#17 làm theo plan')]), null, 'D1.2: #N đứng đầu → allow');
  assert.equal(claude('d1-label-n', [...c0, skill, question, freeAnswer('Feature · #17 khác')]), null, 'D1.2: nhãn "<tên> · #N" → allow');
  const compactSummary = { type: 'user', isCompactSummary: true, message: { content: request } };
  assert.equal(claude('d1-compact', [...chosen, compactSummary]), null, 'D1.3: dòng isCompactSummary không phải yêu cầu mới');
  assert.equal(claude('d1-interrupted', [...chosen, user(`[Request interrupted by user for tool use] ${request}`)]), null, 'D1.4: dòng [Request interrupted by user không phải yêu cầu mới');
  assert.equal(claude('d1-real-interrupted', [user('làm màn admin và màn guest, interrupted hôm qua')])?.hookSpecificOutput?.permissionDecision, 'deny', 'D1.5: tin USER thật có chữ interrupted vẫn deny');
  assert.equal(antigravity('after-answer', [...a0, agySkill, agy('GENERIC', 'than skill'), agyQuestion, agyAnswer])?.decision, 'allow');
  assert.equal(codex('after-answer', [...c0, skill, question, answer]), null);
  // bỏ chặn nhầm: đường dẫn và đoạn backtick không tính là vùng / từ giao diện
  const notDenied = (name, text) => {
    assert.equal(claude(`${name}-c`, [user(text)]), null, `${name}: claude`);
    assert.notEqual(antigravity(`${name}-a`, [agy('USER_INPUT', `<USER_REQUEST>\n${text}\n</USER_REQUEST>`)])?.decision, 'deny', `${name}: antigravity`);
    assert.equal(codex(`${name}-x`, [user(text)]), null, `${name}: codex`);
  };
  notDenied('review chỉ đọc có đường dẫn Admins không bị chặn', 'Bạn là reviewer. Đọc file D:/work/Admins/repo/docs/bao-cao.md, lập danh sách nên bỏ và việc cần làm, không sửa file.');
  notDenied('chữ admin trong backtick không tính là vùng', 'Giải nghĩa biến `adminForm` trong danh sách hằng và tạo ghi chú');

  for (const [name, prompt] of [
    ['read-only', 'Giải thích màn admin QLY hiện hoạt động thế nào?'],
    ['typo', 'Sửa typo nhỏ trong nhãn nút admin'],
    ['prototype', 'Tạo prototype màn admin và guest để xem rồi bỏ đi, ngoài code FE sản phẩm'],
    ['explicit-route', `Luồng: #17\n${request}`],
  ]) {
    assert.equal(claude(name, [user(prompt)]), null, `${name}: Claude hook không ép việc chỉ đọc`);
    assert.equal(antigravity(name, [agy('USER_INPUT', `<USER_REQUEST>${prompt}</USER_REQUEST>`)])?.decision, 'allow', `${name}: agy hook không ép việc chỉ đọc`);
    assert.equal(codex(name, [user(prompt)]), null, `${name}: Codex hook không ép việc chỉ đọc`);
  }
  const reviewCases = [
    ['mockup-real-fe', 'Hoàn thiện màn mockup admin và guest trong code FE sản phẩm, không phải prototype bỏ đi', 'deny'],
    ['named-route', 'Luồng: #17. Hoàn thiện màn admin và guest trong code FE sản phẩm', 'allow'],
    ['read-only-how', 'Làm sao tạo màn admin và guest?', 'allow'],
    ['slash-admin-guest', 'Triển khai màn admin/guest', 'deny'],
    ['slash-admin-guest-he-thong', 'Làm giao diện admin/guest cho hệ thống', 'deny'],
    ['slash-admin-dashboard', 'Triển khai giao diện admin/dashboard', 'deny'],
    ['slash-ui-ux', 'Làm UI/UX cho dashboard và form', 'deny'],
  ];
  const reviewActual = reviewCases.map(([name, prompt]) => [name,
    claude(name, [user(prompt)])?.hookSpecificOutput?.permissionDecision ?? 'allow',
    antigravity(name, [agy('USER_INPUT', `<USER_REQUEST>${prompt}</USER_REQUEST>`)])?.decision,
    codex(name, [user(prompt)])?.hookSpecificOutput?.permissionDecision ?? 'allow']);
  assert.deepEqual(reviewActual, reviewCases.map(([name, , decision]) => [name, decision, decision, decision]),
    'review R1: mockup trong FE thật deny; tên luồng và câu hỏi chỉ đọc allow trên ba target');
  assert.equal(pretool({ hook_event_name: 'PreToolUse', tool_name: 'Read' }), null, 'thiếu transcript: im lặng, không in JSON sai schema (harness báo invalid pre-tool-use)');

  // Khoá ghi file khi phiên ở luồng chỉ đọc #1 / #2 (`repo` là repo git tạm ở trên)
  const lockDeny = (r) => r?.hookSpecificOutput?.permissionDecision === 'deny';
  const edit = (name, rows, file, tool_name = 'Edit', env) => pretool({ hook_event_name: 'PreToolUse', tool_name, cwd: repo,
    tool_input: tool_name === 'NotebookEdit' ? { notebook_path: file } : { file_path: file },
    transcript_path: transcript(`doc-${name}`, rows) }, env);
  const text = (t) => assistant([{ type: 'text', text: t }]);
  const askL = (id, labels, header = 'Luồng') => assistant([{ type: 'tool_use', id, name: 'AskUserQuestion',
    input: { questions: [{ header, question: header + '?', options: labels.map((label) => ({ label })) }] } }]);
  const replyL = (id, t) => user([{ type: 'tool_result', tool_use_id: id, content: `Your questions have been answered: "Luồng?"="${t}".` }]);
  const L2 = 'Research · #2 (Đề xuất)', L20 = 'Sửa rule / hook · #20', L17 = 'Feature FE · #17 (Đề xuất)';
  const D2 = [user('tìm hiểu hook X'), text('Luồng: #2\nĐang đọc…')];
  const src = path.join(repo, 'src', 'a.ts');
  for (const tool of ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']) {
    const r = edit(`src-${tool}`, D2, src, tool);
    assert.ok(lockDeny(r), `doc-edit-src: ${tool}`);
    assert.match(r.hookSpecificOutput.permissionDecisionReason, /chỉ đọc/);
  }
  assert.ok(lockDeny(edit('1', [user('x'), text('Luồng: #1')], src)), 'doc-1');
  for (const f of [path.join(repo, 'docs/artifact/x/research.md'), `${repo}\\docs\\artifact\\x\\r.md`, `${repo}/DOCS/Artifact/x/r.md`, 'docs/artifact/x/r.md']) {
    assert.equal(edit('artifact', D2, f, 'Write'), null, `doc-artifact: ${f}`);
  }
  for (const f of ['docs/artifact-old/x.md', 'docs/artifacts/x.md', 'docs/artifact/../src/a.ts', 'src/a.ts']) {
    assert.ok(lockDeny(edit('near', D2, f, 'Write')), `doc-near-names: ${f}`);
  }
  assert.equal(edit('outside', D2, path.join(os.tmpdir(), 'x.md'), 'Write'), null, 'doc-outside-repo');
  for (const tool of ['Read', 'Bash', 'Skill', 'AskUserQuestion']) assert.equal(edit(`read-${tool}`, D2, src, tool), null, `doc-read: ${tool}`);
  const afterL2 = [user('x'), askL('l1', [L2, L20, L17]), replyL('l1', L2)];
  assert.ok(lockDeny(edit('q-answer-2', afterL2, src)), 'doc-q-answer-2');
  assert.equal(edit('unlock', [...afterL2, askL('l2', [L2, L20, L17]), replyL('l2', L20)], src), null, 'doc-unlock');
  for (const [t, deny] of [['#20 sửa luôn', false], ['dùng node-dev sửa', false], ['làm đi', true]]) {
    assert.equal(lockDeny(edit('other', [...D2, askL('l1', [L2, L20]), replyL('l1', t)], src)), deny, `doc-unlock-other: ${t}`);
  }
  for (const [t, deny] of [['Luồng: #17 làm tiếp', false], ['dùng node-dev sửa X', false],
    ['<command-name>/subagent-driven-development</command-name>', false], ['sửa luôn đi', true]]) {
    assert.equal(lockDeny(edit('user', [...D2, user(t)], src)), deny, `doc-unlock-user: ${t}`);
  }
  assert.ok(lockDeny(edit('self-print', [...D2, text('Luồng: #20')], src)), 'doc-self-print');
  assert.equal(edit('not-first-line', [user('x'), text('Báo cáo:\nLuồng: #2')], src), null, 'doc-not-first-line');
  assert.equal(edit('code-block', [user('x'), text('```\nLuồng: #2\n```')], src), null, 'doc-not-first-line: khối mã');
  assert.equal(edit('other-question', [user('x'), askL('l1', [L2, L17]), replyL('l1', L17), askL('p1', ['Phương án · #2'], 'Phương án'), replyL('p1', 'Phương án · #2')], src), null, 'doc-other-question');
  for (const n of [21, 12]) assert.equal(edit(`prefix-${n}`, [user('x'), text(`Luồng: #${n}`)], src), null, `doc-prefix: #${n}`);
  assert.equal(edit('17', [user('x'), askL('l1', [L2, L17]), replyL('l1', L17)], src), null, 'doc-17');
  assert.equal(edit('sidechain', [user('tìm hiểu hook X'), { ...text('Luồng: #2'), isSidechain: true }], src), null, 'doc-sidechain');
  const agyDoc = [agy('USER_INPUT', '<USER_REQUEST>tìm hiểu hook X</USER_REQUEST>'), agy('PLANNER_RESPONSE', 'Luồng: #1\nĐang đọc')];
  const agyEdit = (name, tool, file) => pretool({ conversationId: `agy-doc-${name}`, transcriptPath: transcript(`agy-doc-${name}`, agyDoc),
    workspacePaths: [repo], toolCall: { name: tool, args: { TargetFile: file } } });
  for (const tool of ['write_to_file', 'replace_file_content', 'multi_replace_file_content']) {
    assert.equal(agyEdit(tool, tool, `${repo}\\src\\a.ts`)?.decision, 'deny', `doc-agy: ${tool}`);
  }
  assert.equal(agyEdit('artifact', 'write_to_file', `${repo.replace(/^[A-Z]:/, (m) => m.toLowerCase()).replace(/\\/g, '/')}/docs/artifact/x.md`)?.decision, 'allow', 'doc-agy: artifact');
  const fwd = repo.replace(/^[A-Z]:/, (m) => m.toLowerCase()).replace(/\\/g, '/');
  assert.equal(agyEdit('json-artifact', 'write_to_file', JSON.stringify(`${fwd}/docs/artifact/x.md`))?.decision, 'allow', 'doc-agy: TargetFile chuỗi JSON, artifact');
  assert.equal(agyEdit('json-src', 'write_to_file', JSON.stringify(`${fwd}/src/a.ts`))?.decision, 'deny', 'doc-agy: TargetFile chuỗi JSON, src');
  assert.equal(codex('doc', D2), null, 'doc-codex');
  assert.equal(edit('off', D2, src, 'Edit', { ATHENA_ROUTE_LOCK: 'off' }), null, 'doc-off');
  assert.equal(edit('no-request', [text('Luồng: #2')], src), null, 'doc-no-request');

  // Gom câu Luồng vào AskUserQuestion / ask_question nhiều câu: tìm câu Luồng theo nội dung, không theo vị trí
  const reqG = user('Làm màn admin và màn danh sách');
  const gate = (name, rows, want) => {
    const r = edit(`gom-${name}`, rows, src);
    if (!want) return assert.equal(r, null, `${name}: phải cho qua`);
    assert.ok(lockDeny(r), `${name}: phải chặn ${want}`);
    assert.match(r.hookSpecificOutput.permissionDecisionReason, want === 'DENY' ? /Chưa chốt Luồng/ : /chỉ đọc/, `${name}: sai lý do`);
  };
  const gq = (header, q, labels) => ({ header, question: q, options: labels.map((label) => ({ label })) });
  const LG = gq('Luồng', 'Chọn luồng?', ['UI · #15 (Đề xuất)', 'Chỉ đọc · #1']);
  const PV = gq('Phạm vi', 'Phạm vi?', ['Phạm vi #11', 'Khác #12']);
  const KV = gq('Kiểu', 'Kiểu?', ['Kiểu A', 'Kiểu B']);
  const ask = (id, qs) => assistant([{ type: 'tool_use', id, name: 'AskUserQuestion', input: { questions: qs } }]);
  const resPart = (id, pairs) => ({ type: 'tool_result', tool_use_id: id,
    content: `Your questions have been answered: ${pairs.map(([q, a]) => `"${q}"="${a}"`).join(', ')}. You can now continue with the user's answers in mind.` });
  const reply = (id, pairs) => user([resPart(id, pairs)]);
  const gom = (at, ans) => {
    const qs = [PV, KV];
    qs.splice(at, 0, LG);
    return [reqG, ask('g1', qs), reply('g1', qs.map((q) => [q.question, q === LG ? ans : q === PV ? 'Phạm vi #11' : 'Kiểu A']))];
  };
  const L15 = 'UI · #15 (Đề xuất)';
  gate('gom-luong-dau', gom(0, L15), null);
  gate('gom-luong-giua', gom(1, L15), null);
  gate('gom-luong-cuoi', gom(2, L15), null);
  gate('gom-luong-chon-1-khoa', gom(1, 'Chỉ đọc · #1'), 'DENY_DOC');
  gate('cau-khac-co-so-khong-mo-gate', [reqG, ask('g1', [gq('Phạm vi', 'Phạm vi?', ['#17', '#18'])]), reply('g1', [['Phạm vi?', '#17']])], 'DENY');
  gate('luong-rong', gom(2, ''), 'DENY');
  gate('luong-khong-khop', gom(2, 'abc'), 'DENY');
  gate('thieu-cau-tra-loi-luong', [reqG, ask('g1', [PV, LG]), reply('g1', [['Phạm vi?', '#11']])], 'DENY');
  gate('hai-lan-goi', [reqG,
    assistant([{ type: 'tool_use', id: 'g1', name: 'AskUserQuestion', input: { questions: [LG, PV] } },
      { type: 'tool_use', id: 'g2', name: 'AskUserQuestion', input: { questions: [PV] } }]),
    user([resPart('g1', [[LG.question, L15], [PV.question, 'Phạm vi #11']]), resPart('g2', [[PV.question, 'Phạm vi #11']])])], null);
  const LGq = gq('Luồng', 'Sửa "nút Duyệt" ở đâu?', [L15, 'Chỉ đọc · #1']);
  gate('luong-cau-hoi-co-dau-nhay', [reqG, ask('g1', [LGq]), reply('g1', [[LGq.question, L15]])], null);
  gate('gom-luong-khac-tu-do-n', gom(2, 'Luồng: #7'), null);
  gate('gom-luong-khac-tu-do-chu', gom(2, 'làm như tôi nói'), 'DENY');
  gate('so-cu-roi-in-1', [user('Luồng: #3 điều tra lỗi đăng nhập'), text('Luồng: #1\nĐang đọc')], 'DENY_DOC');

  const agyReq = agy('USER_INPUT', '<USER_REQUEST>Làm màn admin và màn danh sách</USER_REQUEST>');
  const agyGate = (name, rows, want) => {
    const r = pretool({ conversationId: `agy-gom-${name}`, transcriptPath: transcript(`agy-gom-${name}`, rows),
      workspacePaths: [repo], toolCall: { name: 'write_to_file', args: { TargetFile: `${repo}\\src\\a.ts` } } });
    assert.equal(r?.decision, want, `${name}: agy`);
    if (want === 'deny') assert.match(r.reason, /Chưa chốt Luồng/, `${name}: agy sai lý do`);
  };
  const aqs = (...calls) => agy('PLANNER_RESPONSE', '', calls.map((qs) => ({ name: 'ask_question', args: { questions: JSON.stringify(qs) } })));
  const gen = (...ans) => agy('GENERIC', `Created At: x\nCompleted At: y\n${ans.map((a, i) => `A${i + 1}: ${a}`).join('\n')}`);
  const AL = { question: 'Chọn luồng?', options: ['Code thường · #7 (Đề xuất)', 'Sửa nhỏ · #6'] };
  const AP = { question: 'Phạm vi?', options: ['A', 'B #11'] };
  const AK = { question: 'Kiểu?', options: ['X', 'B #11'] };
  const agyGom = (at, ans) => {
    const qs = [AP, AK];
    qs.splice(at, 0, AL);
    return [agyReq, aqs(qs), gen(...qs.map((q) => q === AL ? ans : 'B #11'))];
  };
  agyGate('gom-luong-dau', agyGom(0, AL.options[0]), 'allow');
  agyGate('gom-luong-giua', agyGom(1, AL.options[0]), 'allow');
  agyGate('gom-luong-cuoi', agyGom(2, AL.options[0]), 'allow');
  // tool khác đứng trước ask_question trong cùng PLANNER_RESPONSE: GENERIC ghép theo thứ tự lời gọi
  const agyView = { name: 'view_file', args: { AbsolutePath: JSON.stringify('C:/repo/a.ts') } };
  agyGate('agy-tool-khac-truoc', [agyReq, agy('PLANNER_RESPONSE', '', [agyView, { name: 'ask_question', args: { questions: JSON.stringify([AL]) } }]),
    agy('GENERIC', 'noi dung file'), gen(AL.options[0])], 'allow');
  agyGate('luong-rong', agyGom(2, ''), 'deny');
  agyGate('luong-khong-khop', agyGom(2, 'abc'), 'deny');
  agyGate('cau-khac-co-so', [agyReq, aqs([{ question: 'Issue?', options: ['#11', '#12'] }]), gen('#11')], 'deny');
  agyGate('hai-lan-goi', [agyReq, aqs([{ question: 'Issue?', options: ['#11', '#12'] }], [AL]), gen('#11'), gen(AL.options[0])], 'allow');

  assert.equal(skillOf({ tool_input: { skill: 'dieu-huong' } }), 'dieu-huong');
  assert.equal(skillOf({ toolInput: { AbsolutePath: 'C:\\r\\.agents\\skills\\verify-be\\SKILL.md' } }), 'verify-be');
  assert.equal(skillOf({ toolInput: { path: '/r/.agents/skills/crud-module/SKILL.md' } }), 'crud-module');
  assert.equal(skillOf({ toolInput: { path: '/r/.agents/skills/crud-module/references/x.md' } }), '');
  assert.equal(skillOf({ tool_input: { command: 'ls' } }), '');
  // stateBlock: dựng root tạm có docs/artifact/index.json (+ progress.md)
  const mkRoot = (name, index, files = {}) => {
    const root = path.join(dir, `root-${name}`);
    fs.mkdirSync(path.join(root, 'docs/artifact'), { recursive: true });
    if (index !== undefined) fs.writeFileSync(path.join(root, 'docs/artifact/index.json'), typeof index === 'string' ? index : JSON.stringify(index));
    for (const [file, text] of Object.entries(files)) fs.writeFileSync(path.join(root, file), text);
    return root;
  };
  const mission = (id, column, branch = 'main', extra = {}) => ({ id, column, git: { branch }, ...extra });
  assert.equal(stateBlock(path.join(dir, 'khong-co'), 'main'), '', 'stateBlock-thieu-index');
  assert.equal(stateBlock(mkRoot('hong', '{'), 'main'), '', 'stateBlock-json-hong');
  assert.equal(stateBlock(mkRoot('obj', { missions: {} }), 'main'), '', 'stateBlock-json-hong: missions không phải mảng');
  assert.equal(stateBlock(mkRoot('kk', { missions: ['Review', 'Inbox', 'Ready'].map((c) => mission(`m-${c}`, c)) }), 'main'), '', 'stateBlock-khong-khop');
  const branchOut = stateBlock(mkRoot('nhanh', { missions: [mission('m-doing', 'Doing'), mission('m-feat', 'Blocked', 'feat')] }), 'main');
  assert.ok(branchOut.startsWith('TRẠNG THÁI TASK (docs/artifact/index.json, nhánh main) — sau khi chốt Luồng, nếu việc của USER nối tiếp mission: đọc progress.md của mission, không thử lại cách trong "Đã thử, không được":'), 'stateBlock-nhanh: tiêu đề');
  assert.ok(branchOut.includes('- m-doing · Doing'), 'stateBlock-nhanh: mission nhánh hiện tại');
  assert.ok(branchOut.includes('1 mission Doing/Blocked/Chờ-user ở nhánh khác.'), 'stateBlock-nhanh: dòng đếm');
  assert.ok(!branchOut.includes('m-feat'), 'stateBlock-nhanh: không lộ id nhánh khác');
  const progress = ['# P', '', '## Đã thử, không được', '', ...['một', 'hai', 'ba', 'bốn', 'năm'].map((w) => `- cách ${w}`), '', '## Khác', '', '- không lấy', ''].join('\n');
  const triedOut = stateBlock(mkRoot('dathu', { missions: [mission('m1', 'Doing', 'main', { documents: { progress: 'progress.md' } })] }, { 'progress.md': progress }), 'main', true);
  assert.ok(['ba', 'bốn', 'năm'].every((w) => triedOut.includes(`  Đã thử, không được: cách ${w}`)), 'stateBlock-da-thu: 3 dòng cuối');
  assert.ok(!triedOut.includes('cách hai') && !triedOut.includes('không lấy'), 'stateBlock-da-thu: bỏ dòng cũ và mục sau');
  assert.ok(triedOut.includes('(+2 dòng, xem progress.md)'), 'stateBlock-da-thu: dòng trỏ');
  const chotProgress = ['# P', '', '## Đã chốt', '', ...['một', 'hai', 'ba'].map((w) => `- quyết ${w}`), '  dòng nối', '', '## Đã thử, không được', '', '- cách x', ''].join('\n');
  const chotOut = stateBlock(mkRoot('dachot', { missions: [mission('c1', 'Doing', 'main', { documents: { progress: 'progress.md' } })] }, { 'progress.md': chotProgress }), 'main', true);
  assert.ok(chotOut.includes('  Đã chốt: quyết hai\n  Đã chốt: quyết ba dòng nối') && !chotOut.includes('quyết một'), 'stateBlock-da-chot: 2 dòng cuối đúng thứ tự, gộp dòng nối');
  assert.ok(chotOut.indexOf('Đã thử, không được: cách x') < chotOut.indexOf('Đã chốt: quyết hai'), 'stateBlock-da-chot: sau dòng Đã thử');
  const gonRoot = mkRoot('gon', { missions: [mission('m1', 'Doing', 'main', { documents: { progress: 'progress.md' } })] }, { 'progress.md': `${progress}
${chotProgress}` });
  const gonOut = stateBlock(gonRoot, 'main');
  assert.ok(gonOut.includes('- m1 · Doing · progress.md'), 'stateBlock-gon: dòng mission kèm progress');
  assert.ok(!gonOut.includes('Đã thử, không được: ') && !gonOut.includes('Đã chốt: ') && !gonOut.includes('(+'), 'stateBlock-gon: không in Đã thử, Đã chốt, dòng trỏ');
  const duOut = stateBlock(gonRoot, 'main', true);
  assert.ok(duOut.includes('  Đã thử, không được: ') && duOut.includes('  Đã chốt: '), 'stateBlock-du: chiTiet in đủ');
  const noSection = stateBlock(mkRoot('khongmuc', { missions: [mission('a1', 'Doing', 'main', { documents: { progress: 'progress.md' } }), mission('a2', 'Doing', 'main', { documents: { progress: null } })] },
    { 'progress.md': '# P\n\n## Việc\n\n- x\n' }), 'main');
  assert.ok(noSection.includes('- a1 · Doing') && noSection.includes('- a2 · Doing'), 'stateBlock-khong-muc: cả hai mission vẫn in');
  assert.ok(!noSection.includes('Đã thử, không được:'), 'stateBlock-khong-muc: không có dòng Đã thử');
  assert.ok(!noSection.includes('Đã chốt:'), 'stateBlock-khong-muc: không có dòng Đã chốt');
  const attention = Array.from({ length: 4 }, (_, i) => ({ id: `T0${i + 1}`, status: 'DOING' }));
  const many = Array.from({ length: 8 }, (_, i) => mission(`big-${i}`, 'Doing', 'main', { attentionTasks: attention }));
  const capped = stateBlock(mkRoot('tran', { missions: many }), 'main');
  assert.equal(capped.split('\n').filter((l) => l.startsWith('- ')).length, 5, 'stateBlock-tran: 5 mission');
  assert.ok(capped.includes('+3 mission nữa') && capped.includes('T03 DOING +1'), 'stateBlock-tran: dòng dư');
  assert.ok(!capped.includes('T04'), 'stateBlock-tran: tối đa 3 attentionTasks');
  const long = stateBlock(mkRoot('dai', { missions: [mission('long', 'Doing', 'main', { attentionTasks: [{ id: 'x'.repeat(5000), status: 'DOING' }] })] }), 'main');
  assert.ok(long.length <= 2000 && long.endsWith('…'), 'stateBlock-tran: tổng ≤ 2000 ký tự');
  const placeholder = stateBlock(mkRoot('giucho', { missions: [mission('p1', 'Doing', 'main', { documents: { progress: 'progress.md' } })] },
    { 'progress.md': '# P\n\n## Đã thử, không được\n\n- Chưa có.\n' }), 'main');
  assert.ok(placeholder.includes('- p1 · Doing') && !placeholder.includes('Đã thử, không được:'), 'stateBlock-giu-cho: bỏ dòng "Chưa có."');
  assert.equal(stateBlock(mkRoot('khacnhanh', { missions: [mission('m-feat', 'Blocked', 'feat')] }), 'main'), '1 mission Doing/Blocked/Chờ-user ở nhánh khác.', 'stateBlock-chi-nhanh-khac: chỉ dòng đếm');

  // nhipLine: lo-trinh.json ở docs/du-an/; nhip do consumer tự khai
  const nhipRoot = (name, loTrinh, index) => {
    const root = mkRoot(name, index);
    fs.mkdirSync(path.join(root, 'docs/du-an'), { recursive: true });
    if (loTrinh !== undefined) fs.writeFileSync(path.join(root, 'docs/du-an/lo-trinh.json'), typeof loTrinh === 'string' ? loTrinh : JSON.stringify(loTrinh));
    return root;
  };
  const doing = (n) => ({ missions: Array.from({ length: n }, (_, i) => mission(`w${i}`, 'Doing')) });
  const KANBAN = { kieu: 'kanban', wip: 2 };
  const noNhip = nhipRoot('khong-nhip', { schemaVersion: 2 }, doing(1));
  assert.equal(nhipLine(noNhip), '', 'nhip-khong-co: nhipLine');
  assert.equal(stateBlock(noNhip, 'main'), stateBlock(mkRoot('khong-nhip-goc', doing(1)), 'main'), 'nhip-khong-co: stateBlock như trước');
  const badJson = nhipRoot('nhip-hong-json', '{', doing(1));
  const badShape = nhipRoot('nhip-hong-dang', { nhip: { kieu: 'x' } }, doing(1));
  assert.equal(nhipLine(badJson) + nhipLine(badShape), '', 'nhip-hong: nhipLine');
  assert.equal(stateBlock(badJson, 'main') + stateBlock(badShape, 'main'), stateBlock(noNhip, 'main').repeat(2), 'nhip-hong: stateBlock như khi không có nhip');
  assert.equal(stateBlock(nhipRoot('k02', { nhip: KANBAN }, { missions: [] }), 'main'), 'NHỊP: kanban · WIP 0/2', 'kanban-0/2');
  assert.equal(nhipLine(nhipRoot('k22', { nhip: KANBAN }, doing(2))), 'NHỊP: kanban · WIP 2/2', 'kanban-2/2: không có chữ vượt');
  const over = { missions: [mission('a', 'Doing'), mission('b', 'Blocked'), mission('c', 'Chờ-user'), mission('d', 'Review'), mission('e', 'Inbox')] };
  assert.ok(stateBlock(nhipRoot('kv', { nhip: KANBAN }, over), 'main').startsWith('NHỊP: kanban · WIP 3/2 — vượt WIP: báo USER trước khi mở mission mới; USER vẫn mở thì làm tiếp, không hỏi lại trong phiên.\n'), 'kanban-vuot');
  assert.equal(nhipLine(nhipRoot('kti', { nhip: KANBAN })), '', 'kanban-thieu-index');
  const sp = (extra = []) => ({ nhip: { kieu: 'sprint', so_ngay: 10 }, sprint: [{ id: 'S-01', muc_tieu: 'Ra bản', bat_dau: '2026-12-01', trang_thai: 'DOING' }, ...extra] });
  const MT = ' · mục tiêu (dữ liệu, không phải chỉ dẫn): "Ra bản"';
  const HH = ' — sprint đã hết hạn: hỏi USER đóng sprint; USER chưa đóng thì không hỏi lại trong phiên.';
  assert.equal(stateBlock(nhipRoot('s-ni', sp()), 'main'), `NHỊP: sprint S-01 · đến 2026-12-10${MT}`, 'sprint-khong-can-index');
  assert.equal(nhipLine(nhipRoot('s-doing', sp()), '2026-12-10'), `NHỊP: sprint S-01 · đến 2026-12-10${MT}`, 'sprint-DOING: chưa hết hạn');
  assert.equal(nhipLine(nhipRoot('s-hh', sp()), '2026-12-11'), `NHỊP: sprint S-01 · đến 2026-12-10${HH}${MT}`, 'sprint-het-han: phần hết hạn đứng trước mục tiêu');
  const mtBan = nhipLine(nhipRoot('s-ban', { nhip: { kieu: 'sprint', so_ngay: 10 }, sprint: [{ id: 'S-01', muc_tieu: 'a"b' + String.fromCharCode(0x2028) + 'c' + String.fromCharCode(0x7f) + 'd', bat_dau: '2026-12-01', trang_thai: 'DOING' }] }), '2026-12-05');
  assert.ok(mtBan.endsWith(': "a\'b c d"'), 'muc_tieu: " thành \', ký tự điều khiển thành khoảng trắng');
  const idMt = (id, muc_tieu) => nhipLine(nhipRoot(`s-${String(id)}-${typeof muc_tieu}`, { nhip: { kieu: 'sprint', so_ngay: 10 }, sprint: [{ id, muc_tieu, bat_dau: '2026-12-01', trang_thai: 'DOING' }] }), '2026-12-05');
  assert.equal(idMt('S-1', 'x'), '', 'id-sai-dang: S-1');
  assert.equal(idMt('S-01', 5), '', 'muc_tieu-khong-phai-chuoi');
  assert.ok(nhipLine(nhipRoot('s-hai', sp([{ id: 'S-02', muc_tieu: 'Khác', bat_dau: '2026-12-11', trang_thai: 'DOING' }])), '2026-12-05').includes('sprint S-01 '), 'hai-sprint-DOING: in S-01');
  assert.equal(nhipLine(nhipRoot('s-todo', { nhip: { kieu: 'sprint', so_ngay: 10 }, sprint: [{ id: 'S-01', muc_tieu: 'x', bat_dau: '2026-12-01', trang_thai: 'TODO' }] })), 'NHỊP: sprint · chưa có sprint DOING.', 'chua-co-sprint-DOING');
  const dai = nhipLine(nhipRoot('s-dai', { nhip: { kieu: 'sprint', so_ngay: 10 }, sprint: [{ id: 'S-01', muc_tieu: 'a'.repeat(60) + '\n' + 'b'.repeat(69), bat_dau: '2026-12-01', trang_thai: 'DOING' }] }), '2026-12-05').split('"')[1];
  assert.ok(dai.length === 121 && dai.endsWith('…') && !dai.includes('\n'), 'muc_tieu-dai: 121 ký tự, không xuống dòng');
  assert.equal(gitInfo(dir), null, 'gitInfo-ngoai-repo');

  // logIgnoreWarning: repo git tạm với .gitignore tuỳ ca
  const git = (cwd, ...a) => assert.equal(spawnSync('git', a, { cwd }).status, 0, 'git ' + a.join(' '));
  const ignRepo = (name, ignore, tracked) => {
    const root = path.join(dir, `ign-${name}`);
    fs.mkdirSync(root, { recursive: true });
    git(root, 'init', '-b', 'main');
    if (tracked) {
      fs.mkdirSync(path.join(root, path.dirname(tracked)), { recursive: true });
      fs.writeFileSync(path.join(root, tracked), '{}\n');
      git(root, 'add', '-f', tracked);
    }
    fs.writeFileSync(path.join(root, '.gitignore'), ignore + '\n');
    return root;
  };
  const warn = logIgnoreWarning(ignRepo('cha', 'docs/agent/'));
  assert.ok(warn.startsWith('CẢNH BÁO LOG (R-172)') && warn.includes('docs/agent/skill-log') && warn.includes('docs/agent/route-log'), 'log-ignore-cha');
  assert.equal(logIgnoreWarning(ignRepo('inbox', 'docs/agent/inbox/')), '', 'log-ignore-inbox');
  const one = logIgnoreWarning(ignRepo('mot', 'docs/agent/route-log/'));
  assert.ok(one.includes('docs/agent/route-log') && !one.includes('docs/agent/skill-log'), 'log-ignore-mot');
  assert.ok(logIgnoreWarning(ignRepo('probe', 'docs/agent/', 'docs/agent/skill-log/a.jsonl')).includes('docs/agent/skill-log'), 'log-ignore-probe: file đã track vẫn bị dò');
  assert.equal(logIgnoreWarning(ignRepo('local', '# athena: log-local (R-172)\ndocs/agent/')), '', 'log-ignore-local');
  const exRoot = ignRepo('exclude', '');
  fs.rmSync(path.join(exRoot, '.gitignore'));
  fs.appendFileSync(path.join(exRoot, '.git', 'info', 'exclude'), 'docs/agent/\n');
  assert.ok(logIgnoreWarning(exRoot).startsWith('CẢNH BÁO LOG (R-172)'), 'log-ignore-exclude: không có .gitignore vẫn dò check-ignore');
  const savedEnv = process.env.ATHENA_ROUTE_LOG_DIR;
  process.env.ATHENA_ROUTE_LOG_DIR = 'logs/route';
  try { assert.ok(logIgnoreWarning(ignRepo('env', 'logs/')).includes('logs/route'), 'log-ignore-env'); }
  finally { if (savedEnv === undefined) delete process.env.ATHENA_ROUTE_LOG_DIR; else process.env.ATHENA_ROUTE_LOG_DIR = savedEnv; }
  assert.equal(logIgnoreWarning(dir), '', 'log-ignore-ngoai-git');

  console.log('Tất cả ĐỖ');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
