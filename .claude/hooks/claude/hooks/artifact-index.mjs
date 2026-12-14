#!/usr/bin/env node
// Đồng bộ docs/artifact/index.json sau khi ghi intent.md, progress.md hoặc plan.md; thiếu đường dẫn hoặc thiếu CLI
// observatory (repo consumer) thì bỏ qua; ATHENA_ARTIFACT_INDEX_CLI trỏ sai thì cảnh báo stderr rồi bỏ qua.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ARTIFACT_PATH = /(?:^|[\\/])docs[\\/]artifact[\\/]([^\\/]+)[\\/](?:intent|progress|plan)\.md$/i;

/**
 * Tìm các đường dẫn file trong payload (tương tự hàm planPaths của plan-table.mjs: đệ quy duyệt object/string).
 * @param {unknown} v
 * @param {string[]} [out]
 * @returns {string[]}
 */
export function artifactPaths(v, out = []) {
  if (typeof v === 'string') {
    if (ARTIFACT_PATH.test(v.trim())) out.push(v.trim());
  } else if (v && typeof v === 'object') {
    for (const x of Object.values(v)) artifactPaths(x, out);
  }
  return out;
}

/**
 * Xác định cwd theo thứ tự ưu tiên: CLAUDE_PROJECT_DIR || payload.cwd || process.cwd()
 * @param {Record<string, unknown>} [payload]
 * @returns {string}
 */
export function getCwd(payload = {}) {
  return process.env.CLAUDE_PROJECT_DIR || (typeof payload?.cwd === 'string' ? payload.cwd : '') || process.cwd();
}

/**
 * Tìm đường dẫn tới CLI artifactIndexCli.ts
 * @param {string} cwd
 * @returns {string}
 */
export function resolveCli(cwd) {
  if (process.env.ATHENA_ARTIFACT_INDEX_CLI) return process.env.ATHENA_ARTIFACT_INDEX_CLI;
  const hookDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.join(cwd, 'tools', 'observatory', 'server', 'artifactIndexCli.ts'),
    path.resolve(hookDir, '../../../../tools/observatory/server/artifactIndexCli.ts'),
    path.resolve(hookDir, '../../../tools/observatory/server/artifactIndexCli.ts'),
    path.resolve(hookDir, '../../tools/observatory/server/artifactIndexCli.ts'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return path.join(cwd, 'tools', 'observatory', 'server', 'artifactIndexCli.ts');
}

/**
 * Gọi CLI artifactIndexCli.ts <cwd>; repo không có CLI (consumer) → bỏ qua, trả null.
 * ATHENA_ARTIFACT_INDEX_CLI trỏ tới file không có → cảnh báo stderr, bỏ qua.
 * @param {string} cwd
 * @returns {string | null}
 */
export function runSync(cwd) {
  const cli = resolveCli(cwd);
  if (!fs.existsSync(cli)) {
    if (cli === process.env.ATHENA_ARTIFACT_INDEX_CLI) {
      process.stderr.write(`ATHENA_ARTIFACT_INDEX_CLI trỏ tới file không có: ${cli}\n`);
    }
    return null;
  }
  return execFileSync(process.execPath, [cli, cwd], {
    encoding: 'utf8',
    stdio: 'pipe',
  });
}

export function main() {
  let payload = {};
  try {
    payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    /* stdin rỗng hoặc không phải JSON */
  }

  const paths = artifactPaths(payload);
  if (paths.length === 0) {
    return;
  }

  const cwd = getCwd(payload);
  try {
    runSync(cwd);
  } catch (err) {
    const msg = err.stderr || err.stdout || err.message || String(err);
    process.stderr.write(msg.includes('Lỗi đồng bộ index') ? msg : `Lỗi đồng bộ index: ${msg}\n`);
    process.exit(err.status || 1);
  }
}

if (process.argv[1] && path.basename(process.argv[1]) === 'artifact-index.mjs') {
  main();
}
