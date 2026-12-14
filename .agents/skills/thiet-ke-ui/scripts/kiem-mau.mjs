#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LOAI_NGUONG = { text: 4.5, large: 3, ui: 3 };
const MA_TRAN = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};

/** Đọc hex hoặc rgb()/rgba() thành [r, g, b, a], mỗi kênh 0–255. */
function kenh(mau) {
  const chuoi = typeof mau === 'string' ? mau.trim().toLowerCase() : '';
  if (/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(chuoi)) {
    let hex = chuoi.slice(1);
    if (hex.length < 5) hex = [...hex].map((kyTu) => kyTu + kyTu).join('');
    const giaTri = hex.match(/../g).map((x) => Number.parseInt(x, 16));
    return [giaTri[0], giaTri[1], giaTri[2], giaTri[3] ?? 255];
  }
  const phan = /^rgba?\(([^)]*)\)$/.exec(chuoi)?.[1].split(/[\s,/]+/).filter(Boolean);
  const alpha = /^(\d*\.?\d+)(%?)$/.exec(phan?.[3] ?? '1');
  if (!phan || phan.length < 3 || phan.length > 4 || !alpha || !phan.slice(0, 3).every((x) => /^\d*\.?\d+$/.test(x))) throw new Error(`Mã màu không hợp lệ: ${mau}`);
  const a = Math.min(1, Number(alpha[1]) / (alpha[2] ? 100 : 1));
  return [...phan.slice(0, 3).map((x) => Math.min(255, Number(x))), Math.round(a * 255)];
}

function ghep(fg, bg) {
  const alpha = fg[3] / 255;
  return [0, 1, 2].map((i) => fg[i] * alpha + bg[i] * (1 - alpha));
}

/** Trộn bg lên nen, rồi fg lên kết quả: hai màu đục dạng [r, g, b]. */
function tron(fg, bg, nen) {
  const nenBg = ghep(kenh(bg), kenh(nen));
  return [ghep(kenh(fg), nenBg), nenBg];
}

function mauHienThi(fg, bg, nen) {
  return tron(fg, bg, nen).map((rgb) => `#${rgb.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`);
}

const nenCua = (nen, theme) => (Object.hasOwn(nen, theme) ? nen[theme] : '#ffffff');

function doSang(rgb) {
  return rgb.map((kenhMau) => {
    const s = kenhMau / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
}

/** Tính tỷ lệ tương phản WCAG 2, không làm tròn. */
export function tyLeTuongPhan(mauA, mauB, nen = '#ffffff') {
  const [fg, bg] = tron(mauA, mauB, nen);
  const [sang, toi] = [doSang(fg), doSang(bg)].sort((a, b) => b - a);
  return (sang + 0.05) / (toi + 0.05);
}

/** Kiểm tỷ lệ theo loại cặp màu. */
export function dat(tyLe, loai) {
  if (!Object.hasOwn(LOAI_NGUONG, loai)) throw new Error(`Loại cặp không hợp lệ: ${loai}`);
  return tyLe >= LOAI_NGUONG[loai];
}

/** Tính kết quả cho từng cặp trong mọi theme. */
export function kiemCap(themes, pairs, nen = {}) {
  return Object.entries(themes).flatMap(([theme, colors]) => pairs.map(([fg, bg, loai]) => {
    if (!(fg in colors) || !(bg in colors)) throw new Error(`Theme ${theme} không có token ${!(fg in colors) ? fg : bg}`);
    const ty_le = tyLeTuongPhan(colors[fg], colors[bg], nenCua(nen, theme));
    return { theme, fg, bg, loai, ty_le, dat: dat(ty_le, loai) };
  }));
}

/** Mô phỏng protan, deutan hoặc tritan bằng ma trận tuyến tính. */
export function moPhong(hex, kieu) {
  if (!Object.hasOwn(MA_TRAN, kieu)) throw new Error(`Kiểu mô phỏng không hợp lệ: ${kieu}`);
  const rgb = kenh(hex).slice(0, 3).map((value) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const result = MA_TRAN[kieu].map((row) => Math.max(0, Math.min(1, row.reduce((sum, value, i) => sum + value * rgb[i], 0)))).map((s) => Math.round(255 * (s <= 0.0031308 ? 12.92 * s : 1.055 * s ** (1 / 2.4) - 0.055)));
  return `#${result.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function boChuThich(text) {
  return text.replace(/(['"`])(?:\\.|(?!\1)[^\\])*?\1|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, (match) => {
    if (/^['"`]/.test(match)) return match;
    return match.replace(/[^\r\n]/g, ' ');
  });
}

// Thư mục sinh ra hoặc của thư viện: hex trong đó không thuộc dự án.
const BO_QUA = new Set(['node_modules', '.next', 'dist', 'build', '.git']);

/** Tìm mã hex và rgb()/rgba() ngoài file token, bỏ test, stories, comment, href và selector. */
export function timHexNgoai(thuMuc, fileToken) {
  const root = path.resolve(thuMuc);
  const tokenPath = path.resolve(fileToken);
  const found = [];
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (!BO_QUA.has(entry.name)) visit(full); }
      else if (entry.isFile() && /\.(?:ts|tsx|js|jsx|css|scss|less)$/i.test(entry.name)
        && !/\.test\.|\.stories\./i.test(entry.name) && path.resolve(full) !== tokenPath) {
        const content = boChuThich(fs.readFileSync(full, 'utf8'));
        for (const [index, line] of content.split(/\r?\n/).entries()) {
          const ext = path.extname(full).toLowerCase();
          const searchable = line.replace(/href\s*=\s*(["'])#[^"']*\1/gi, '');
          if (['.css', '.scss', '.less'].includes(ext) && /^\s*[^{}]*\{\s*$/.test(searchable)) continue;
          for (const match of searchable.matchAll(/(?<![\w&])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])|\brgba?\(\s*[\d.][^)]*\)/gi)) found.push({ file: path.relative(root, full), dong: index + 1, hex: match[0] });
        }
      }
    }
  }
  visit(root);
  return found;
}

