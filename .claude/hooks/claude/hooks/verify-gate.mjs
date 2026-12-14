#!/usr/bin/env node
// Hook `Stop` — chặn kết thúc lượt khi lượt đã sửa file (hoặc giao agent sửa code) mà sau lần sửa cuối chưa chạy lệnh verify (R-119).
//
// Vì sao cần: R-119 chỉ là lời dặn ("chưa chạy verify thì đừng báo xong"), agent vẫn báo xong → đặt ở tầng hook.
//
// ⚠️ BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   Claude Code  →  Stop; trả `{"decision":"block"}`. Không đọc `stop_hook_active`: trần một lần mỗi lượt USER bằng dấu riêng.
//   Antigravity  →  Stop; trả `{"decision":"continue"}`.
// ponytail: sửa file bằng lệnh shell (sed, tee, >) không thấy — chỉ tool ghi file và agent `*-dev` / `quick-fix` được tính.
// ponytail: nhận verify theo chữ trong lệnh (test, lint, build…); lệnh chạy đỏ vẫn tính là đã verify; lệnh `mkdir`/`cp`/`mv`/`touch`/`cd` và `npm|pnpm|yarn i|install|add` không tính; `jest`, `mocha`, `biome ci` chưa nằm trong danh sách từ.
// ponytail: Codex chưa đăng ký — chưa đo cách Codex ghi lần sửa file vào rollout.
// ponytail: chỉ bỏ qua tác vụ nền loại `subagent`, `workflow`; loại khác (`shell`…) vẫn chặn.
// ponytail: nhánh Antigravity chỉ thử trên transcript dựng, chưa đo phiên thật, không có bước chờ tin cuối.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isRealUserTurn } from './signals.mjs';
import { repoRoot } from './test-lock.mjs';

export const REASON =
  'R-119: lượt này đã sửa file hoặc giao agent sửa code, nhưng sau lần sửa cuối chưa chạy lệnh verify. Chạy lệnh verify của đúng artifact vừa sửa ' +
  '(test, typecheck, lint, build, selftest, check-kit…), rồi báo lệnh và dòng kết quả. Artifact không có lệnh verify, hoặc đang chờ USER duyệt → ' +
  'nói rõ lý do rồi kết thúc lượt.';

const NOT_VERIFY = new Set(['git', 'cat', 'rg', 'grep', 'ls', 'echo', 'head', 'tail', 'find', 'wc', 'rm', 'test', '[', 'get-content',
  'select-string', 'get-childitem', 'test-path', 'write-host',
  'mkdir', 'cp', 'mv', 'touch', 'cd']);
const INSTALL = /^(?:npm|pnpm|yarn)\s+(?:i|install|add)(?![\w-])/;
const VERIFY_WORD = /(?<![A-Za-z0-9])(?:test|typecheck|lint|build|verify|check|audit|tsc|selftest|vitest|pytest|eslint)(?![A-Za-z0-9])/i;
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const AGY_EDIT_TOOLS = new Set(['write_to_file', 'replace_file_content', 'multi_replace_file_content']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);

const textOf = (c) => typeof c === 'string' ? c
  : Array.isArray(c) ? c.filter((b) => b?.type === 'text').map((b) => b.text || '').join('\n') : '';
// Antigravity: lời USER bọc trong `<USER_REQUEST>…</USER_REQUEST>`; giá trị trong `args` của lời gọi tool có thể là chuỗi JSON (như route-log.mjs).
const userRequest = (c) => String(c || '').match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/)?.[1] ?? String(c || '');
const argOf = (v) => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };

/** Lệnh shell có phải lệnh verify (test, typecheck, lint, build…) không. */
export function isVerifyCommand(cmd) {
  if (typeof cmd !== 'string') return false;
  return cmd.replace(/'[^']*'|"[^"]*"/g, '').split(/&&|\|\||;|\||\r?\n/).some((seg) => {
    const s = seg.trim().toLowerCase();
    return !NOT_VERIFY.has(s.split(/\s+/)[0]) && !INSTALL.test(s) && VERIFY_WORD.test(s);
  });
}

/** File vừa sửa có đòi verify không: ngoài repo, `docs/`, `.claude|.agents|.codex`, `.md` ngoài `.apm/` thì không. */
export function needsVerify(file, root) {
  if (!file) return false;
  const rel = path.relative(root, path.resolve(root, file)).replace(/\\/g, '/');
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return false;
  const parts = rel.split('/');
  if (parts[0] === 'docs' || ['.claude', '.agents', '.codex'].includes(parts[0])) return false;
  return !(/\.md$/i.test(rel) && !parts.includes('.apm'));
}

