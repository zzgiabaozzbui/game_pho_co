#!/usr/bin/env node
// Bài kiểm cho verify-gate.mjs — transcript giả, kiểm khi nào chặn, khi nào im.
//
//   node hooks/verify-gate.selftest.mjs

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { isVerifyCommand, needsVerify, scan, REASON } from './verify-gate.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const NL = String.fromCharCode(10);
const L = (o) => JSON.stringify(o);
const user = (t) => L({ type: 'user', message: { content: t } });
const asst = (content) => L({ type: 'assistant', message: { content } });
const text = (t) => ({ type: 'text', text: t });
const tu = (name, input, id = 't' + Math.random()) => ({ type: 'tool_use', id, name, input });
const edit = (f, id) => tu('Edit', { file_path: f }, id);
const bash = (command) => tu('Bash', { command });
const ketQua = (id, extra = {}) => L({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: 'ok', ...extra }] } });
const lines = (...a) => a.join(NL);
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-verify-gate-root-'));
const blk = (...a) => scan(lines(...a), ROOT);

// isVerifyCommand
for (const c of ['pnpm test', 'pnpm -C tools/observatory lint', 'node packages/agents-private/claude/hooks/ask-batch.selftest.mjs',
  'node scripts/check-kit.mjs', 'dotnet build', 'npx tsc --noEmit', 'apm install ; apm compile ; apm audit', 'cd tools/observatory && pnpm typecheck']) {
  assert.equal(isVerifyCommand(c), true, `verify: ${c}`);
}
for (const c of ['git commit -m "fix test"', 'git commit -m "a; pnpm test"', 'cat packages/x/test-lock.mjs', 'rg lint src', 'echo test',
  'Get-Content a.test.ts', 'Test-Path x', 'test -f x', 'head a.test.log', "find . -name '*test*'", 'rm -rf build',
  'npm install latest', 'npm install', 'mkdir -p build', 'cd test', 'cp a.ts build/', 'mv a.ts a.test.ts', 'touch a.test.ts',
  'npm i -D vitest', 'pnpm add -D eslint', undefined]) {
  assert.equal(isVerifyCommand(c), false, `không verify: ${c}`);
}

// needsVerify
for (const f of ['src/a.ts', 'packages/core/.apm/instructions/x.md', '.apm/skills/s/SKILL.md', 'package.json']) {
  assert.equal(needsVerify(f, ROOT), true, `cần verify: ${f}`);
}
for (const f of ['docs/artifact/x/intent.md', 'README.md', '.claude/settings.json', '.agents/x.md', '.codex/hooks.json',
  path.resolve(ROOT, '..', 'ngoai.ts'), '']) {
  assert.equal(needsVerify(f, ROOT), false, `không cần verify: ${f}`);
}

// scan
let r = blk(user('sửa hàm'), asst([edit('src/a.ts'), text('Xong')]));
assert.equal(r.block, true, 'chan-sua-khong-verify'); assert.equal(r.last, 'Xong');
assert.equal(blk(user('sửa'), asst([edit('src/a.ts')]), asst([bash('git commit -m "fix test"')])).block, true, 'chan-git-commit');
assert.equal(blk(user('sửa'), asst([edit('src/a.ts')]), asst([bash('pnpm test')]), asst([edit('src/a.ts')])).block, true, 'chan-sua-sau-verify');
for (const [t, want] of [['node-dev', true], ['quick-fix', true], ['researcher', false]]) {
  assert.equal(blk(user('sửa'), asst([tu('Agent', { subagent_type: t })])).block, want, `chan-dev-agent ${t}`);
}
assert.equal(blk(L({ type: 'USER_INPUT', content: '<USER_REQUEST>sửa</USER_REQUEST>' }),
  L({ type: 'PLANNER_RESPONSE', content: '', tool_calls: [{ name: 'replace_file_content', args: { TargetFile: JSON.stringify('src/a.ts') } }] })).block, true, 'agy-chan');
