#!/usr/bin/env node
// Lệnh tay (không phải hook) — gộp docs/agent/route-log/*.jsonl thành thẻ điểm docs/agent/the-diem-luong.md.
//
//   node <thư mục hook>/the-diem-luong.mjs [--tu YYYY-MM-DD] [--den YYYY-MM-DD] [--ky N]
//
// Các cột là SỐ ĐẾM THÔ — lead cộng được thẻ của nhiều repo; riêng cột Tin cậy là tỉ lệ dẫn xuất, không cộng được
// (tính lại từ Phiên và Phiên bị sửa lưng). `--ky N` thêm mục Drift: N ngày gần nhất so với N ngày trước. Cách đọc thẻ và chọn bước yếu:
// skill `bao-tri-luat` › `references/cham-luong.md`.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — file này tồn tại 3 bản GIỐNG HỆT TỪNG BYTE:
//     packages/agents-private/{claude,agy,codex}/hooks/
//     SỬA MỘT BẢN PHẢI SỬA HAI BẢN KIA. Kiểm cả hai cặp: `diff -rq packages/agents-private/claude/hooks packages/agents-private/agy/hooks` và `diff -rq packages/agents-private/claude/hooks packages/agents-private/codex/hooks`.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DOC = new Set(['#1', '#2']);
const LAM = /^agent:(.+-dev|quick-fix)$|subagent-driven-development$/;
// Phiên mở bằng luồng chỉ đọc rồi triển khai: tính cho luồng làm việc sau cùng; main không in `Luồng: #M` → `<khoá>+làm`.
const khoa = (r) => {
  const k = r.chon?.startsWith('#') ? r.chon : r.luong?.[0] || r.de_xuat || '?';
  if (!DOC.has(k)) return k;
  return (r.luong || []).findLast((l) => l.startsWith('#') && !DOC.has(l))
    || ((r.steps || []).some((b) => LAM.test(b)) ? `${k}+làm` : k);
};
const dem = (o, k) => { o[k] = (o[k] || 0) + 1; };
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);

/** Gộp dòng route-log theo luồng. Thuần — selftest gọi thẳng. */
export function tinh(rows) {
  const theoLuong = {};
  const khac = {};
  const gate = {};
  for (const r of rows) {
    if (r.gate) dem(gate, r.gate);
    const k = khoa(r);
    const x = theoLuong[k] ||= { phien: 0, lech: 0, doi: 0, suaPhien: 0, sua: 0, commit: 0, suaFile: 0, turns: 0, outTok: 0, suaTheoBuoc: {}, chuoi: {} };
    x.phien++;
    if (r.de_xuat && r.chon?.startsWith('#') && r.de_xuat !== r.chon) x.lech++;
    if ((r.luong || []).length > 1) x.doi++;
    if (r.sua?.length) x.suaPhien++;
    x.sua += r.sua?.length || 0;
    for (const b of r.sua || []) dem(x.suaTheoBuoc, b);
    if (r.commit) x.commit++;
    if (r.sua_file === true) x.suaFile++;
    x.turns += r.turns || 0;
    x.outTok += r.out_tok || 0;
    const gon = (r.steps || []).filter((b, i, a) => b !== a[i - 1]);
    if (gon.length) dem(x.chuoi, gon.join(' → '));
    if (k === 'khác' && r.khac) dem(khac, r.khac);
  }
  return { theoLuong, khac, gate };
}

