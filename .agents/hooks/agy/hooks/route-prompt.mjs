#!/usr/bin/env node
// Hook đầu phiên — nhắc agent gọi skill điều hướng ở tin đầu tiên, kèm khối trạng thái task từ docs/artifact/index.json và cảnh báo khi .gitignore bỏ qua thư mục log (R-172).
//
// ⚠️  BẢN SAO ĐỒNG BỘ — ba bản hooks/ trong agents-private/{claude,agy,codex} GIỐNG HỆT TỪNG BYTE.
//     APM deploy script riêng theo package → sửa một bản phải chép sang hai bản còn lại.
//
//   Claude Code  →  packages/agents-private/claude/.apm/hooks/athena.json  SessionStart (startup|clear; compact → argv compact)  `node … route-prompt.mjs`
//   Antigravity  →  packages/agents-private/agy/.apm/hooks/athena.json     PreInvocation                 `node … route-prompt.mjs antigravity`
//
// Tên skill đích đọc từ env ATHENA_ROUTE_SKILL, mặc định `dieu-huong` — project consumer đổi
// tên skill điều hướng của mình thì set env này, không sửa script.
//
// Claude: SessionStart chỉ nổ một lần mỗi phiên → in thẳng text (+ khối trạng thái và cảnh báo log bị gitignore nếu có).
// Antigravity: không có SessionStart; PreInvocation nổ MỌI lượt → đánh dấu theo conversationId, chỉ tiêm lần đầu (+ khối trạng thái và cảnh báo log nếu có).
// ponytail: file đánh dấu trong os.tmpdir() không bao giờ dọn — mỗi hội thoại một file rỗng; dọn khi tmp thành vấn đề.
// Không bao giờ throw: hook lỗi không được chặn việc.
// pretool còn khoá ghi file khi phiên ở luồng chỉ đọc #1 / #2 (dòng đầu `Luồng: #1|#2` của main, hoặc USER chọn) cho tới
// khi USER chọn luồng khác (câu hỏi `Luồng`, gõ `Luồng: #N` / `*-dev` / lệnh slash); ngoại lệ `docs/artifact/` và file
// ngoài repo. Tắt: env ATHENA_ROUTE_LOCK=off.
// ponytail: chỉ chặn tool ghi file của Claude / Antigravity; sửa qua Bash, PowerShell hoặc Codex `apply_patch` vẫn lọt —
// đo bằng route-log, chặn thêm khi số liệu cho thấy agent lách. Text `Luồng:` và lời gọi ghi file trong cùng một message
// có thể chưa kịp ghi vào transcript khi PreToolUse chạy (chưa đo) → lần ghi đó lọt.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { agyAnswer, answerFor, luongIndex } from './signals.mjs';
import { norm, repoRoot, writeTarget } from './test-lock.mjs';

const SKILL = process.env.ATHENA_ROUTE_SKILL || 'dieu-huong';
export const MSG = `TIN ĐẦU PHIÊN: yêu cầu chỉ đọc (hỏi, tra cứu, giải thích, không sửa file) → dòng đầu câu trả lời là \`Luồng: #1\`, không gọi Skill \`${SKILL}\`. Review rule / skill / agent / hook / code, câu hỏi về luồng hoặc agent, và yêu cầu khác → trước khi làm bất cứ gì, gọi Skill \`${SKILL}\`.`;
export const MSG_COMPACT = `VỪA NÉN CONTEXT: không gọi lại Skill \`${SKILL}\`; đang chạy plan thì nối lại từ intent.md / progress.md (chay-plan.md §9).`;
const DENY = 'Chưa chốt Luồng cho yêu cầu triển khai. Gọi `dieu-huong`, hỏi USER chọn luồng và chờ câu trả lời trước khi đọc repo hoặc sửa file. Nếu thiếu transcript hoặc tool hỏi, báo rõ giới hạn; không tự coi “bắt đầu làm” là duyệt plan.';
const DENY_DOC = 'Phiên đang ở luồng chỉ đọc (#1 hỏi đáp / #2 research). Muốn sửa file ngoài docs/artifact/ → gọi `dieu-huong`, hỏi USER chọn lại Luồng bằng câu hỏi header `Luồng` (hoặc USER gõ `Luồng: #N`), chờ câu trả lời rồi mới sửa. Dòng `Luồng:` tự in không mở khoá. Chặn nhầm → USER đặt env ATHENA_ROUTE_LOCK=off.';

const withBlock = (msg, block) => block ? `${msg}\n${block}` : msg;

