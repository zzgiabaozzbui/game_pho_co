#!/usr/bin/env node
// Chọn file cần review và gom thành bundle từ git diff.
//
//   node review-scope.mjs [BASE..HEAD]   (chạy ở gốc repo; không đối số = working tree)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const LOCKFILE = new Set([
  'package-lock.json', 'npm-shrinkwrap.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb', 'composer.lock',
  'Gemfile.lock', 'Cargo.lock', 'poetry.lock', 'Pipfile.lock', 'go.sum', 'packages.lock.json', 'apm.lock.yaml',
]);
const THU_MUC_SINH_RA = new Set(['node_modules', 'dist', 'build', 'obj', 'coverage', '.next', '.nuxt', 'target', 'vendor']);
const TEN_SINH_RA = /\.min\.(js|css)$|\.(map|snap)$|\.Designer\.cs$|\.g(\.i)?\.cs$|\.generated\./;
const DUOI_I18N = new Set(['.properties', '.json', '.po', '.resx', '.yml', '.yaml', '.arb', '.strings']);

const taoRegex = (s) => {
  try {
    return new RegExp(s);
  } catch {
    throw new Error(`regex sai: ${s}`);
  }
};

function lyDoBoQua({ file, nhiPhan }, ignore) {
  const ten = path.posix.basename(file);
  if (nhiPhan) return 'nhị phân';
  if (LOCKFILE.has(ten)) return 'lockfile';
  if (path.posix.dirname(file).split('/').some((d) => THU_MUC_SINH_RA.has(d)) || TEN_SINH_RA.test(ten)) return 'sinh ra';
  if (ignore.some((re) => re.test(file))) return 'ignore';
  return null;
}

function khoaNhom(file, groups) {
  for (const [i, re] of groups.entries()) {
    const key = re.exec(file)?.groups?.key;
    if (key) return `g${i}:${key}`;
  }
  const thuMuc = path.posix.dirname(file).split('/').filter((d) => d !== '__tests__').join('/');
  const ten = path.posix.basename(file);
  let goc = ten.split('.')[0].replace(/[_-](tests?|spec|selftest)$/i, '').replace(/(Tests?|Spec)$/, '').toLowerCase();
  if (DUOI_I18N.has(path.posix.extname(ten))) goc = goc.replace(/[_-][a-z]{2}([_-][a-z]{2})?$/, '');
  return `${thuMuc}/${goc}`;
}

/**
 * Bỏ file không cần review rồi gom phần còn lại thành bundle, không tách một nhóm giữa hai bundle.
 * @param {Array<{file: string, dong: number, nhiPhan?: boolean}>} tep
 * @param {{ignore?: string[], groups?: string[], maxFiles?: number, maxLines?: number}} cauHinh
 */
export function gomBundle(tep, cauHinh = {}) {
  const { maxFiles = 8, maxLines = 500 } = cauHinh;
  const ignore = (cauHinh.ignore ?? []).map(taoRegex);
  const groups = (cauHinh.groups ?? []).map(taoRegex);
  const boQua = [];
  const nhom = new Map();
  for (const t of tep) {
    const lyDo = lyDoBoQua(t, ignore);
    if (lyDo) boQua.push({ file: t.file, lyDo });
    else {
      const khoa = khoaNhom(t.file, groups);
      nhom.set(khoa, [...(nhom.get(khoa) ?? []), t]);
    }
  }
  const bundles = [];
  for (const khoa of [...nhom.keys()].sort()) {
    const files = nhom.get(khoa);
    const dong = files.reduce((n, t) => n + t.dong, 0);
    const cuoi = bundles.at(-1);
    if (cuoi && cuoi.files.length + files.length <= maxFiles && cuoi.dong + dong <= maxLines) {
      cuoi.files.push(...files.map((t) => t.file));
      cuoi.dong += dong;
    } else bundles.push({ id: `B${bundles.length + 1}`, files: files.map((t) => t.file), dong });
  }
  return { boQua, bundles };
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });

function docDiff(khoang) {
  const tep = [];
  for (const dong of git('diff', '--numstat', '--no-renames', '-z', khoang ?? 'HEAD').split('\0').filter(Boolean)) {
    const [them, xoa, ...file] = dong.split('\t');
    tep.push({ file: file.join('\t'), dong: them === '-' ? 0 : Number(them) + Number(xoa), nhiPhan: them === '-' });
  }
  if (khoang) return tep;
  for (const file of git('ls-files', '--others', '--exclude-standard', '-z').split('\0').filter(Boolean)) {
    const noiDung = fs.readFileSync(file);
    const nhiPhan = noiDung.subarray(0, 8000).includes(0);
    const text = noiDung.toString('utf8');
    tep.push({ file, dong: nhiPhan || !text ? 0 : text.replace(/\n$/, '').split('\n').length, nhiPhan });
  }
  return tep;
}

function main() {
  const khoang = process.argv[2];
  let goc;
  try {
    goc = git('rev-parse', '--show-toplevel').trim();
  } catch {
    throw new Error('không phải repo git');
  }
  process.chdir(goc);
  const cauHinhFile = path.join(goc, 'docs', 'agent', 'review-bundles.json');
  let cauHinh = {};
  if (fs.existsSync(cauHinhFile)) {
    try {
      cauHinh = JSON.parse(fs.readFileSync(cauHinhFile, 'utf8'));
    } catch {
      throw new Error(`JSON cấu hình hỏng: ${cauHinhFile}`);
    }
  }
  let tep;
  try {
    tep = docDiff(khoang);
  } catch (e) {
    throw new Error(`git diff lỗi (khoảng ${khoang ?? 'working tree'}): ${String(e.stderr ?? e.message).trim().split('\n')[0]}`);
  }
  console.log(JSON.stringify({ khoang: khoang ?? 'working tree', ...gomBundle(tep, cauHinh) }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
