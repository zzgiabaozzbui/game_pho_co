#!/usr/bin/env node
// Hook `PreToolUse` — ghi lại mỗi lần một skill được gọi.
//
// Vì sao cần: skill chỉ được gọi khi agent tự nhận ra qua DÒNG MÔ TẢ của nó.
// Skill viết hay mà mô tả dở thì không bao giờ chạy, và không ai biết — vì không
// có dấu vết nào. File log này trả lời đúng một câu hỏi: skill nào đang chết.
// Nguồn ý tưởng: claude.com/blog/lessons-from-building-claude-code-how-we-use-skills
//
// ⚠️  BẢN SAO ĐỒNG BỘ — file này tồn tại 3 bản GIỐNG HỆT TỪNG BYTE:
//     packages/agents-private/{claude,agy,codex}/hooks/
//     APM không chia sẻ script giữa hai package (mỗi package deploy script của riêng nó) →
//     SỬA MỘT BẢN PHẢI SỬA HAI BẢN KIA. Kiểm cả hai cặp: `diff -rq packages/agents-private/claude/hooks packages/agents-private/agy/hooks` và `diff -rq packages/agents-private/claude/hooks packages/agents-private/codex/hooks`.
//
//   Claude Code  →  packages/agents-private/claude/.apm/hooks/athena.json  PreToolUse matcher `Skill` — đọc `tool_input.skill`
//   Antigravity  →  packages/agents-private/agy/.apm/hooks/athena.json     PreToolUse (mọi tool) — không có tool Skill, agent
//                   nạp skill bằng cách đọc `.agents/skills/<tên>/SKILL.md` → bắt đường đó trong payload
// ponytail: dò đường SKILL.md trong cả payload, không biết tên trường của Antigravity — agent SỬA một SKILL.md
// cũng bị ghi là "gọi skill". Chấp nhận; đo tên trường thật rồi siết khi log nhiễu.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { whoAmI } from './who.mjs';
import { redactPii } from './signals.mjs';

// `[\\/]+`: đường Windows qua JSON.stringify thành hai dấu `\` liền nhau.
const SKILL_PATH = /[\\/]+skills[\\/]+([\w.-]+)[\\/]+SKILL\.md/i;

/** Tên skill từ payload PreToolUse của cả hai harness, hoặc '' nếu lượt này không gọi skill. */
export function skillOf(payload) {
  const input = payload.tool_input || payload.toolInput || {};
  // Tên trường có thể đổi giữa các bản Claude Code — thử vài biến thể rồi mới bỏ.
  const direct = input.skill || input.name || input.skill_name || '';
  if (direct) return String(direct);
  const m = JSON.stringify(payload).match(SKILL_PATH);
  return m ? m[1] : '';
}

/** Dòng log JSON `{ t, skill, args }`; `args` qua `redactPii` rồi mới cắt 200 ký tự — file log phải commit (R-172). */
export function rowOf(payload, skill, now) {
  const input = payload.tool_input || payload.toolInput || {};
  return JSON.stringify({
    t: now.toISOString(),
    skill,
    args: typeof input.args === 'string' ? redactPii(input.args).slice(0, 200) : '',
  });
}

function repoRoot(payload) {
  const ws = Array.isArray(payload.workspacePaths) ? payload.workspacePaths[0] : null;
  const cands = [process.env.CLAUDE_PROJECT_DIR, payload.cwd, ws, process.cwd()].filter(Boolean);
  for (const c of cands) {
    try {
      return execFileSync('git', ['-C', c, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
    } catch { /* thử cái tiếp */ }
  }
  return null;
}

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }

  // Antigravity gọi hook này ở MỌI tool → lọc trước khi tốn một lần spawn git.
  const skill = skillOf(payload);
  if (!skill) return;

  const repo = repoRoot(payload);
  if (!repo) return;

  const row = rowOf(payload, skill, new Date());

  const who = whoAmI(repo);
  const out = path.join(repo, process.env.ATHENA_SKILL_LOG_DIR || path.join('docs', 'agent', 'skill-log'), `${who}.jsonl`);
  try {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.appendFileSync(out, row + '\n');
  } catch { /* ghi hỏng thì thôi, không chặn việc */ }
}

if (process.argv[1]?.endsWith('skill-log.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