export function render({ theoLuong, khac, gate = {} }, tong, tu = '', den = '') {
  const out = [`# Thẻ điểm luồng`, '', `${tong} phiên · ${tu || 'đầu'} → ${den || 'nay'} · số đếm thô, cộng được giữa các repo — cột Tin cậy không cộng được giữa repo — tính lại từ cột Phiên và Phiên bị sửa lưng`, '',
    '| Luồng | Phiên | Đề xuất lệch | Đổi luồng | Phiên bị sửa lưng | Lần sửa lưng | Commit | Tổng lượt | Tổng out_tok | Tin cậy | Sửa file |',
    '|---|---|---|---|---|---|---|---|---|---|---|'];
  const g = Object.values(gate).reduce((a, b) => a + b, 0);
  // Gate đầu phiên: skill điều hướng gọi trước tool khác (dau) · sau (muon) · tin đã chỉ luồng (luong) · bỏ qua (thieu).
  if (g) out.splice(4, 0, `Gate đầu phiên: ${['dau', 'muon', 'luong', 'thieu'].map((k) => `${k} ${gate[k] || 0}`).join(' · ')} · trượt (muon + thieu) ${Math.round(100 * ((gate.muon || 0) + (gate.thieu || 0)) / g)}%`, '');
  const ds = Object.entries(theoLuong).sort((a, b) => b[1].phien - a[1].phien);
  for (const [k, x] of ds) out.push(`| ${k} | ${x.phien} | ${x.lech} | ${x.doi} | ${x.suaPhien} | ${x.sua} | ${x.commit} | ${x.turns} | ${x.outTok} | ${((x.phien - x.suaPhien + 1) / (x.phien + 2)).toFixed(2)} | ${x.suaFile} |`);
  out.push('', '## Sửa lưng theo bước · chuỗi bước hay gặp', '');
  for (const [k, x] of ds) {
    const sua = top(x.suaTheoBuoc, 5).map(([b, n]) => `${b} ×${n}`).join(' · ') || '—';
    out.push(`- **${k}** — sửa lưng: ${sua}`);
    for (const [c, n] of top(x.chuoi, 3)) out.push(`  - ×${n}: ${c}`);
  }
  out.push('', '## Việc không khớp luồng nào (`Luồng: khác`)', '');
  const kh = top(khac, 20);
  out.push(...(kh.length ? kh.map(([t, n]) => `- ×${n}: ${t}`) : ['—']));
  return out.join('\n') + '\n';
}

/** Luồng ≥ 5 phiên ở CẢ HAI kỳ mà tỉ lệ sửa lưng lệch > 0.10. Số nguyên, không dính sai số float. */
export function drift(rowsTruoc, rowsSau) {
  const a = tinh(rowsTruoc).theoLuong;
  const b = tinh(rowsSau).theoLuong;
  const kq = [];
  for (const [luong, t] of Object.entries(a)) {
    const s = b[luong];
    if (!s || t.phien < 5 || s.phien < 5) continue;
    const lech = s.suaPhien * t.phien - t.suaPhien * s.phien; // = (sau - truoc) · t.phien · s.phien
    if (Math.abs(lech) * 10 > t.phien * s.phien) kq.push({ luong, truoc: t.suaPhien / t.phien, sau: s.suaPhien / s.phien, chieu: lech > 0 ? 'xấu đi' : 'tốt lên' });
  }
  return kq;
}

function main() {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
  const tu = arg('--tu');
  const den = arg('--den');
  const ky = Number(arg('--ky')) || 0;
  const repo = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  const dir = path.join(repo, process.env.ATHENA_ROUTE_LOG_DIR || path.join('docs', 'agent', 'route-log'));
  const rows = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')) : []) {
    for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      let r; try { r = JSON.parse(l); } catch { continue; }
      const d = (r.ts || '').slice(0, 10);
      if ((tu && d < tu) || (den && d > den)) continue;
      rows.push(r);
    }
  }
  let md = render(tinh(rows), rows.length, tu, den);
  if (ky) {
    const now = Date.now();
    const bien = now - ky * 864e5;
    const bien2 = bien - ky * 864e5;
    const ts = (r) => Date.parse(r.ts);
    const fl = drift(rows.filter((r) => ts(r) >= bien2 && ts(r) < bien), rows.filter((r) => ts(r) >= bien && ts(r) <= now));
    md += `\n## Drift (${ky} ngày gần nhất so với ${ky} ngày trước)\n\n` + (fl.length
      ? fl.map((f) => `- **${f.luong}** — ${f.chieu}: sửa lưng ${(f.truoc * 100).toFixed(0)}% → ${(f.sau * 100).toFixed(0)}% số phiên`).join('\n')
      : '—') + '\n';
  }
  const out = path.join(repo, 'docs', 'agent', 'the-diem-luong.md');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, md);
  console.log(`${rows.length} phiên → ${path.relative(repo, out)}`);
}

if (process.argv[1]?.endsWith('the-diem-luong.mjs')) main();
