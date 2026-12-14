#!/usr/bin/env node
// Hook `PostToolUse` — kiểm bảng tiến độ theo R-132 ngay sau khi agent ghi `progress.md` (plan mới) hoặc `plan.md`
// (plan cũ: bảng còn trong `plan.md`).
//
// Vì sao cần: R-132 là chữ trong skill, agent hay viết plan theo mẫu `writing-plans` (không bảng) hoặc thiếu
// cột — công cụ đọc tiến độ (tools/observatory) không đọc được. Lỗi → trả `decision: block` kèm lý do để
// agent tự sửa bảng (file đã ghi, không bị chặn).
//
// Lõi parser dùng chung: tools/observatory/server/planTable.ts import file này — một nguồn duy nhất.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   Claude Code  →  PostToolUse matcher `Edit|Write|MultiEdit`
//   Antigravity  →  PostToolUse (mọi tool) — tài liệu agy: payload PostToolUse chỉ có `stepIdx`/`error`, không có
//                   args → không thấy đường dẫn plan, hook im. Muốn chạy: đọc args từ `transcriptPath` theo `stepIdx`.
// Chỉ kiểm file vừa ghi (mtime ≤ FRESH_MS) — dự phòng cho harness gọi hook cả khi đọc; plan cũ (thư mục trước
// ngày R-132 có hiệu lực) bỏ qua.
// Rẽ theo tên file: `progress.md` → kiểm bảng + mục `### <ID>` trong `plan.md` cùng thư mục, không kiểm front-matter;
// `plan.md` có `progress.md` hợp lệ → cấm bảng tiến độ trong `plan.md`, kiểm mục + front-matter.
// Front-matter `tao_boi` / `tao_luc` (ai tạo, lúc nào — R-132) chỉ kiểm thư mục từ META_FROM.
// Kiểm cả `intent.md` (khung R-092, `muc_rui_ro`) từ INTENT_FROM, và "Xong khi" của mục task trong `plan.md` từ XONG_KHI_FROM.
//
// Không phụ thuộc gói ngoài. Không bao giờ throw: hook lỗi không được chặn việc.

import fs from 'node:fs';
import path from 'node:path';

/** @typedef {'TODO'|'DOING'|'CHỜ-USER'|'BLOCKED'|'DONE'|'SKIP'|'?'} TaskStatus */
/** @typedef {{ id: string, title: string, deps: string[], status: TaskStatus, note: string, sha: string | null, who: string, files: string[] }} PlanTask */
/** @typedef {{ tasks: PlanTask[], warnings: string[], cols: { id: number, status: number } | null, idHeader: string, headerLine: number, firstTableLine: number }} ParsedPlan */

// Khớp tên cột, không theo vị trí. `#` chỉ để đọc plan cũ — R-132 đòi `ID`, `checkPlan` báo lỗi khi gặp `#`.
const HEADERS = {
  id: ['id', '#'],
  title: ['task'],
  deps: ['phụ thuộc', 'deps'],
  status: ['trạng thái', 'status'],
  who: ['ai làm', 'ai', 'agent'],
  files: ['file đụng'],
};
const REQUIRED = ['id', 'title', 'deps', 'status'];
export const R132_FROM = '2026-10-03';
export const META_FROM = '2026-10-08';
export const INTENT_FROM = '2026-11-04';
export const XONG_KHI_FROM = '2026-11-04';
const INTENT_HEADS = ['Vấn đề', 'Scope', 'Không làm', 'Acceptance', 'Đã chốt'];
const RISKS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
/** Chỉ kiểm dạng, không kiểm giá trị ngày hợp lệ; nhận cả `Z` và giây. */
const TAO_LUC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/;
const FRESH_MS = 60_000;
const PLAN_PATH = /(?:^|[\\/])docs[\\/]artifact[\\/]([^\\/]+)[\\/](?:plan|progress|intent)\.md$/i;

/** @param {string} line */
export function splitRow(line) {
  const t = line.trim();
  const parts = t.split(/(?<!\\)\|/);
  if (t.startsWith('|')) parts.shift();
  if (t.endsWith('|')) parts.pop();
  return parts.map((c) => c.trim());
}