assert.equal(blk(L({ type: 'USER_INPUT', content: '<USER_REQUEST>sửa</USER_REQUEST>' }),
  L({ type: 'PLANNER_RESPONSE', content: '', tool_calls: [{ name: 'write_to_file', args: { TargetFile: 'src/a.ts' } }] }),
  L({ type: 'PLANNER_RESPONSE', content: 'xong', tool_calls: [{ name: 'run_command', args: { CommandLine: 'pnpm test' } }] })).block, false, 'agy-da-verify');
assert.equal(blk(user('sửa'), asst([tu('Read', { file_path: 'src/a.ts' }), tu('Grep', {})])).block, false, 'khong-chan-chi-doc');
assert.equal(blk(user('sửa'), asst([edit('docs/artifact/x/intent.md'), edit('README.md')])).block, false, 'khong-chan-tai-lieu');
for (const c of ['pnpm test', 'node scripts/check-kit.mjs', 'npx tsc --noEmit', 'apm install ; apm compile ; apm audit']) {
  assert.equal(blk(user('sửa'), asst([edit('src/a.ts')]), asst([bash(c)])).block, false, `khong-chan-da-verify ${c}`);
}
r = blk(user('sửa'), asst([edit('src/a.ts')]), ketQua('zz'));
assert.equal(r.block, true, 'tool-result-khong-phai-luot'); assert.equal(r.turns, 1);
r = blk(user('sửa'), asst([edit('src/a.ts')]), user('tiếp'), asst([tu('Read', {})]));
assert.equal(r.block, false, 'luot-moi-reset'); assert.equal(r.turns, 2);
const fb = L({ type: 'user', isMeta: true, message: { content: 'Stop hook feedback:\nR-119: ...' } });
r = blk(user('sửa'), asst([edit('src/a.ts')]), fb);
assert.equal(r.block, true, 'feedback-khong-phai-luot'); assert.equal(r.turns, 1);
assert.equal(blk(user('sửa'), asst([edit('src/a.ts', 'e1')]), ketQua('e1', { is_error: true })).block, false, 'sua-loi-khong-tinh');
assert.equal(blk(user('sửa'), asst([edit('src/a.ts', 'e1'), edit('src/b.ts', 'e2')]), ketQua('e1', { is_error: true })).block, true, 'sua-song-song-mot-loi');
r = blk(user('sửa'), asst([edit('src/a.ts')]), L({ type: 'user', message: { content: 'Stop hook feedback:' + NL + 'R-119: ...' } }));
assert.equal(r.block, true, 'feedback-khong-isMeta'); assert.equal(r.turns, 1);
assert.match(REASON, /^R-119/);

