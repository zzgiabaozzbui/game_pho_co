#!/usr/bin/env node
// Hook `Stop` — chặn lượt kết thúc bằng câu hỏi chọn phương án viết bằng chữ, bắt hỏi lại bằng tool hỏi (R-138).
//
// Vì sao cần: `grilling` dặn "one at a time" → agent viết "Bạn chọn A, B hay C?" mỗi lượt một câu,
// USER trả lời từng tin, tốn token. Luật dặn bằng lời sẽ trôi → đặt ở tầng hook.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản trong packages/agents-private/{claude,agy,codex}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   Claude Code  →  Stop; trả `{"decision":"block"}`, chống lặp bằng `stop_hook_active`
//   Antigravity  →  Stop; trả `{"decision":"continue"}`. Không dựa `executionNum`: chưa đo nó đếm theo lượt hay cộng
//                   dồn cả hội thoại (cộng dồn thì guard `> 1` làm hook im từ lượt 2). Schema transcript agy: xem route-log.mjs (xác minh 2026-10-09).
//   Codex        →  Stop; trả `{"decision":"block"}`, chống lặp bằng `stop_hook_active`. Transcript `rollout-*.jsonl`: xem `codexEvents` trong signals.mjs (đo 2026-10-14).
// ponytail: nhận câu hỏi theo mẫu chữ (danh sách A./B., "chọn", "A hay B") — câu hỏi viết khác mẫu lọt, câu
// tu từ khớp mẫu bị chặn nhầm. Siết mẫu khi có ca thật.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isRealUserTurn, isCodexRollout, codexEvents } from './signals.mjs';

// R-131 cho phép kết câu trả lời bằng một dòng hỏi có/không về sơ đồ / HTML.
const NGOAI_LE = /^\s*\**\s*(Vẽ sơ đồ|Làm trang HTML tương tác)\?\s*\**\s*$/i;
const LUA_CHON = /^\s*(?:[-*]\s+)?\**\s*[A-D][.)]\**\s/;
// Câu hỏi chọn không kèm danh sách: "A hay B", "chọn … nào", "phương án / cách nào". Chữ "chọn" đứng riêng không tính —
// "Tôi đã chọn X. Bạn đồng ý không?" là câu có/không.
const HOI_CHON = /\b[A-D]\s*(?:,|hay|hoặc|or)\s*[A-D]\b|(?:chọn|phương án|cách|hướng)\s+(?:\S+\s+)?nào|which (?:option|one)/iu;
const DUOI = 8;  // câu hỏi + danh sách lựa chọn nằm trong ngần ấy dòng cuối

export const REASON =
  'R-138: lượt vừa rồi kết bằng câu hỏi chọn phương án viết bằng chữ. Hỏi lại bằng tool hỏi (Claude `AskUserQuestion` · ' +
  'Antigravity `ask_question` · Codex `request_user_input_async`): gom mọi câu ' +
  'độc lập vào một response (Claude ≤ 4 câu mỗi lần gọi, nhiều hơn → gọi song song), mỗi câu có lựa chọn, đề xuất đặt đầu. ' +
  'Không nhắc lại nội dung đã viết.';

const HOI = new Set(['AskUserQuestion', 'ask_question', 'request_user_input_async']);
// Antigravity: lời USER bọc trong `<USER_REQUEST>…</USER_REQUEST>`.
const userRequest = (c) => String(c || '').match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/)?.[1] ?? String(c || '');

const textOf = (c) => typeof c === 'string' ? c
  : Array.isArray(c) ? c.filter((b) => b?.type === 'text').map((b) => b.text || '').join('\n') : '';

/** Đoạn chữ có kết bằng câu hỏi chọn phương án không. */
export function asksChoice(text) {
  const lines = String(text || '').replace(/```[\s\S]*?```/g, '').split('\n')
    .filter((l) => l.trim() && !NGOAI_LE.test(l));
  // Câu hỏi có thể đứng trước danh sách ("Chọn cách nào?" rồi A./B.) hoặc sau nó.
  const tail = lines.slice(-DUOI);
  const qs = tail.filter((l) => l.includes('?'));
  if (!qs.length) return false;
  return qs.some((l) => HOI_CHON.test(l)) || tail.filter((l) => LUA_CHON.test(l)).length >= 2;
}

/** Quét transcript JSONL (Claude Code, Antigravity hoặc Codex): `block` = lượt cuối cần chặn, `turns` = số lượt USER. Thuần. */
export function scan(raw) {
  let asked = false, last = '', turns = 0;
  if (isCodexRollout(raw)) {
    for (const e of codexEvents(raw)) {
      if (e.k === 'user') { if (isRealUserTurn(e.text)) { asked = false; last = ''; turns++; } }
      else if (e.k === 'call') { if (HOI.has(e.name)) asked = true; }
      else if (e.text.trim()) last = e.text;
    }
    return { block: !asked && asksChoice(last), turns };
  }
  for (const line of String(raw).split('\n')) {
    let o; try { o = JSON.parse(line); } catch { continue; }
    const c = o.message?.content;
    if (o.type === 'user') {
      if (isRealUserTurn(textOf(c))) { asked = false; last = ''; turns++; }
    } else if (o.type === 'assistant') {
      for (const b of Array.isArray(c) ? c : []) {
        if (b?.type === 'tool_use' && HOI.has(b.name)) asked = true;
        else if (b?.type === 'text' && b.text?.trim()) last = b.text;
      }
    } else if (o.type === 'USER_INPUT') {
      if (isRealUserTurn(userRequest(o.content))) { asked = false; last = ''; turns++; }
    } else if (o.type === 'PLANNER_RESPONSE') {
      if ((o.tool_calls || []).some((tc) => HOI.has(tc?.name))) asked = true;
      if (String(o.content || '').trim()) last = String(o.content);
    }
  }
  return { block: !asked && asksChoice(last), turns };
}

export const shouldBlock = (raw) => scan(raw).block;

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }
  // Chống lặp: Claude `stop_hook_active`; mọi harness còn trần cứng một lần mỗi lượt USER (dưới).
  if (payload.stop_hook_active) return;
  // Payload Claude dùng snake_case (`session_id`), agy camelCase.
  const agy = !!(payload.conversationId || payload.transcriptPath || payload.executionNum !== undefined);
  const tr = payload.transcript_path || payload.transcriptPath;
  if (!tr || !tr.endsWith('.jsonl')) return;
  let raw; try { raw = fs.readFileSync(tr, 'utf8'); } catch { return; }
  const { block, turns } = scan(raw);
  if (!block) return;
  // Trần cứng, không dựa vào cờ của harness: mỗi lượt USER chặn tối đa một lần — đã có dấu cho lượt này thì im.
  const id = String(payload.session_id || payload.conversationId || path.basename(tr, '.jsonl')).replace(/[^\w.-]/g, '_');
  const dau = path.join(process.env.ATHENA_ASK_BATCH_DIR || path.join(os.tmpdir(), 'athena-ask-batch'), id);
  try { if (fs.readFileSync(dau, 'utf8') === String(turns)) return; } catch { /* chưa có dấu */ }
  try { fs.mkdirSync(path.dirname(dau), { recursive: true }); fs.writeFileSync(dau, String(turns)); } catch { return; }
  process.stdout.write(JSON.stringify({ decision: agy ? 'continue' : 'block', reason: REASON }));
}

if (process.argv[1]?.endsWith('ask-batch.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
