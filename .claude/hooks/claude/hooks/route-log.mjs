#!/usr/bin/env node
// Hook `Stop` — tóm mỗi phiên thành MỘT dòng số liệu luồng: docs/agent/route-log/<tên>.jsonl
//
// Vì sao cần: luồng trong `dieu-huong` viết theo dự đoán. File này đo thật: đề xuất luồng nào, USER chọn
// luồng nào, các bước đã chạy, bị sửa lưng ở bước nào. `the-diem-luong.mjs` gộp lại thành thẻ điểm.
// KHÔNG ghi lời chat, KHÔNG ghi input tool — chỉ ghi #luồng, tên skill/agent, số đếm.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — file này tồn tại 3 bản GIỐNG HỆT TỪNG BYTE:
//     packages/agents-private/{claude,agy,codex}/hooks/
//     SỬA MỘT BẢN PHẢI SỬA HAI BẢN KIA. Kiểm: `diff -rq packages/agents-private/claude/hooks packages/agents-private/agy/hooks` và vòng `cmp` ở `CLAUDE.md` cho bản `codex`.
//
// Đọc transcript .jsonl của Claude Code, Antigravity và Codex (định dạng: xem `summarize` và `codexEvents` trong signals.mjs).
// ponytail: Antigravity chưa ghi bước `agent:` — chưa thấy lời gọi subagent trong transcript mẫu; thêm khi có mẫu thật.
// ponytail: Codex chưa ghi `chon` (câu trả lời `request_user_input_async` chưa đo) và bước `agent:` (chưa đo `spawn_agent`); thêm khi có mẫu thật.
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { whoAmI } from './who.mjs';
import { HIT, redactPii, isRealUserTurn, isCodexRollout, codexEvents, skillFromCmd, luongIndex, answerFor, agyAnswer } from './signals.mjs';

const LUONG = /^Luồng:\s*(#\d+|khác)(?:\s*[—-]\s*(.+))?$/m;
const SO = /#(\d+)/;
const MAX_STEPS = 60;
const ROUTE = process.env.ATHENA_ROUTE_SKILL || 'dieu-huong';

const textOf = (c) => typeof c === 'string' ? c
  : Array.isArray(c) ? c.filter((b) => b?.type === 'text').map((b) => b.text || '').join('\n') : '';

// Antigravity: lời USER bọc trong `<USER_REQUEST>…</USER_REQUEST>`; giá trị trong `args` của lời gọi tool là chuỗi JSON.
const userRequest = (c) => String(c || '').match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/)?.[1] ?? String(c || '');
const argOf = (v) => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };
// Mọi kết quả ask_question thật đã thấy có ĐÚNG khuôn này; đáp án nhiều dòng (chưa thấy mẫu) sẽ bị bỏ. Ghép kết quả
// theo thứ tự (không id) nên output tool khác trượt lên chỉ lọt khi TOÀN BỘ output trùng khuôn.
// Đuôi `[\r\n]*$`, không `\s*$`: `\s*` chồng lên `[^\r\n]*` thành O(n²) khi đáp án có chuỗi dấu cách dài.
const KQ_HOI = /^Created At: [^\r\n]*\r?\nCompleted At: [^\r\n]*(?:\r?\nA\d+: [^\r\n]*)+[\r\n]*$/;

// Antigravity thật ghi nhãn `(Recommended) Tra cứu · #1 — mô tả` (ask_question không có ô mô tả) → nhận cả hai dấu.
const deXuatOf = (opts) => opts.find((l) => /\((?:Đề xuất|Recommended)\)/.test(l))?.match(SO);
// Chỉ tính là chọn khi answer đúng một nhãn đã đưa; gõ tự do → tu-do.
const chonOf = (a, opts) => {
  const m = opts.some((l) => l === a || l.replace(/\s*\(Đề xuất\)$/, '') === a) ? a.match(SO) : null;
  return m ? `#${m[1]}` : 'tu-do';
};

// File ghi nằm trong repo và ngoài hiện vật (docs/artifact/, docs/agent/)? Đường dẫn tuyệt đối chỉ xét khi dưới `repo`.
const suaNgoaiHienVat = (p, repo) => {
  p = String(p || '').replace(/[\x5c]/g, '/');
  if (/^([/]|[A-Za-z]:[/])/.test(p)) {
    const r = repo.replace(/[\x5c]/g, '/') + '/';
    if (r === '/' || !p.startsWith(r)) return false;
    p = p.slice(r.length);
  }
  return !!p && !/^docs[/](artifact|agent)[/]/.test(p);
};