// main
const SANDBOX = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-verify-gate-selftest-'));
const DAU = path.join(SANDBOX, 'dau');
const chay = (payload, env = {}, input = JSON.stringify(payload)) => {
  const t = Date.now();
  const p = spawnSync(process.execPath, [path.join(HERE, 'verify-gate.mjs')], { input, encoding: 'utf8',
    env: { ...process.env, ATHENA_VERIFY_GATE_DIR: DAU, CLAUDE_PROJECT_DIR: ROOT, ...env } });
  assert.equal(p.status, 0, 'luôn thoát 0');
  return { out: p.stdout, ms: Date.now() - t };
};
const ghi = (ten, ...dong) => { const f = path.join(SANDBOX, ten); fs.writeFileSync(f, lines(...dong)); return f; };
const SUA = [user('sửa'), asst([edit('src/a.ts'), text('Đã sửa xong hàm nhan')])];
const tr = ghi('c.jsonl', ...SUA);
try {
  let o = JSON.parse(chay({ session_id: 's1', transcript_path: tr }).out);
  assert.equal(o.decision, 'block', 'main-chan-mot-lan'); assert.match(o.reason, /^R-119/);
  assert.equal(chay({ session_id: 's1', transcript_path: tr }).out, '', 'main-chan-mot-lan: lần hai im');
  assert.equal(JSON.parse(chay({ session_id: 's2', transcript_path: tr, stop_hook_active: true }).out).decision, 'block', 'main-stop-hook-active');
  fs.appendFileSync(tr, NL + lines(user('tiếp'), asst([edit('src/b.ts'), text('Đã sửa xong hàm nhan')])));
  assert.equal(JSON.parse(chay({ session_id: 's1', transcript_path: tr }).out).decision, 'block', 'main-luot-moi');
  const trA = ghi('transcript.jsonl', L({ type: 'USER_INPUT', content: '<USER_REQUEST>sửa</USER_REQUEST>' }),
    L({ type: 'PLANNER_RESPONSE', content: 'xong', tool_calls: [{ name: 'write_to_file', args: { TargetFile: 'src/a.ts' } }] }));
  assert.equal(JSON.parse(chay({ conversationId: 'c1', transcriptPath: trA }).out).decision, 'continue', 'main-agy');

  const dem = () => fs.existsSync(DAU) ? fs.readdirSync(DAU).length : 0;
  const truoc = dem();
  assert.equal(chay({ session_id: 'bg1', transcript_path: tr, background_tasks: [{ type: 'subagent', status: 'running' }] }).out, '', 'main-tac-vu-nen');
  assert.equal(dem(), truoc, 'main-tac-vu-nen: không ghi dấu');
  assert.equal(JSON.parse(chay({ session_id: 'bg2', transcript_path: tr, background_tasks: [{ type: 'shell', status: 'running' }] }).out).decision, 'block', 'main-tac-vu-nen: shell vẫn chặn');
  assert.equal(chay({ session_id: 'off', transcript_path: tr }, { ATHENA_VERIFY_GATE: 'off' }).out, '', 'main-tat');
  assert.equal(chay(null, {}, 'not json').out, '', 'main-dau-vao-hong: stdin');
  assert.equal(chay({ session_id: 'h1', transcript_path: path.join(SANDBOX, 'khong-co.jsonl') }).out, '', 'main-dau-vao-hong: thiếu file');
  const txt = path.join(SANDBOX, 'c.txt'); fs.writeFileSync(txt, lines(...SUA));
  assert.equal(chay({ session_id: 'h2', transcript_path: txt }).out, '', 'main-dau-vao-hong: đuôi .txt');

  const trK = ghi('k.jsonl', user('sửa'), asst([edit('src/a.ts'), text('Chữ cuối khác hẳn')]));
  const k = chay({ session_id: 'k1', transcript_path: trK, last_assistant_message: 'Đã sửa xong hàm nhan' });
  assert.equal(k.out, '', 'main-thieu-tin-cuoi'); assert.ok(k.ms < 3000, `main-thieu-tin-cuoi: ${k.ms} ms`);
  assert.equal(JSON.parse(chay({ session_id: 'k2', transcript_path: tr, last_assistant_message: 'Đã sửa xong hàm nhan' }).out).decision, 'block', 'main-thieu-tin-cuoi: có chữ → chặn');

  // payload đo ở T00 (khoá thật, chữ dựng)
  const trD = ghi('d.jsonl', user('sửa'), asst([edit('src/a.ts'), text('Đã sửa xong.')]));
  o = JSON.parse(chay({ session_id: 'd1', transcript_path: trD, cwd: ROOT, scratchpad_dir: SANDBOX, prompt_id: 'p', permission_mode: 'acceptEdits',
    effort: 'medium', hook_event_name: 'Stop', stop_hook_active: false, last_assistant_message: 'Đã sửa xong.', background_tasks: [], session_crons: [] }).out);
  assert.equal(o.decision, 'block', 'main-payload-do');
} finally { fs.rmSync(SANDBOX, { recursive: true, force: true }); fs.rmSync(ROOT, { recursive: true, force: true }); }

console.log('verify-gate selftest: PASS');
