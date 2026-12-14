#!/usr/bin/env node
// Hook `PreToolUse` — chặn agent bỏ qua git hook của project (--no-verify, -n, core.hooksPath, HUSKY=0); hỏi USER trước lệnh git có thể xoá thay đổi chưa commit (reset, clean, restore, stash, checkout -- / .).
//
// Vì sao cần: hook pre-commit / commit-msg / pre-push là cổng chất lượng của project. Model gặp hook đỏ hay lách
// bằng `--no-verify`; dặn bằng lời không đủ, luật phải chặn cứng thì đặt ở tầng hook.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản trong packages/agents-private/{claude,agy,codex}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   Claude Code  →  PreToolUse matcher `Bash` — lệnh ở `tool_input.command`, chặn bằng `permissionDecision: 'deny'`
//   Antigravity  →  PreToolUse — `toolCall.name === 'run_command'`, lệnh ở `args.CommandLine`, chặn bằng `{ decision: 'deny' }`
//
// Rút từ github.com/affaan-m/ecc · scripts/hooks/block-no-verify.js (MIT, © 2026 Affaan Mustafa), bản 2.2.3.
// ponytail: không bắt bash -c / sh -c, eval, subshell `(…)` / `$(…)`, `time git`, alias git, script bọc git, GIT_CONFIG_* env. Thêm khi có ca lách thật.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';

export const REASON =
  'Chặn bỏ qua git hook (--no-verify / -n / core.hooksPath / HUSKY=0). Sửa lỗi hook báo, không lách. Hook sai thật → báo USER.';

const PROTECTED = new Set(['commit', 'push', 'merge', 'rebase', 'cherry-pick', 'am']);
const GLOBAL_WITH_VALUE = new Set(['-C', '--git-dir', '--work-tree', '--namespace']);
const VALUE_SHORT = 'mFCct'; // nhận giá trị
const OPTIONAL_SHORT = 'uS'; // giá trị tuỳ chọn dính liền cờ

/** Tách lệnh thành các đoạn (theo ; & | xuống dòng) rồi thành từ; nháy gộp vào từ, ký tự trong nháy không tách. */
function segments(cmd) {
  const out = [];
  let words = [];
  let cur = '';
  let has = false;
  let q = '';
  const word = () => { if (has) words.push(cur); cur = ''; has = false; };
  const seg = () => { word(); if (words.length) out.push(words); words = []; };
  const s = cmd.replace(/\\\r?\n/g, ' '); // nối dòng bằng backslash = khoảng trắng
  for (let n = 0; n < s.length; n++) {
    const ch = s[n];
    if (q) { if (ch === q) q = ''; else cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; has = true; }
    else if (/\s/.test(ch) && ch !== '\n') word();
    else if (ch === '&' && (/[<>]$/.test(cur) || s[n + 1] === '>')) { cur += ch; has = true; } // 2>&1, >&, <&, &>, &>>
    else if (ch === '|' && s[n + 1] === '&') { seg(); n++; } // |& là một dấu tách
    else if (ch === ';' || ch === '&' || ch === '|' || ch === '\n') seg();
    else { cur += ch; has = true; }
  }
  seg();
  return out;
}

/** Đoạn lệnh git → { sub, i (vị trí sau lệnh con), skip (HUSKY=0 hoặc core.hooksPath) }; không phải git → null. */
function gitCommand(words) {
  let i = 0;
  let skip = false;
  while (i < words.length && /^[A-Za-z_]\w*=/.test(words[i])) { if (words[i] === 'HUSKY=0') skip = true; i++; }
  const base = (words[i] || '').split(/[\\/]/).pop().toLowerCase();
  if (base !== 'git' && base !== 'git.exe') return null;
  i++;
  while (i < words.length && words[i].startsWith('-')) {
    const t = words[i++];
    if (t === '-c') { if (/^core\.hookspath(=|$)/i.test(words[i] || '')) skip = true; i++; }
    else if (GLOBAL_WITH_VALUE.has(t)) i++;
  }
  return { sub: words[i], i: i + 1, skip };
}

/** Lý do chặn nếu một đoạn là lệnh git được bảo vệ bị bỏ qua hook; không → null. */
function checkSegment(words) {
  const g = gitCommand(words);
  if (!g || !PROTECTED.has(g.sub)) return null;
  if (g.skip) return REASON;
  const { sub } = g;
  let i = g.i;
  for (; i < words.length; i++) {
    const t = words[i];
    if (t === '--') break;
    if (t.length >= 6 && '--no-verify'.startsWith(t)) return REASON;
    if (sub !== 'commit' || !/^-[^-]/.test(t)) continue;
    for (let k = 1; k < t.length; k++) {
      const c = t[k];
      if (c === 'n') return REASON;
      if (OPTIONAL_SHORT.includes(c)) break;
      if (VALUE_SHORT.includes(c)) { if (k === t.length - 1) i++; break; }
    }
  }
  return null;
}

/** Lý do chặn lệnh shell, hoặc null khi cho qua. */
export function blockReason(cmd) {
  for (const words of segments(String(cmd || ''))) {
    const r = checkSegment(words);
    if (r) return r;
  }
  return null;
}

export const REASON_PHA_CAY =
  'Lệnh git này có thể xoá thay đổi chưa commit của USER (R-114). Chỉ chạy khi USER đã bảo bằng chữ; cần cây sạch thì dùng worktree.';

/** Lý do hỏi nếu một đoạn là lệnh git có thể xoá thay đổi chưa commit; không → null. */
function destructiveSegment(words) {
  const g = gitCommand(words);
  if (!g) return null;
  const rest = words.slice(g.i);
  const hit = ['reset', 'clean', 'restore'].includes(g.sub)
    || (g.sub === 'stash' && !['list', 'show'].includes(rest[0]))
    || (g.sub === 'checkout' && rest.some((t) => t === '--' || t === '.'));
  return hit ? REASON_PHA_CAY : null;
}

/** Lý do hỏi USER cho lệnh shell phá cây, hoặc null. */
// ponytail: không bắt `git checkout <file>` thiếu `--`, `bash -c`, alias git. Thêm khi có ca lách thật.
export function destructiveReason(cmd) {
  for (const words of segments(String(cmd || ''))) {
    const r = destructiveSegment(words);
    if (r) return r;
  }
  return null;
}

const argOf = (v) => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };

/** Lệnh shell trong payload của hai harness; không phải lệnh shell → null. */
export function shellCommand(payload) {
  const call = payload.toolCall;
  if (call) {
    if (call.name !== 'run_command') return null;
    const cmd = argOf(argOf(call.args)?.CommandLine);
    return typeof cmd === 'string' ? { agy: true, cmd } : null;
  }
  if (payload.tool_name !== 'Bash') return null;
  const cmd = payload.tool_input?.command;
  return typeof cmd === 'string' ? { agy: false, cmd } : null;
}

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }
  const s = shellCommand(payload);
  if (!s) return;
  const denied = blockReason(s.cmd);
  const reason = denied || destructiveReason(s.cmd);
  if (!reason) return;

  process.stdout.write(JSON.stringify(s.agy
    ? { decision: 'deny', reason }
    : { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: denied ? 'deny' : 'ask', permissionDecisionReason: reason } }));
}

if (process.argv[1]?.endsWith('block-no-verify.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
