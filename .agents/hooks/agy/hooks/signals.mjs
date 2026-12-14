// Tín hiệu dùng chung cho các hook (route-log, skill-log, ask-batch, verify-gate, route-prompt): mẫu sửa-bác, lọc lượt người thật, cắt credential.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — file này tồn tại 3 bản GIỐNG HỆT TỪNG BYTE:
//     packages/agents-private/{claude,agy,codex}/hooks/
//     SỬA MỘT BẢN PHẢI SỬA HAI BẢN KIA. Kiểm: `diff -rq packages/agents-private/claude/hooks packages/agents-private/agy/hooks` và vòng `cmp` ở `CLAUDE.md` cho bản `codex`.
//
// Không phụ thuộc gói ngoài.

// Mẫu sửa-bác / ra quyết định. Tỉ lệ khớp đo thật trên corpus — xem `npm test` ở cuối file.
export const HIT = new RegExp([
  // bác bỏ
  'kh[ôo]ng ph[ảa]i', 'kh[ôo]ng [đd][ưu][ợo]c', 'kh[ôo]ng c[ầa]n', 'kh[ôo]ng n[êe]n',
  'sai r[ồo]i', '\\bsai\\b', 'nh[ầa]m', 'v[ấa]n [đd][ềe]', 'ch[ưu]a [đd]úng', 'ch[ưu]a [ổo]n',
  '[đd][ừu]ng', 'b[ỏo] [đd]i', 'lo[ạa]i b[ỏo]', 'tr[áa]nh ', 'd[ưu] th[ừu]a', 'th[ừu]a',
  // sửa / ra lệnh
  'ph[ảa]i l[àa]', 's[ửu]a l[ạa]i', 'l[àa]m l[ạa]i', 't[ôo]i [đd][ãa] b[ảa]o', '[đd][ãa] n[óo]i',
  't[ạa]i sao', 'thi[ếe]u',
  // chốt quy chuẩn
  'thay v[ìi]', 'thay cho', 'chu[ẩa]n h[óo]a', 'b[ắa]t bu[ộo]c', 'ch[ỉi] d[ùu]ng', 'ph[ảa]i d[ùu]ng',
].join('|'), 'i');

