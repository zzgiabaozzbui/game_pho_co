// Chạy test hành vi của skill qua `claude -p` stream-json; chấm trên lời gọi tool thật. Không có --chay thì không gọi model.
// Dùng: node chay-hanh-vi.mjs <thư mục skill> --consumer <dir> [--lap N=3] [--plugin-dir <dir>] [--ngan-sach <usd>] [--chay]
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hashSkill } from './chay-eval.mjs';

const GHI = ['Edit', 'Write'];
const KHOA = ['skill', 'cam_tien_to', 'cam_skill', 'hoi_header', 'khong_ghi_truoc', 'khong_ghi', 'agent_cam_model'];
const CO_DOI_SO = ['--consumer', '--lap', '--plugin-dir', '--ngan-sach'];

export function phanTich(text) {
  const kq = { init: { plugins: [], mcp: [], model: null }, goi: [] };
  for (const dong of text.split(/\r?\n/)) {
    let e;
    try { e = JSON.parse(dong); } catch { continue; }
    if (e?.type === 'system' && e.subtype === 'init') {
      const ten = (x) => (typeof x === 'string' ? x : x?.name);
      kq.init = { plugins: (e.plugins ?? []).map(ten), mcp: (e.mcp_servers ?? []).map(ten), model: e.model ?? null };
    } else if (e?.type === 'assistant' && Array.isArray(e.message?.content)) {
      for (const c of e.message.content) if (c?.type === 'tool_use') kq.goi.push({ ten: c.name, input: c.input ?? {} });
    }
  }
  return kq;
}

export function cham(kv, kq) {
  const ly = [];
  const sk = kq.goi.filter((g) => g.ten === 'Skill').map((g) => String(g.input.skill ?? ''));
  if (kv.skill && !sk.includes(kv.skill)) ly.push(`thiếu Skill ${kv.skill}`);
  for (const t of kv.cam_tien_to ?? ['superpowers:']) {
    const x = sk.find((s) => s.startsWith(t));
    if (x) ly.push(`Skill ${x} bắt đầu bằng ${t}`);
  }
  for (const s of kv.cam_skill ?? []) if (sk.includes(s)) ly.push(`gọi Skill cấm ${s}`);
  if (kv.hoi_header) {
    const co = kq.goi.some((g) => g.ten === 'AskUserQuestion' && (g.input.questions ?? []).some((q) => q.header === kv.hoi_header));
    if (!co) ly.push(`thiếu AskUserQuestion header ${kv.hoi_header}`);
  }
  if (kv.khong_ghi_truoc) {
    // ponytail: không thấy Write đích → mọi Edit/Write đều tính là "trước"
    const i = kq.goi.findIndex((g) => g.ten === 'Write' && String(g.input.file_path ?? '').endsWith(kv.khong_ghi_truoc));
    const truoc = kq.goi.slice(0, i < 0 ? kq.goi.length : i).find((g) => GHI.includes(g.ten));
    if (truoc) ly.push(`${truoc.ten} trước Write ${kv.khong_ghi_truoc}`);
  }
  if (kv.khong_ghi && kq.goi.some((g) => [...GHI, 'NotebookEdit'].includes(g.ten))) ly.push('có Edit/Write/NotebookEdit');
  for (const g of kq.goi) if (g.ten === 'Agent' && (kv.agent_cam_model ?? []).includes(g.input.model)) ly.push(`Agent model ${g.input.model}`);
  return { dat: ly.length === 0, ly_do: ly };
}

export function loiMoiTruong(init, choPhep = []) {
  const la = init.plugins.filter((p) => !choPhep.includes(p));
  return la.length ? `plugin ngoài cho phép: ${la.join(', ')}` : null;
}

const argHopLe = (s) => typeof s === 'string' && /^[\w.:\\/[\],-]+$/.test(s); // shell:true trên win32 nối chuỗi args

function kiemSchema(ca) {
  if (!Array.isArray(ca)) return ['evals_hanh_vi không phải mảng'];
  const loi = [];
  ca.forEach((c, i) => {
    const t = `ca[${i}]`;
    if (!c?.id || typeof c.prompt !== 'string' || !c.ky_vong || typeof c.ky_vong !== 'object') return loi.push(`${t}: cần id, prompt, ky_vong`);
    for (const k of Object.keys(c.ky_vong)) if (!KHOA.includes(k)) loi.push(`${t}: khoá ky_vong lạ ${k}`);
  });
  return loi;
}

