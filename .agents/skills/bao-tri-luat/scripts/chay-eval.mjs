// Chạy eval của một skill: băm SKILL.md + references/, so với skill_hash trong results; --chay mới gọi claude.
// Dùng: node chay-eval.mjs <thư mục skill> [--chay] [--ep] [--model sonnet]
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const walk = (d) => fs.existsSync(d)
  ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
  : [];

export const modelHopLe = (s) => typeof s === 'string' && /^[\w.[\]-]+$/.test(s); // shell:true trên win32 nối chuỗi args

const filesSkill = (dir) => [path.join(dir, 'SKILL.md'), ...walk(path.join(dir, 'references'))]
  .map((f) => path.relative(dir, f).split(path.sep).join('/'))
  .sort();
const docLf = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');

export function hashSkill(dir) {
  const h = createHash('sha256');
  for (const f of filesSkill(dir)) h.update(f + '\n').update(docLf(dir, f)).update('\n');
  return h.digest('hex').slice(0, 12);
}

// Input gửi model: SKILL.md rồi từng file references/, mỗi file một dòng đề.
export const noiSkill = (dir) => filesSkill(dir)
  .map((f) => (f === 'SKILL.md' ? docLf(dir, f) : `--- ${f} ---\n${docLf(dir, f)}`))
  .join('\n\n');

export function cham(c, output) {
  const { phai_co: pc = [], khong_co: kc = [] } = c;
  if (!pc.length && !kc.length) return { kq: 'CHẤM TAY' };
  for (const p of pc) if (!new RegExp(p, 'i').test(output)) return { kq: 'FAIL', ly_do: `thiếu phai_co: ${p}` };
  for (const p of kc) if (new RegExp(p, 'i').test(output)) return { kq: 'FAIL', ly_do: `dính khong_co: ${p}` };
  return { kq: 'PASS' };
}

function main() {
  const args = process.argv.slice(2);
  const dir = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--model');
  if (!dir) { console.error('Dùng: node chay-eval.mjs <thư mục skill> [--chay] [--ep] [--model sonnet]'); process.exit(2); }
  const mi = args.indexOf('--model');
  const model = mi >= 0 ? args[mi + 1] : 'sonnet';
  if (!modelHopLe(model)) { console.error(`--model không hợp lệ: ${model}`); process.exit(2); }
  const skill = path.basename(path.resolve(dir));
  const data = JSON.parse(fs.readFileSync(path.join(dir, 'evals', 'evals.json'), 'utf8'));
  const hash = hashSkill(dir);
  const last = (data.results ?? []).at(-1)?.skill_hash;
  const doi = last !== hash;
  console.log(`hash hiện tại: ${hash}\nhash ghi trong results: ${last ?? 'chưa có'}\n${doi ? 'cần chạy lại' : 'không đổi'}`);
  if (!args.includes('--chay')) return;
  if (!doi && !args.includes('--ep')) { console.log('không đổi, bỏ qua'); return; }

  const skillDoc = noiSkill(dir);
  const out = path.join(os.tmpdir(), `chay-eval-${skill}-${hash}`);
  fs.mkdirSync(out, { recursive: true });
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'chay-eval-cwd-')); // thư mục rỗng: claude không nạp CLAUDE.md/rules của repo
  const ketqua = {};
  let fail = 0;
  for (const c of data.evals) {
    const r = spawnSync('claude', ['-p', '--model', model, '--disallowedTools', 'Bash,Edit,Write,NotebookEdit,PowerShell'], {
      input: `${skillDoc}\n\n---\nTin của USER:\n${c.prompt}`,
      cwd, encoding: 'utf8', timeout: 300000, shell: process.platform === 'win32',
    });
    const text = r.stdout ?? '';
    fs.writeFileSync(path.join(out, `${c.id}.txt`), text);
    const g = r.status === 0 ? cham(c, text) : { kq: 'FAIL', ly_do: `claude lỗi (status ${r.status})` };
    if (g.kq === 'FAIL') fail++;
    ketqua[c.id] = g.kq;
    console.log(`${c.id} · ${c.name} · ${g.kq}${g.ly_do ? ` (${g.ly_do})` : ''}`);
  }
  fs.rmSync(cwd, { recursive: true, force: true });
  console.log(`\nĐầu ra: ${out}\nDán vào results:`);
  console.log(JSON.stringify({ skill_hash: hash, date: new Date().toISOString().slice(0, 10), model, ket_qua: ketqua }, null, 2));
  if (fail) process.exit(1);
}

if (process.argv[1]?.endsWith('chay-eval.mjs')) main();