// Chỉ lọc credential. Không lọc PII — quyết định của project consumer.
const SECRETS = [
  [/glpat-[A-Za-z0-9_-]{10,}/g, 'GITLAB_PAT'],
  [/ghp_[A-Za-z0-9]{20,}/g, 'GITHUB_PAT'],
  [/gho_[A-Za-z0-9]{20,}/g, 'GITHUB_OAUTH'],
  [/sk-[A-Za-z0-9_-]{20,}/g, 'API_KEY'],
  // Không `\b`: `_` là ký tự chữ nên `\b` không khớp trong `DB_PASSWORD=…`, `client_secret: …`.
  [/(?:Password|Pwd)\s*=\s*[^;"'\s]+/gi, 'CONN_PASSWORD'],
  // Mật khẩu chứa `@` chưa mã hoá: cắt tới `@` cuối trước `/` (vẫn tuyến tính — mỗi lần quét dừng ở `/`).
  [/(?<=:\/\/)[^\s/:@]+:[^\s/]+@/g, 'URL_USERINFO'],
  [/--(?:password|passwd|pass|pwd|token|secret|api[_-]?key)(?:=|\s+)(?:"[^"\n]*"|'[^'\n]*'|\S+)/gi, 'CLI_FLAG'],
  // `["']?` sau từ khoá: JSON `"password": …`; `\x5c?` (gạch ngược): JSON đã thoát nháy; `=>`: mảng PHP. Giá trị trong
  // nháy lấy trọn, giá trị trần từ 3 ký tự. Đuôi `\w{0,40}` (`AWS_SECRET_ACCESS_KEY`) có trần: `\w*` chạy O(n²) trên
  // chuỗi `secretsecret…`. Gạch ngược viết `\x5c`: tool ghi file từng nuốt một dấu của cặp gạch ngược.
  [/(?:password|passwd|pass|pwd|secret\w{0,40}|api[_-]?key|app[_-]?key|access[_-]?key\w{0,40}|token)\x5c?["']?\s*(?:[:=]|=>)\s*\x5c?(?:"[^"\n]*"|'[^'\n]*'|["']?[^\s"'\x5c,;]{3,})/gi, 'CREDENTIAL'],
  [/\bBearer\s+[A-Za-z0-9._-]{20,}/g, 'BEARER'],
];

// Câu trả lời AskUserQuestion `"…password / DB_PASSWORD / chuỗi kết nối…?"="<giá trị>"`: từ khoá ở câu hỏi, giá trị ở
// đáp án — các mẫu trên không thấy vì có `"` chen giữa. Duyệt từng ranh giới `"="` một lần (O(n), không trần độ dài câu
// hỏi): đoạn từ ranh giới trước tới ranh giới này có từ khoá → cắt từ từ khoá tới HẾT chuỗi (đáp án có `"`, cặp sau
// cũng mất — phía an toàn). `pass` đứng riêng: khớp `DB_PASS`, không khớp `bypass`, `passport`.
const KHOA = /password|passwd|passphrase|(?<![a-z])pass(?![a-z])|pwd|secret|api[_ -]?key|app[_ -]?key|access[_ -]?key|private[_ -]?key|token|credential|connection[_ -]?string|chu[ỗo]i k[ếe]t n[ốo]i|m[ậa]t kh[ẩa]u|kh(?:oá|óa) (?:bí mật|api)/i;
function catCauTraLoi(s) {
  const ranh = /"\s*=\s*"/g;
  for (let truoc = 0, m; (m = ranh.exec(s)); truoc = m.index + m[0].length) {
    const k = s.slice(truoc, m.index).search(KHOA);
    if (k >= 0) return s.slice(0, truoc + k) + '[ĐÃ CẮT:ANSWER_CREDENTIAL]';
  }
  return s;
}
// `mysql` / `mysqldump` / `mysqlsh` … `-p<giá trị>` (R-017): chỉ xét dòng có `mysql…` — một regex nhìn ngược cả dòng sẽ
// chạy O(n²). Giá trị trong nháy (`-p'a b'`) cắt trọn.
const catMysql = (s) => s.replace(/\bmysql\w*[^\n]*/g, (dong) =>
  dong.replace(/(?<=\s)-p(?:'[^']*'|"[^"]*"|\S+)/g, '[ĐÃ CẮT:MYSQL_P]'));

// NFC trước khi so: `mật khẩu` gõ dạng NFD không khớp regex.
export const redact = (s) =>
  SECRETS.reduce((acc, [re, tag]) => acc.replace(re, `[ĐÃ CẮT:${tag}]`), catMysql(catCauTraLoi(s.normalize('NFC'))));

/** `redact` rồi che thêm PII của file log phải commit (R-172): dãy 9–12 chữ số (CCCD, SĐT) và email. */
export const redactPii = (s) => redact(s)
  .replace(/\b\d{9,12}\b/g, '[ĐÃ CẮT:SO]')
  .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[ĐÃ CẮT:EMAIL]');

/** Bỏ thứ không phải lời người dùng: nhắc hệ thống, kết quả tool, output hook. */
const NOISE = [
  'Continue from where you left off',
  '[Request interrupted by user',
  'No response requested',
  'Caveat:',
  'Ran command:',   // tiếng vọng của tool, không phải lời người
  'Base directory for this skill:',  // thân skill được tiêm, không phải lời người
  'Another Claude session sent a message',  // báo cáo subagent gửi về, không phải lời người
  '# AGENTS.md instructions',  // AGENTS.md Codex tiêm vào role user, không phải lời người
];
// Khớp sau trimStart: dòng đầu có thể là xuống dòng. Tách khỏi NOISE để tin USER chỉ dán `<pasted_content>` sau xuống dòng vẫn là lời người.
const NOISE_TRIM = [
  'This session is being continued from a previous conversation',  // tóm tắt nén context, chép lại câu cũ
  'Background (from the session that started this one)',  // brief phiên phụ do phiên khác viết
];

// Codex Desktop: khối ngữ cảnh trình duyệt là phần đầu CÙNG tin USER, sau đó `## My request:` rồi lời USER thật.
const BROWSER_CTX = /^\s*<in-app-browser-context\b[^]*?<\/in-app-browser-context>\s*(?:## My request:\s*)?/;
export const stripBrowserContext = (t) => String(t).replace(BROWSER_CTX, '');

export function isRealUserTurn(t) {
  t = t && stripBrowserContext(t);
  if (!t || !t.trim()) return false;
  if (t.startsWith('<')) return false;
  if (t.includes('system-reminder')) return false;
  if (t.includes('[SYSTEM NOTIFICATION')) return false;
  if (NOISE.some((n) => t.startsWith(n))) return false;
  const s = t.trimStart();
  if (NOISE_TRIM.some((n) => s.startsWith(n))) return false;
  return t.trim().length > 2;
}

// ---- Transcript Codex (`rollout-*.jsonl`): dòng `{type, payload}`, dòng đầu `session_meta` (đo 2026-10-14). ----

const parseLine = (l) => { try { return JSON.parse(l); } catch { return null; } };

// Chỉ cắt tới hết dòng đầu không rỗng: rollout có thể vài MB.
const firstLine = (raw) => {
  const s = String(raw).trimStart(), i = s.indexOf('\n');
  return parseLine(i < 0 ? s : s.slice(0, i));
};

export function isCodexRollout(raw) {
  try { return firstLine(raw)?.type === 'session_meta'; } catch { return false; }
}

// `cmd:"…"` trong mã JS `await tools.exec_command({cmd:"…",…})`; không bóc được → cả `input`.
function cmdOf(input) {
  const m = /\bcmd\s*:\s*("(?:[^"\x5c]|\x5c.)*")/s.exec(input);
  if (m) { try { return JSON.parse(m[1]); } catch { /* lùi về input */ } }
  return input;
}

const joinText = (content, type) =>
  (Array.isArray(content) ? content : []).filter((c) => c?.type === type).map((c) => c.text ?? '').join('');

/** Chuỗi sự kiện theo thứ tự dòng; dòng hỏng bị bỏ. Không throw. */
export function codexEvents(raw) {
  const out = [];
  try {
    for (const l of String(raw).split('\n')) {
      const p = parseLine(l)?.payload;
      if (!p) continue;
      if (p.type === 'message') {
        if (p.role === 'user') out.push({ k: 'user', text: stripBrowserContext(joinText(p.content, 'input_text')) });
        else if (p.role === 'assistant') out.push({ k: 'assistant', text: joinText(p.content, 'output_text') });
      } else if (p.type === 'custom_tool_call') {
        const input = String(p.input ?? '');
        out.push({ k: 'call', name: p.name, args: {}, cmd: cmdOf(input) });
      } else if (p.type === 'function_call') {
        let args = {};
        try { args = JSON.parse(p.arguments) ?? {}; } catch { /* {} */ }
        out.push({ k: 'call', name: p.name, args, cmd: '' });
      }
    }
  } catch { /* trả phần đã đọc */ }
  return out;
}

/** Tên skill từ đường dẫn `…/skills/<tên>/SKILL.md` (`/` hoặc gạch ngược, không phân biệt hoa thường). */
export const skillFromCmd = (cmd) =>
  /skills[\/\x5c]+([^\/\x5c\s'"]+)[\/\x5c]+SKILL\.md/i.exec(String(cmd))?.[1] ?? null;

// ---- Câu hỏi Luồng của `dieu-huong` và câu trả lời của nó (route-prompt, route-log). ----

const nhan = (o) => String(o?.label ?? o);

/**
 * Chỉ số câu hỏi Luồng trong `questions`: câu đầu có `header === 'Luồng'`; không có thì câu đầu không `header`, mọi lựa chọn
 * mang `#N` và một nhãn có `(Đề xuất)` / `(Recommended)` (Antigravity không có `header`). Không thấy → -1.
 */
export function luongIndex(questions) {
  if (!Array.isArray(questions)) return -1;
  const theoHeader = questions.findIndex((q) => q?.header === 'Luồng');
  if (theoHeader >= 0) return theoHeader;
  return questions.findIndex((q) => {
    const nhans = Array.isArray(q?.options) ? q.options.map(nhan) : [];
    return !q?.header && nhans.length > 0 && nhans.every((n) => /#\d+/.test(n)) && nhans.some((n) => /\((?:Đề xuất|Recommended)\)/.test(n));
  });
}

/** Câu trả lời của `question` trong kết quả `AskUserQuestion` `…"<câu>"="<trả lời>"…`; không thấy → ''. */
export function answerFor(text, question) {
  const t = String(text), dau = `"${question}"="`;
  const i = question ? t.indexOf(dau) : -1;
  if (i < 0) return '';
  const tu = i + dau.length;
  const het = t.indexOf('"', tu);
  return t.slice(tu, het < 0 ? undefined : het);
}

/** Câu trả lời thứ `qi` (từ 0) trong kết quả `ask_question` của Antigravity (dòng `A<n>: …`); không thấy → ''. */
export function agyAnswer(content, qi) {
  const tienTo = `A${qi + 1}: `;
  const dong = String(content).split(/\r?\n/).find((l) => l.startsWith(tienTo));
  return dong ? dong.slice(tienTo.length).trim() : '';
}