/** Trả chuỗi cần in cho Antigravity, hoặc null nếu hội thoại này đã được nhắc. `block`: chuỗi, hoặc hàm chỉ chạy khi hội thoại chưa được nhắc. */
export function antigravityOutput(payload, dir = os.tmpdir(), block = '') {
  const id = String(payload.conversationId || '').replace(/\W/g, '');
  if (!id) return null;
  const mark = path.join(dir, `athena-route-${id}`);
  if (fs.existsSync(mark)) return null;
  fs.writeFileSync(mark, '');
  return JSON.stringify({ injectSteps: [{ ephemeralMessage: withBlock(MSG, typeof block === 'function' ? block() : block) }] });
}

const LIVE = ['Doing', 'Blocked', 'Chờ-user'];

/** Mục `- ` của `## <title>` trong progress.md (bỏ "- " đầu, gộp dòng nối thụt lề, bỏ "Chưa có."); không đọc được → []. */
function sectionLines(root, file, title) {
  try {
    const section = fs.readFileSync(path.join(root, file), 'utf8').split(/^## /m).find((s) => s.startsWith(title));
    const items = [];
    for (const l of (section || '').split(/\r?\n/)) {
      if (l.startsWith('- ')) items.push(l.slice(2));
      else if (items.length && /^\s+\S/.test(l)) items[items.length - 1] += ` ${l.trim()}`;
    }
    return items.filter((l) => !/^Chưa có\.?$/.test(l));
  } catch { return []; }
}

/** Dòng NHỊP từ nhip trong docs/du-an/lo-trinh.json (consumer tự khai); không khai, sai dạng, thiếu index.json (kanban) hoặc lỗi → ''. */
export function nhipLine(root, today = new Date().toLocaleDateString('sv-SE')) {
  try {
    const { nhip, sprint } = JSON.parse(fs.readFileSync(path.join(root, 'docs/du-an/lo-trinh.json'), 'utf8'));
    const soNguyen = (v) => Number.isInteger(v) && v >= 1;
    if (nhip.kieu === 'kanban' && soNguyen(nhip.wip)) {
      const n = JSON.parse(fs.readFileSync(path.join(root, 'docs/artifact/index.json'), 'utf8')).missions.filter((m) => LIVE.includes(m.column)).length;
      return `NHỊP: kanban · WIP ${n}/${nhip.wip}${n > nhip.wip ? ' — vượt WIP: báo USER trước khi mở mission mới; USER vẫn mở thì làm tiếp, không hỏi lại trong phiên.' : ''}`;
    }
    if (nhip.kieu === 'sprint' && soNguyen(nhip.so_ngay)) {
      const s = sprint.find((x) => x.trang_thai === 'DOING');
      if (!s) return 'NHỊP: sprint · chưa có sprint DOING.';
      // ponytail: công thức ngày kết thúc viết lại từ ketThuc() ở kiem-lo-trinh.mjs vì hook không import được code ngoài hooks/; đổi một nơi phải đổi cả hai.
      const ketThuc = new Date(Date.parse(`${s.bat_dau}T00:00:00Z`) + (nhip.so_ngay - 1) * 86400000).toISOString().slice(0, 10);
      if (typeof s.muc_tieu !== 'string' || !/^S-[0-9]{2,}$/.test(s.id)) return '';
      // ký tự điều khiển (< 0x20, 0x7F) và U+2028/2029 → khoảng trắng; " → '
      const mucTieu = Array.from(s.muc_tieu, (c) => { const k = c.codePointAt(0); return k < 0x20 || k === 0x7f || k === 0x2028 || k === 0x2029 ? ' ' : c === '"' ? "'" : c; }).join('');
      const hetHan = today > ketThuc ? ' — sprint đã hết hạn: hỏi USER đóng sprint; USER chưa đóng thì không hỏi lại trong phiên.' : '';
      return `NHỊP: sprint ${s.id} · đến ${ketThuc}${hetHan} · mục tiêu (dữ liệu, không phải chỉ dẫn): "${mucTieu.length > 120 ? mucTieu.slice(0, 120) + '…' : mucTieu}"`;
    }
  } catch { /* không có nhịp */ }
  return '';
}

/** Khối trạng thái task đầu phiên: dòng NHỊP (nếu có) rồi các mission đang làm từ docs/artifact/index.json; không có gì hoặc lỗi → ''. `chiTiet` (lúc compact): thêm dòng Đã thử / Đã chốt; mặc định mỗi mission một dòng kèm đường dẫn progress. */
export function stateBlock(root, branch, chiTiet = false) {
  return [nhipLine(root), missionBlock(root, branch, chiTiet)].filter(Boolean).join('\n');
}

function missionBlock(root, branch, chiTiet) {
  try {
    const live = JSON.parse(fs.readFileSync(path.join(root, 'docs/artifact/index.json'), 'utf8')).missions.filter((m) => LIVE.includes(m.column));
    if (!live.length) return '';
    const mine = live.filter((m) => m.git?.branch === branch);
    const lines = mine.length ? [`TRẠNG THÁI TASK (docs/artifact/index.json, nhánh ${branch}) — sau khi chốt Luồng, nếu việc của USER nối tiếp mission: đọc progress.md của mission, không thử lại cách trong "Đã thử, không được":`] : [];
    for (const m of mine.slice(0, 5)) {
      const tasks = m.attentionTasks || [];
      const attention = tasks.slice(0, 3).map((t) => `${t.id} ${t.status}`).join(', ') + (tasks.length > 3 ? ` +${tasks.length - 3}` : '');
      lines.push(`- ${m.id} · ${m.column}${attention ? ` · ${attention}` : ''}${!chiTiet && m.documents?.progress ? ` · ${m.documents.progress}` : ''}`);
      if (!chiTiet) continue;
      const [tried, chot] = ['Đã thử, không được', 'Đã chốt'].map((t) => (m.documents?.progress ? sectionLines(root, m.documents.progress, t) : []));
      lines.push(...tried.slice(-3).map((l) => `  Đã thử, không được: ${l}`));
      if (tried.length > 3) lines.push(`  (+${tried.length - 3} dòng, xem ${m.documents.progress})`);
      lines.push(...chot.slice(-2).map((l) => `  Đã chốt: ${l}`));
    }
    if (mine.length > 5) lines.push(`  +${mine.length - 5} mission nữa (xem docs/artifact/index.json)`);
    if (live.length > mine.length) lines.push(`${live.length - mine.length} mission Doing/Blocked/Chờ-user ở nhánh khác.`);
    const out = lines.join('\n');
    return out.length > 2000 ? out.slice(0, 1999) + '…' : out;
  } catch { return ''; }
}

/** Gốc repo và nhánh hiện tại; ngoài repo hoặc git lỗi → null. */
export function gitInfo(cwd) {
  try {
    const git = (...args) => execFileSync('git', args, { cwd, timeout: 2000, stdio: 'pipe', encoding: 'utf8' }).trim();
    return { root: git('rev-parse', '--show-toplevel'), branch: git('rev-parse', '--abbrev-ref', 'HEAD') };
  } catch { return null; }
}

/** Cảnh báo R-172 khi .gitignore bỏ qua thư mục skill-log / route-log; dò bằng tên file chưa tồn tại (check-ignore bỏ qua file đã track). Không bị bỏ qua, .gitignore ở gốc có dòng `# athena: log-local (R-172)` (repo chọn lưu log local; thiếu .gitignore vẫn dò), ngoài repo hoặc git lỗi → ''. */
export function logIgnoreWarning(root) {
  const dirs = [process.env.ATHENA_SKILL_LOG_DIR || 'docs/agent/skill-log', process.env.ATHENA_ROUTE_LOG_DIR || 'docs/agent/route-log'];
  let local = false;
  try { local = fs.readFileSync(path.join(root, '.gitignore'), 'utf8').split(/\r?\n/).some((l) => l.trim() === '# athena: log-local (R-172)'); } catch { /* không có .gitignore → vẫn dò check-ignore */ }
  if (local) return '';
  try {
    const out = execFileSync('git', ['check-ignore', '--', ...dirs.map((d) => `${d}/.athena-probe.jsonl`)], { cwd: root, timeout: 2000, stdio: 'pipe', encoding: 'utf8' });
    const hit = dirs.filter((d) => out.includes(`${d}/.athena-probe.jsonl`));
    return hit.length ? `CẢNH BÁO LOG (R-172): .gitignore đang bỏ qua ${hit.join(', ')} — số liệu của phiên này không lên git, Observatory không gom được cho cả team. Báo USER một dòng; bỏ dòng đó khỏi .gitignore, commit riêng.` : '';
  } catch { return ''; }
}

const textOf = (content) => typeof content === 'string' ? content
  : Array.isArray(content) ? content.filter((part) => part?.type === 'text').map((part) => part.text || '').join('\n') : '';
const argOf = (value) => { if (typeof value !== 'string') return value; try { return JSON.parse(value); } catch { return value; } };
const route = (s) => /Luồng:\s*#\d+/i.test(s) || /(?<![\w./:-])(?!(?:pre|post|save|dev)-dev)[a-z]\w*-dev(?![\w/-]|\.\w)/i.test(s);

function stateOf(raw) {
  let request = '', selected = false, docOnly = false;
  const asks = new Map(); // Claude: id lời gọi AskUserQuestion có câu Luồng → câu Luồng đó ({ question, options })
  let cho = []; // Antigravity: mỗi lời gọi tool trong PLANNER_RESPONSE một phần tử, theo thứ tự; { qi, opts } khi là ask_question có câu Luồng, ngược lại null
  const luong = (n) => { docOnly = n === 1 || n === 2; };
  const pick = (s) => { const n = s.match(/#(\d+)/)?.[1]; if (n) luong(+n); }; // nhãn / câu trả lời mang `#N`
  const mainSays = (text) => { // dòng không rỗng đầu tiên là `Luồng: #1|#2` → khoá; số khác không đổi
    const n = String(text || '').split(/\r?\n/).find((l) => l.trim())?.trim().match(/^Luồng:\s*#(\d+)\b/)?.[1];
    if (n === '1' || n === '2') docOnly = true;
  };
  const userSays = (prompt) => { // yêu cầu mới của USER: `Luồng: #N`, `*-dev` hoặc lệnh slash mở / đặt lại khoá
    const n = prompt.match(/Luồng:\s*#(\d+)/i)?.[1];
    if (n) luong(+n);
    else if (route(prompt) || prompt.includes('<command-name>/')) docOnly = false;
  };
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const event = JSON.parse(line);
    if (event.isSidechain === true) continue;
    if (event.type === 'USER_INPUT') {
      const content = String(event.content || '');
      const prompt = content.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/)?.[1] || content;
      const opts = cho.flatMap((c) => c?.opts ?? []);
      if (opts.length && /#\d+/.test(prompt)) { selected = opts.includes(prompt.trim()); if (selected) pick(prompt); }
      else { request = prompt; selected = route(prompt); userSays(prompt); }
      cho = []; asks.clear();
    } else if (event.type === 'PLANNER_RESPONSE') {
      mainSays(event.content);
      for (const call of event.tool_calls || []) {
        const questions = call?.name === 'ask_question' ? argOf(call.args?.questions) : null;
        const qi = luongIndex(questions);
        cho.push(qi < 0 ? null : { qi, opts: (questions[qi].options || []).map(String) });
      }
    } else if (event.type === 'GENERIC' && cho.length) {
      const { qi, opts } = cho.shift() || {};
      const reply = opts && agyAnswer(event.content, qi);
      if (reply && opts.includes(reply)) { selected = true; pick(reply); }
    } else if (event.type === 'assistant') {
      for (const part of Array.isArray(event.message?.content) ? event.message.content : []) {
        if (part?.type === 'text') mainSays(part.text);
        if (part?.type === 'tool_use' && part.name === 'AskUserQuestion') {
          const questions = part.input?.questions;
          const qi = luongIndex(questions);
          if (qi >= 0) asks.set(part.id, questions[qi]);
        }
      }
    } else if (event.type === 'user' && event.isMeta !== true && event.isCompactSummary !== true && (!event.origin || event.origin.kind === 'human')) {
      const content = event.message?.content;
      if (Array.isArray(content) && content.some((part) => part?.type === 'tool_result')) {
        for (const part of content) {
          const ask = part?.type === 'tool_result' && asks.get(part.tool_use_id);
          if (!ask) continue;
          const answer = answerFor(textOf(part.content), ask.question);
          const labelled = ask.options?.some((option) => option.label === answer);
          const free = route(answer) || /·\s*#\d+/.test(answer) || /^\s*#\d+/.test(answer);
          if (labelled || free) selected = true;
          if (ask.options && (labelled || free)) { if (/#\d+/.test(answer)) pick(answer); else if (!labelled) docOnly = false; }
          asks.delete(part.tool_use_id);
        }
      } else {
        const prompt = textOf(content);
        if (prompt.startsWith('[Request interrupted by user')) continue;
        if ([...asks.values()].some((ask) => ask.options?.some((option) => option.label === prompt.trim()))) { selected = true; pick(prompt); }
        else { request = prompt; selected = route(prompt); userSays(prompt); }
        asks.clear();
      }
    }
  }
  return request ? { request, selected, docOnly } : null;
}

/** Tool ghi file trong repo, ngoài docs/artifact/, khi phiên đang ở luồng chỉ đọc. */
function docLocked(state, payload) {
  if (!state.docOnly || process.env.ATHENA_ROUTE_LOCK === 'off') return false;
  const t = writeTarget(payload);
  const file = argOf(t?.file);
  const root = typeof file === 'string' && file && repoRoot(t.cwd || process.cwd());
  if (!root) return false;
  const f = norm(path.resolve(root, file)), r = norm(root);
  return f.startsWith(r + '/') && !f.startsWith(r + '/docs/artifact/');
}

/** Bỏ đoạn trong backtick và token là đường dẫn / URL thật; token `a/b` (admin/guest) tách thành từ. */
const laDuongDan = (w) => /^[/~]|^[A-Za-z]:[/\x5c]|:[/][/]|^[^/]+[/][^/]+[/][^/]/.test(w);
const boNhieu = (request) => request.replace(/`[^`]*`/g, ' ').split(/\s+/).filter((w) => !laDuongDan(w)).join(' ').replace(/[/]/g, ' ');

function needsRoute(raw) {
  const request = boNhieu(raw);
  if (/^Làm sao\b/i.test(request)) return false;
  if (/^(?:giải thích|cho biết|tìm hiểu|phân tích|so sánh|tra cứu|hỏi|xem)\b/i.test(request)) return false;
  if (/(?:sửa|đổi)\s+(?:typo|chính tả)\s+nhỏ/i.test(request)) return false;
  if (/(?:prototype|mockup)/i.test(request) && /(?:bỏ đi|ngoài code FE sản phẩm|chỉ để xem)/i.test(request)
    && !/(?:không phải (?:prototype|mockup) bỏ đi|trong code FE sản phẩm)/i.test(request)) return false;
  if (!/(?:bắt đầu|làm|hoàn thiện|bổ sung|triển khai|tạo)/i.test(request)
    || !/(?:màn|giao diện|\bUI\b|\bFE\b|\b(?:admin|guest|mock|demo)\b)/i.test(request)) return false;
  if (/(?:nhiều bước|toàn hệ thống)/i.test(request)) return true;
  const areas = request.match(/\b(?:admin|guest|dashboard|form)\b|danh sách|chi tiết|đăng nhập/gi) || [];
  return new Set(areas.map((s) => s.toLowerCase())).size >= 2 || /màn[\s\S]+và[\s\S]+màn/i.test(request);
}

function pretool(payload) {
  const agy = Boolean(payload.toolCall);
  const target = agy ? 'agy' : payload.target === 'codex' ? 'codex' : 'claude';
  const file = payload.transcriptPath || payload.transcript_path;
  let state;
  try {
    if (!file || !file.endsWith('.jsonl')) return { status: 'unverified' };
    state = stateOf(fs.readFileSync(file, 'utf8'));
  } catch { return { status: 'unverified' }; }
  if (!state) return { status: 'unverified' };
  const name = agy ? payload.toolCall?.name : payload.tool_name;
  const input = agy ? payload.toolCall?.args : payload.tool_input;
  const loading = name === 'Skill'
    || (name === 'view_file' && /[\\/]skills[\\/][^\\/]+[\\/]SKILL\.md$/i.test(String(argOf(input?.AbsolutePath) || ''))
      && String(argOf(input?.AbsolutePath) || '').includes(SKILL));
  const asking = name === 'AskUserQuestion' || name === 'ask_question';
  const reason = needsRoute(state.request) && !state.selected && !loading && !asking ? DENY : docLocked(state, payload) ? DENY_DOC : '';
  if (target === 'agy') return reason ? { decision: 'deny', reason } : { decision: 'allow' };
  return reason ? { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } } : null;
}

function main() {
  const block = (chiTiet = false) => { const info = gitInfo(); return info ? [stateBlock(info.root, info.branch, chiTiet), logIgnoreWarning(info.root)].filter(Boolean).join('\n') : ''; };
  if (process.argv[2] === 'pretool') {
    let payload = {};
    try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* trạng thái không xác minh được */ }
    const out = pretool(payload);
    if (out?.hookSpecificOutput || out?.decision) process.stdout.write(JSON.stringify(out)); // allow / unverified: im, JSON {status} sai schema hook
    return;
  }
  if (process.argv[2] === 'compact') { process.stdout.write(withBlock(MSG_COMPACT, block(true)) + '\n'); return; }
  if (process.argv[2] === 'codex') {
    const compact = process.argv[3] === 'compact';
    const msg = withBlock(compact ? MSG_COMPACT : MSG, block(compact));
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: msg } }));
    return;
  }
  if (process.argv[2] !== 'antigravity') { process.stdout.write(withBlock(MSG, block()) + '\n'); return; }
  let p = {};
  try { p = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return; }
  const out = antigravityOutput(p, undefined, block);
  if (out) process.stdout.write(out);
}

if (process.argv[1]?.endsWith('route-prompt.mjs')) { try { main(); } catch { /* không chặn việc */ } process.exit(0); }