/** @param {string} s */
const clean = (s) => s.replace(/[*`]/g, '').trim();
/** @param {string} s */
const norm = (s) => clean(s).toLowerCase().normalize('NFC');

/** @param {string[]} cells @returns {Record<string, number> | null} */
function mapHeader(cells) {
  /** @type {Record<string, number>} */
  const map = {};
  cells.forEach((c, i) => {
    const h = norm(c);
    for (const [key, names] of Object.entries(HEADERS)) {
      if (names.includes(h) && !(key in map)) map[key] = i;
    }
  });
  return REQUIRED.every((k) => k in map) ? map : null;
}

/** @param {string} cell @returns {{ status: TaskStatus, note: string, sha: string | null }} */
export function parseStatus(cell) {
  const s = cell.normalize('NFC').replace(/\*\*/g, '').trim();
  const sha = s.match(/`([0-9a-f]{7,40})`/)?.[1] ?? null;
  const m = s.match(/^\[?\s*(TODO|DOING|CHỜ-USER|CHO-USER|BLOCKED|DONE|SKIP)\b\s*\]?/i);
  if (!m) return { status: '?', note: s, sha };
  const kw = m[1].toUpperCase();
  const status = /** @type {TaskStatus} */ (kw === 'CHO-USER' ? 'CHỜ-USER' : kw);
  const note = s.slice(m[0].length).replace(/^\s*[—–-]\s*/, '').trim();
  return { status, note, sha };
}

/** @param {string} cell @returns {string[]} */
function parseDeps(cell) {
  const c = clean(cell);
  if (c === '' || c === '—' || c === '-') return [];
  return c.split(/[,\s·]+/).filter(Boolean);
}

/** @param {string[]} lines @param {number} i */
const isTableHead = (lines, i) => lines[i].trim().startsWith('|') && /^\s*\|?\s*:?-+:?\s*\|/.test(lines[i + 1] ?? '');

/** Dòng nằm trong khối ``` hoặc ~~~ (mẫu bảng / heading trong fence không phải thật). Rào đóng: cùng ký tự, không ngắn hơn rào mở, không kèm chữ (CommonMark). @param {string[]} lines */
function fenceMask(lines) {
  let open = '';
  return lines.map((l) => {
    const m = l.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (!open) {
      if (m) open = m[1];
      return !!m;
    }
    if (m && m[1][0] === open[0] && m[1].length >= open.length && !m[2].trim()) open = '';
    return true;
  });
}

/** Mục riêng của task: `### Task <số>: …` hoặc `### <ID>: …` (R-132). @param {string[]} heads @param {string} id */
function hasSection(heads, id) {
  const num = id.match(/^T?(\d+)$/i)?.[1];
  const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sep = '(?:\\s*[:.—–-]|\\s|$)';
  const re = new RegExp(`^#{2,4}\\s+(?:(?:Task\\s+)?${esc}${sep}${num ? `|Task\\s+${num}${sep}` : ''})`, 'i');
  return heads.some((h) => re.test(h));
}

/** @param {string} md @returns {ParsedPlan} */
export function parsePlan(md) {
  const lines = md.split(/\r?\n/);
  const inFence = fenceMask(lines);
  let firstTableLine = -1;
  for (let i = 0; i + 1 < lines.length; i++) {
    if (inFence[i] || !isTableHead(lines, i)) continue;
    if (firstTableLine < 0) firstTableLine = i;
    const cells = splitRow(lines[i]);
    const map = mapHeader(cells);
    if (!map) continue;
    /** @type {PlanTask[]} */
    const tasks = [];
    /** @type {string[]} */
    const warnings = [];
    for (let j = i + 2; j < lines.length && lines[j].trim().startsWith('|'); j++) {
      const c = splitRow(lines[j]);
      const id = clean(c[map.id] ?? '');
      if (!id) continue;
      if (tasks.some((t) => t.id === id)) {
        warnings.push(`ID trùng "${id}"`);
        continue;
      }
      const st = parseStatus(c[map.status] ?? '');
      if (st.status === '?') warnings.push(`${id}: ô Trạng thái sai hợp đồng — "${st.note}"`);
      tasks.push({
        id,
        title: clean(c[map.title] ?? ''),
        deps: parseDeps(c[map.deps] ?? ''),
        ...st,
        who: map.who === undefined ? '' : clean(c[map.who] ?? ''),
        files: map.files === undefined ? [] : [...(c[map.files] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]),
      });
    }
    const ids = new Set(tasks.map((t) => t.id));
    for (const t of tasks) for (const d of t.deps) if (!ids.has(d)) warnings.push(`${t.id}: phụ thuộc lạ "${d}"`);
    return { tasks, warnings, cols: { id: map.id, status: map.status }, idHeader: norm(cells[map.id]), headerLine: i, firstTableLine };
  }
  return { tasks: [], warnings: [], cols: null, idHeader: '', headerLine: -1, firstTableLine };
}

/** Lỗi R-132 của bảng trong `md`; `secMd` (mặc định `md`) chứa mục `### <ID>`, `null` = bỏ kiểm mục. Rỗng = đạt.
 * @param {string} md @param {string | null} [secMd] @returns {string[]} */
export function checkPlan(md, secMd = md) {
  const p = parsePlan(md);
  if (!p.cols) return ['không có bảng task đủ 4 cột `ID | Task | Phụ thuộc | Trạng thái`'];
  const errs = [];
  if (p.firstTableLine !== p.headerLine) errs.push('bảng tiến độ phải là bảng đầu tiên của file (bảng khác đặt sau)');
  if (p.idHeader === '#') errs.push('cột đầu tên `ID`, không dùng `#`');
  if (p.tasks.length === 0) errs.push('bảng tiến độ không có dòng task');
  const lines = (secMd ?? '').split(/\r?\n/);
  const inFence = fenceMask(lines);
  const heads = lines.filter((l, i) => !inFence[i] && /^#{2,4}\s/.test(l));
  for (const t of p.tasks) {
    if (t.status === 'DONE' && !t.sha && !/\bPASS\b/.test(t.note)) {
      errs.push(`${t.id}: DONE thiếu bằng chứng — sha trong backtick hoặc kết quả verify (\`DONE — PASS <lệnh>\`)`);
    }
    if (t.status === 'DOING' && /^chờ/i.test(t.note)) errs.push(`${t.id}: đang chờ USER thì ghi \`CHỜ-USER\`, không \`DOING — chờ…\``);
    if (secMd !== null && !hasSection(heads, t.id)) errs.push(`${t.id}: thiếu mục \`### Task <số>: <tên>\` (hoặc \`### ${t.id}: <tên>\`) mô tả việc + tiêu chí xong`);
  }
  for (const w of p.warnings) {
    errs.push(/phụ thuộc lạ/.test(w) ? `${w} — ô Phụ thuộc chỉ liệt kê ID có trong bảng (không dải, không chữ), không có thì \`—\`` : w);
  }
  return errs;
}

/** Đọc giá trị khoá front-matter (rỗng nếu không có). @param {string} md @returns {(k: string) => string} */
function frontMatter(md) {
  const src = md.charCodeAt(0) === 0xfeff ? md.slice(1) : md;
  const fm = src.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)?.[1] ?? '';
  return (k) => {
    const line = fm.split(/\r?\n/).map((l) => l.trimStart()).find((l) => l.startsWith(`${k}:`));
    return (line?.slice(k.length + 1).trim() ?? '').replace(/^(['"])(.*)\1$/, '$2');
  };
}

/** Lỗi khung `intent.md` (R-092) và `muc_rui_ro` (R-133); rỗng = đạt. @param {string} md @returns {string[]} */
export function checkIntent(md) {
  const lines = md.split(/\r?\n/);
  const inFence = fenceMask(lines);
  const heads = lines.map((l) => l.trim()).filter((l, i) => !inFence[i] && /^##\s/.test(l));
  const errs = [];
  const pos = INTENT_HEADS.map((n) => heads.indexOf(`## ${n}`));
  INTENT_HEADS.forEach((n, i) => {
    if (pos[i] < 0) errs.push(`thiếu heading khung \`## ${n}\` — khung R-092: ${INTENT_HEADS.map((h) => `\`## ${h}\``).join(' · ')}`);
  });
  const found = pos.filter((p) => p >= 0);
  if (found.some((p, i) => i > 0 && p < found[i - 1])) errs.push(`heading khung sai thứ tự — đúng: ${INTENT_HEADS.join(' · ')} (R-092)`);
  if (pos[4] >= 0 && pos[4] !== heads.length - 1) errs.push('`## Đã chốt` phải là mục `##` cuối (R-092)');
  const risk = frontMatter(md)('muc_rui_ro');
  if (!risk) errs.push('thiếu front-matter `muc_rui_ro: LOW|MEDIUM|HIGH|CRITICAL` (R-133)');
  else if (!RISKS.includes(risk)) errs.push(`\`muc_rui_ro\` sai giá trị "${risk}" — một trong ${RISKS.join(', ')} (R-133)`);
  return errs;
}

/** Mỗi `id` có mục task mà thân mục không có `Xong khi` → một lỗi; rỗng = đạt. @param {string} planMd @param {string[]} ids @returns {string[]} */
export function checkXongKhi(planMd, ids) {
  const lines = planMd.split(/\r?\n/);
  const inFence = fenceMask(lines);
  const isHead = (i) => !inFence[i] && /^#{2,4}\s/.test(lines[i]);
  return ids.flatMap((id) => {
    const start = lines.findIndex((l, i) => isHead(i) && hasSection([l], id));
    if (start < 0) return [];
    let end = start + 1;
    while (end < lines.length && !isHead(end)) end++;
    const body = lines.slice(start + 1, end).filter((_, k) => !inFence[start + 1 + k]).join('\n');
    if (/xong khi/i.test(body.replace(/\*/g, ''))) return [];
    return [`${id}: mục task thiếu dòng \`Xong khi\` (lệnh verify, hoặc điều kiện kiểm được cho task không có lệnh; writing-plans: lệnh **Xong khi**; R-132 yêu cầu tiêu chí xong)`];
  });
}

/** Lỗi front-matter ai tạo / lúc nào của `plan.md` (R-132); rỗng = đạt. @param {string} md @returns {string[]} */
export function checkMeta(md) {
  const get = frontMatter(md);
  const errs = [];
  const boi = get('tao_boi');
  if (!boi) errs.push('thiếu front-matter `tao_boi: <git user.name> · <agent> (<model>)` ở đầu file');
  else if (/[<>]/.test(boi)) errs.push('`tao_boi` chưa điền — thay `<…>` bằng tên thật, vd `An · main (claude-opus-5-5)`');
  const luc = get('tao_luc');
  if (!luc) errs.push('thiếu front-matter `tao_luc: <YYYY-MM-DDTHH:MM±hh:mm>` ở đầu file');
  else if (!TAO_LUC.test(luc)) errs.push(`\`tao_luc\` sai dạng "${luc}" — cần \`YYYY-MM-DDTHH:MM±hh:mm\``);
  return errs;
}

/** Mọi chuỗi trong input tool trỏ tới `docs/artifact/<thư mục>/plan.md`. @param {unknown} v @param {string[]} out */
export function planPaths(v, out = []) {
  if (typeof v === 'string') {
    if (PLAN_PATH.test(v.trim())) out.push(v.trim());
  } else if (v && typeof v === 'object') {
    for (const x of Object.values(v)) planPaths(x, out);
  }
  return out;
}

/** Thư mục tạo trước mốc `from` → không kiểm (không backfill). @param {string} file @param {string} [from] */
export function isLegacy(file, from = R132_FROM) {
  const date = file.match(PLAN_PATH)?.[1].match(/^(\d{4}-\d{2}-\d{2})/)?.[1];
  return !!date && date < from;
}

/** @param {string} f @returns {string | null} */
const readOr = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
/** `progress.md` tồn tại mà không có bảng tiến độ hợp lệ = coi như không có. @param {string | null} md */
const hasTable = (md) => md !== null && parsePlan(md).cols !== null;

/** @param {string} file @param {string} cwd @param {number} now @returns {string[]} */
export function reasonsFor(file, cwd, now) {
  const abs = path.resolve(cwd, file);
  if (isLegacy(abs)) return [];
  let st;
  try { st = fs.statSync(abs); } catch { return []; }
  if (now - st.mtimeMs > FRESH_MS) return [];
  const md = fs.readFileSync(abs, 'utf8');
  const dir = path.dirname(abs);
  if (/intent\.md$/i.test(abs)) return isLegacy(abs, INTENT_FROM) ? [] : checkIntent(md);
  if (/progress\.md$/i.test(abs)) {
    const planMd = readOr(path.join(dir, 'plan.md'));
    const errs = checkPlan(md, planMd);
    if (hasTable(planMd)) errs.push('hai nguồn tiến độ: `plan.md` còn bảng tiến độ — bỏ bảng khỏi `plan.md`, giữ ở `progress.md` (R-132)');
    return errs;
  }
  const meta = isLegacy(abs, META_FROM) ? [] : checkMeta(md);
  const progMd = readOr(path.join(dir, 'progress.md'));
  if (progMd !== null && hasTable(progMd)) {
    const errs = checkPlan(progMd, md).filter((e) => /thiếu mục/.test(e));
    if (!isLegacy(abs, XONG_KHI_FROM)) errs.push(...checkXongKhi(md, parsePlan(progMd).tasks.map((t) => t.id)));
    if (hasTable(md)) errs.unshift('bảng tiến độ đã ở `progress.md` — bỏ bảng khỏi `plan.md` (R-132)');
    return [...errs, ...meta];
  }
  const errs = checkPlan(md);
  if (errs[0]?.startsWith('không có bảng task')) errs[0] += ' — plan mới đặt bảng trong `progress.md` cùng thư mục (R-132)';
  return [...errs, ...meta];
}

function main() {
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* stdin rỗng */ }
  const cwd = process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd();
  const msgs = [];
  for (const f of new Set(planPaths(payload.tool_input))) {
    const errs = reasonsFor(f, cwd, Date.now());
    if (errs.length) msgs.push(`${f}:\n- ${errs.join('\n- ')}`);
  }
  if (!msgs.length) return;
  process.stdout.write(JSON.stringify({
    decision: 'block',
    reason: `Hiện vật sai hợp đồng (\`docs-standards\` › \`style.md\`: R-092 khung intent, R-132 bảng tiến độ, R-133 mức rủi ro) — sửa theo lý do:\n${msgs.join('\n')}`,
  }));
}

if (process.argv[1]?.endsWith('plan-table.mjs')) { try { main(); } catch { /* im lặng theo thiết kế */ } process.exit(0); }