function docToken(file) {
  const value = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!value.themes || typeof value.themes !== 'object' || !Array.isArray(value.pairs)) throw new Error('Token JSON cần có themes và pairs');
  const { nen = {} } = value;
  if (!nen || typeof nen !== 'object' || Array.isArray(nen)) throw new Error('nen phải là object { theme: màu }');
  for (const [theme, mau] of Object.entries(nen)) {
    if (!Object.hasOwn(value.themes, theme)) throw new Error(`nen có theme không khai trong themes: ${theme}`);
    if (typeof mau !== 'string' || kenh(mau)[3] < 255) throw new Error(`nen.${theme} phải là màu đục`);
  }
  return { themes: value.themes, pairs: value.pairs, nen };
}

export function main(args) {
  const value = {};
  for (let i = 0; i < args.length; i++) {
    if (['--token', '--quet'].includes(args[i])) {
      const flag = args[i];
      const argument = args[++i];
      if (!argument || argument.startsWith('--')) throw new Error(`Thiếu giá trị cho ${flag}`);
      value[flag] = argument;
    }
    else if (args[i] === '--json') value.json = true;
    else throw new Error(`Tham số không hợp lệ: ${args[i]}`);
  }
  if (!value['--token']) throw new Error('Cần --token <file.json>');
  const tokenPath = path.resolve(value['--token']);
  const { themes, pairs, nen } = docToken(tokenPath);
  const cap = kiemCap(themes, pairs, nen);
  const moPhongCap = cap.filter((item) => item.loai === 'ui').flatMap((item) => Object.keys(MA_TRAN).map((kieu) => {
    const [fg, bg] = mauHienThi(themes[item.theme][item.fg], themes[item.theme][item.bg], nenCua(nen, item.theme));
    const ty_le = tyLeTuongPhan(moPhong(fg, kieu), moPhong(bg, kieu));
    return { theme: item.theme, fg: item.fg, bg: item.bg, kieu, ty_le, dat: dat(ty_le, 'ui') };
  }));
  const outside = value['--quet'] ? timHexNgoai(value['--quet'], tokenPath) : [];
  const failed = cap.some((item) => !item.dat) || moPhongCap.some((item) => !item.dat) || outside.length > 0;
  if (value.json) console.log(JSON.stringify({ pairs: cap, simulations: moPhongCap, outside }, null, 2));
  else {
    for (const item of cap) console.log(`${item.dat ? 'ĐẠT' : 'TRƯỢT'} ${item.theme}: ${item.fg}/${item.bg} ${item.loai} ${item.ty_le}:1`);
    for (const item of moPhongCap) console.log(`${item.dat ? 'ĐẠT' : 'TRƯỢT'} ${item.theme}: ${item.fg}/${item.bg} ${item.kieu} ${item.ty_le}:1`);
    for (const item of outside) console.log(`${item.hex.startsWith('#') ? 'HEX' : 'MÀU'} NGOÀI ${item.file}:${item.dong} ${item.hex}`);
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 2; }
}