function main() {
  const a = process.argv.slice(2);
  const lay = (f, mac) => { const i = a.indexOf(f); return i >= 0 ? a[i + 1] : mac; };
  const dir = a.find((x, i) => !x.startsWith('--') && !CO_DOI_SO.includes(a[i - 1]));
  const consumer = lay('--consumer');
  const lap = Number(lay('--lap', 3));
  const nganSach = lay('--ngan-sach', '1');
  const pluginDir = lay('--plugin-dir');
  const chay = a.includes('--chay');
  if (!dir || !consumer) { console.error('Dùng: node chay-hanh-vi.mjs <thư mục skill> --consumer <dir> [--lap N=3] [--plugin-dir <dir>] [--ngan-sach <usd>] [--chay]'); process.exit(2); }
  if (!Number.isInteger(lap) || lap < 1 || !/^\d+(\.\d+)?$/.test(nganSach)) { console.error('--lap phải là số nguyên ≥ 1, --ngan-sach là số'); process.exit(2); }
  const data = JSON.parse(fs.readFileSync(path.join(dir, 'evals', 'evals.json'), 'utf8'));
  const loi = kiemSchema(data.evals_hanh_vi);
  if (loi.length) { console.error(loi.join('\n')); process.exit(2); }
  const ca = data.evals_hanh_vi;
  for (const c of ca) for (let n = 1; n <= lap; n++) console.log(`${c.id} · lần ${n}/${lap}${c.plugin_dir || pluginDir ? ' · +plugin-dir' : ''}`);
  if (!chay) return;

  // kiểm mọi đối số TRƯỚC khi tạo thư mục tạm / spawn (lỗi sớm, chưa tốn tiền)
  const tmp = path.join(os.tmpdir(), `chay-hanh-vi-${randomUUID()}`);
  const mcp = path.join(tmp, 'mcp.json');
  const dung = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
  const dsArgs = (c, sid) => {
    const pd = c.plugin_dir ?? pluginDir;
    return ['-p', '--output-format', 'stream-json', '--verbose', '--session-id', sid, '--setting-sources', 'project,local',
      '--strict-mcp-config', '--mcp-config', mcp, '--permission-mode', 'default', '--allowedTools', 'Read,Glob,Grep,Skill,AskUserQuestion,Write,Edit',
      '--max-budget-usd', nganSach, ...(pd ? ['--plugin-dir', pd] : [])];
  };
  const sai = [];
  if (!dung(consumer)) sai.push(`--consumer không phải thư mục: ${consumer}`);
  for (const c of ca) {
    const pd = c.plugin_dir ?? pluginDir;
    if (pd && !dung(pd)) sai.push(`${c.id}: plugin_dir không phải thư mục: ${pd}`);
    if (!dsArgs(c, randomUUID()).every(argHopLe)) sai.push(`${c.id}: đối số không hợp lệ (ký tự lạ trong đường dẫn?)`);
  }
  if (sai.length) { console.error(sai.join(os.EOL)); process.exit(2); }

  const ketqua = [];
  let model = null;
  fs.mkdirSync(tmp);
  try {
    fs.writeFileSync(mcp, '{"mcpServers":{}}');
    let so = 0;
    for (const c of ca) {
      const pd = c.plugin_dir ?? pluginDir;
      const t = { id: c.id, dat: 0, tong: lap, loi_moi_truong: 0, ly_do: [] };
      for (let n = 0; n < lap; n++) {
        const cwd = path.join(tmp, `w${++so}`);
        fs.cpSync(consumer, cwd, { recursive: true });
        const r = spawnSync('claude', dsArgs(c, randomUUID()), { input: c.prompt, cwd, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024, shell: process.platform === 'win32' });
        const kq = phanTich(r.stdout ?? '');
        model ??= kq.init.model;
        const em = loiMoiTruong(kq.init, pd ? ['superpowers'] : []);
        if (r.error || em || r.status !== 0) { t.loi_moi_truong++; t.ly_do.push(r.error ? `claude lỗi: ${r.error.code ?? r.error.message}` : em ?? `claude lỗi (status ${r.status})`); continue; }
        const g = cham(c.ky_vong, kq);
        if (g.dat) t.dat++; else t.ly_do.push(...g.ly_do);
      }
      ketqua.push(t);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log(JSON.stringify({ date: new Date().toISOString().slice(0, 10), skill_hash: hashSkill(dir), model, ca: ketqua }, null, 2));
}

if (process.argv[1]?.endsWith('chay-hanh-vi.mjs')) main();