/**
 * Tóm transcript JSONL thành số liệu luồng. Thuần, không I/O — selftest gọi thẳng.
 * Đọc cả hai định dạng: Claude Code (`type: assistant | user`) và Antigravity (`type: PLANNER_RESPONSE | GENERIC |
 * USER_INPUT`, xác minh trên transcript thật 2026-10-09). Antigravity: lời gọi tool không có id — kết quả là các dòng
 * `GENERIC` nối sau theo đúng thứ tự `tool_calls`; skill nạp bằng `view_file` tới `…/skills/<tên>/SKILL.md`;
 * câu hỏi `ask_question` không có header → câu hỏi luồng là câu mà mọi nhãn mang `#N` và một nhãn có "(Đề xuất)" hoặc
 * "(Recommended)"; trả lời ở dòng `A<i>: `.
 */
export function summarize(raw, repo = '') {
  // ponytail: sua_file chỉ đo Claude (null = chưa đo); Antigravity, Codex chưa có transcript mẫu của lời gọi sửa file.
  const s = { de_xuat: null, chon: null, luong: [], khac: '', steps: [], sua: [], turns: 0, out_tok: 0, commit: false, gate: null, sua_file: null };
  const step = (x) => { if (s.steps.length < MAX_STEPS) s.steps.push(x); };
  const ghiLuong = (t) => {
    const m = (t || '').match(LUONG);
    if (!m) return;
    if (s.luong.at(-1) !== m[1]) s.luong.push(m[1]);
    if (m[1] === 'khác' && m[2]) s.khac = redactPii(m[2]).slice(0, 80);
  };
  const luotUser = (t) => {
    if (!isRealUserTurn(t)) return;
    s.turns++;
    if (s.turns > 1 && HIT.test(t)) s.sua.push(s.steps.at(-1) || 'dau');
  };
  let askId = null;
  let askOpts = [];
  let askQ = '';
  let cho = []; // Antigravity: lời gọi đang chờ dòng GENERIC, theo thứ tự; phần tử khác null = câu hỏi luồng
  // Gate đầu phiên: lời gọi tool đầu tiên của phiên có phải skill điều hướng không (tính cả phiên mở bằng lệnh slash).
  let first = null, called = false;
  if (isCodexRollout(raw)) {
    for (const e of codexEvents(raw)) {
      if (e.k === 'user') luotUser(e.text);
      else if (e.k === 'assistant') ghiLuong(e.text);
      else {
        const skill = skillFromCmd(e.cmd);
        if (first === null) first = skill === ROUTE ? 'route' : 'other';
        if (skill === ROUTE) called = true;
        if (skill) step(`skill:${skill}`);
        if (/\bgit\s+commit\b/.test(e.cmd)) { step('commit'); s.commit = true; }
        if (e.name === 'request_user_input_async' && !s.de_xuat) {
          for (const q of Array.isArray(e.args.questions) ? e.args.questions : []) {
            const opts = (Array.isArray(q?.options) ? q.options : []).map((op) => String(op?.label ?? op));
            const m = opts.length && opts.every((l) => SO.test(l)) ? deXuatOf(opts) : null;
            if (m) { s.de_xuat = `#${m[1]}`; break; }
          }
        }
      }
    }
  } else for (const line of raw.split('\n')) {
    let o; try { o = JSON.parse(line); } catch { continue; }
    const c = o.message?.content;
    if (o.type === 'assistant') {
      s.sua_file ??= false;
      s.out_tok += o.message?.usage?.output_tokens || 0;
      for (const b of Array.isArray(c) ? c : []) {
        if (b?.type === 'text') ghiLuong(b.text);
        else if (b?.type === 'tool_use') {
          const i = b.input || {};
          const q = b.name === 'AskUserQuestion' ? i.questions?.[luongIndex(i.questions)] : null;
          const route = b.name === 'Skill' && i.skill === ROUTE;
          if (first === null) first = route ? 'route' : 'other';
          if (route) called = true;
          if (b.name === 'Skill') step(`skill:${i.skill}`);
          else if (b.name === 'Agent' || b.name === 'Task') step(`agent:${i.subagent_type || 'general-purpose'}`);
          else if (/^(Bash|PowerShell)$/.test(b.name) && /\bgit\s+commit\b/.test(i.command || '')) { step('commit'); s.commit = true; }
          else if (/^(Edit|Write|NotebookEdit)$/.test(b.name)) { if (suaNgoaiHienVat(i.file_path || i.notebook_path, repo)) s.sua_file = true; }
          else if (q) {
            askId = b.id;
            askQ = q.question;
            askOpts = (q.options || []).map((op) => op.label || '');
            const m = deXuatOf(askOpts);
            if (m && !s.de_xuat) s.de_xuat = `#${m[1]}`;
          }
        }
      }
    } else if (o.type === 'user') {
      for (const b of Array.isArray(c) ? c : []) {
        if (b?.type !== 'tool_result' || !askId || b.tool_use_id !== askId) continue;
        if (!s.chon) s.chon = chonOf(answerFor(textOf(b.content), askQ), askOpts);
        askId = null;
      }
      luotUser(textOf(c));
    } else if (o.type === 'PLANNER_RESPONSE') {
      s.out_tok += o.output_tokens || 0;
      ghiLuong(o.content);
      cho = [];
      for (const tc of o.tool_calls || []) {
        const a = tc?.args || {};
        const skill = tc?.name === 'view_file'
          ? String(argOf(a.AbsolutePath) || '').match(/[\x5c/]skills[\x5c/]([^\x5c/]+)[\x5c/]SKILL\.md$/i)?.[1] : null;
        if (first === null) first = skill === ROUTE ? 'route' : 'other';
        if (skill === ROUTE) called = true;
        if (skill) step(`skill:${skill}`);
        else if (tc?.name === 'run_command' && /\bgit\s+commit\b/.test(String(argOf(a.CommandLine) || ''))) { step('commit'); s.commit = true; }
        let hoi = null;
        if (tc?.name === 'ask_question') {
          const qs = argOf(a.questions);
          const qi = luongIndex(qs);
          if (qi >= 0) {
            hoi = { qi, opts: (qs[qi].options || []).map(String) };
            const m = deXuatOf(hoi.opts);
            if (m && !s.de_xuat) s.de_xuat = `#${m[1]}`;
          }
        }
        cho.push(hoi);
      }
    } else if (o.type === 'GENERIC') {
      const hoi = cho.shift();
      // KQ_HOI chốt đây là kết quả ask_question thật — ghép theo thứ tự, không id.
      if (!hoi || s.chon || !KQ_HOI.test(String(o.content || ''))) continue;
      s.chon = chonOf(agyAnswer(o.content, hoi.qi), hoi.opts);
    } else if (o.type === 'USER_INPUT') {
      cho = [];
      luotUser(userRequest(o.content));
    }
  }
  s.gate = first === 'route' ? 'dau' : called ? 'muon' : s.luong.length ? 'luong' : 'thieu';
  return s;
}