/** Quét transcript JSONL (Claude Code hoặc Antigravity): `block` = lượt cuối còn sửa chưa verify, `turns` = số lượt USER, `last` = chữ cuối assistant. Thuần. */
export function scan(raw, root) {
  let turns = 0, last = '';
  const edits = new Set();  // lần sửa còn hiệu lực theo id lời gọi; lời gọi báo lỗi thì bỏ đúng id đó
  const addEdit = (id) => edits.add(id ?? Symbol());
  for (const line of String(raw).split(/\r?\n/)) {
    let o; try { o = JSON.parse(line); } catch { continue; }
    const c = o.message?.content;
    if (o.type === 'user') {
      const t = textOf(c);
      if (!o.isMeta && !/^\s*Stop hook feedback/.test(t) && isRealUserTurn(t)) { edits.clear(); turns++; }
      for (const b of Array.isArray(c) ? c : []) {
        if (b?.type === 'tool_result' && b.is_error) edits.delete(b.tool_use_id);
      }
    } else if (o.type === 'assistant') {
      for (const b of Array.isArray(c) ? c : []) {
        const i = b?.input || {};
        if (b?.type === 'text') { if (b.text?.trim()) last = b.text; }
        else if (b?.type !== 'tool_use') continue;
        else if (EDIT_TOOLS.has(b.name)) { if (needsVerify(i.file_path || i.notebook_path, root)) addEdit(b.id); }
        else if (b.name === 'Agent' || b.name === 'Task') { if (/(-dev|^quick-fix)$/.test(i.subagent_type || '')) addEdit(b.id); }
        else if (SHELL_TOOLS.has(b.name) && isVerifyCommand(i.command)) edits.clear();
      }
    } else if (o.type === 'USER_INPUT') {
      if (isRealUserTurn(userRequest(o.content))) { edits.clear(); turns++; }
    } else if (o.type === 'PLANNER_RESPONSE') {
      for (const tc of o.tool_calls || []) {
        const a = tc?.args || {};
        if (AGY_EDIT_TOOLS.has(tc?.name) && needsVerify(argOf(a.TargetFile), root)) addEdit();
        else if (tc?.name === 'run_command' && isVerifyCommand(argOf(a.CommandLine))) edits.clear();
      }
      if (String(o.content || '').trim()) last = String(o.content);
    }
  }
  return { block: edits.size > 0, turns, last };
}

// So 80 ký tự đầu đã trim của chuỗi ngắn hơn với chuỗi dài hơn.
const sameText = (a, b) => { const [s, l] = a.length <= b.length ? [a, b] : [b, a]; return l.includes(s.trim().slice(0, 80)); };
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }
  if (process.env.ATHENA_VERIFY_GATE === 'off') return;
  if (Array.isArray(payload.background_tasks) && payload.background_tasks.some((t) => t?.type === 'subagent' || t?.type === 'workflow')) return;
  // Payload Claude dùng snake_case (`session_id`), agy camelCase.
  const agy = !!(payload.conversationId || payload.transcriptPath || payload.executionNum !== undefined);
  const tr = payload.transcript_path || payload.transcriptPath;
  if (!tr || !tr.endsWith('.jsonl')) return;
  const start = process.env.CLAUDE_PROJECT_DIR || payload.workspacePaths?.[0] || payload.cwd || process.cwd();
  const root = repoRoot(start) || start;
  const doc = () => scan(fs.readFileSync(tr, 'utf8'), root);
  let r; try { r = doc(); } catch { return; }
  // Tin cuối có thể chưa vào transcript lúc Stop: chờ tối đa 2 giây, hết hạn thì không chặn (Antigravity không có bước chờ).
  const msg = String(payload.last_assistant_message || '');
  for (let n = 0; !agy && msg.trim() && !(r.last && sameText(msg, r.last)); n++) {
    if (n >= 20) return;
    sleep(100);
    try { r = doc(); } catch { return; }
  }
  if (!r.block) return;
  // Trần cứng: mỗi lượt USER chặn tối đa một lần — đã có dấu cho lượt này thì im.
  const id = String(payload.session_id || payload.conversationId || path.basename(tr, '.jsonl')).replace(/[^\w.-]/g, '_');
  const dau = path.join(process.env.ATHENA_VERIFY_GATE_DIR || path.join(os.tmpdir(), 'athena-verify-gate'), id);
  try { if (fs.readFileSync(dau, 'utf8') === String(r.turns)) return; } catch { /* chưa có dấu */ }
  try { fs.mkdirSync(path.dirname(dau), { recursive: true }); fs.writeFileSync(dau, String(r.turns)); } catch { return; }
  process.stdout.write(JSON.stringify({ decision: agy ? 'continue' : 'block', reason: REASON }));
}

if (process.argv[1]?.endsWith('verify-gate.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