function repoRoot(payload) {
  const cands = [process.env.CLAUDE_PROJECT_DIR, payload.cwd, process.cwd()].filter(Boolean);
  for (const c of cands) {
    try { return execFileSync('git', ['-C', c, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim(); }
    catch { /* thử cái tiếp */ }
  }
  return null;
}

/** Ghi đè dòng cùng conv — Stop nổ nhiều lần mỗi phiên. Ghi file tạm rồi rename. */
function upsert(file, row) {
  const key = `"conv":${JSON.stringify(row.conv)}`;
  let keep = [];
  try { keep = fs.readFileSync(file, 'utf8').split('\n').filter((l) => l && !l.includes(key)); } catch { /* chưa có */ }
  keep.push(JSON.stringify(row));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, keep.join('\n') + '\n');
  fs.renameSync(tmp, file);
}

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }
  const tr = payload.transcript_path || payload.transcriptPath;
  if (!tr || !tr.endsWith('.jsonl')) return;
  const repo = repoRoot(payload);
  if (!repo) return;
  let raw; try { raw = fs.readFileSync(tr, 'utf8'); } catch { return; }
  const s = summarize(raw, repo);
  if (!s.turns) return;
  const who = whoAmI(repo);
  // Antigravity: file transcript luôn tên `transcript.jsonl` → khoá theo `conversationId`, không theo tên file.
  const conv = payload.conversationId || payload.session_id || payload.sessionId || path.basename(tr, '.jsonl');
  const file = path.join(repo, process.env.ATHENA_ROUTE_LOG_DIR || path.join('docs', 'agent', 'route-log'), `${who}.jsonl`);
  try { upsert(file, { ts: new Date().toISOString(), ai: who, conv, ...s }); } catch { /* kệ */ }
}

if (process.argv[1]?.endsWith('route-log.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
