#!/usr/bin/env node
// Bài kiểm cho artifact-index.mjs.
//
// ⚠️  BẢN SAO ĐỒNG BỘ — hai bản trong packages/agents-private/{claude,agy}/hooks/ GIỐNG HỆT TỪNG BYTE.
//
//   node hooks/artifact-index.selftest.mjs

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ARTIFACT_PATH,
  artifactPaths,
  getCwd,
  resolveCli,
} from './artifact-index.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HOOK = path.join(HERE, 'artifact-index.mjs');
const REPO_ROOT = path.resolve(HERE, '../../../..');

// ============================================================================
// 1. UNIT TESTS
// ============================================================================

// 1.1 ARTIFACT_PATH regex & artifactPaths
// Khớp cả 3 basename: intent.md, progress.md, plan.md với cả '/' và '\'
const validPaths = [
  'docs/artifact/2026-10-17-test/intent.md',
  'docs/artifact/2026-10-17-test/progress.md',
  'docs/artifact/2026-10-17-test/plan.md',
  'docs\\artifact\\2026-10-17-test\\intent.md',
  'docs\\artifact\\2026-10-17-test\\progress.md',
  'docs\\artifact\\2026-10-17-test\\plan.md',
  '/home/user/repo/docs/artifact/my-mission/intent.md',
  'C:\\Users\\User\\repo\\docs\\artifact\\my-mission\\plan.md',
];
for (const p of validPaths) {
  assert.ok(ARTIFACT_PATH.test(p), `ARTIFACT_PATH phải khớp: ${p}`);
  assert.deepEqual(artifactPaths(p), [p], `artifactPaths phải tìm thấy: ${p}`);
}

// File khác hoặc đường dẫn không đúng cấu trúc -> không khớp
const invalidPaths = [
  'docs/artifact/2026-10-17-test/spec.md',
  'docs/artifact/2026-10-17-test/notes.txt',
  'docs/artifact/2026-10-17-test/readme.md',
  'docs/artifact/2026-10-17-test/intent.md.bak',
  'docs/artifact/2026-10-17-test/myplan.md',
  'docs/artifact/intent.md',
  'docs/other/2026-10-17-test/intent.md',
  'artifact/2026-10-17-test/plan.md',
];
for (const p of invalidPaths) {
  assert.ok(!ARTIFACT_PATH.test(p), `ARTIFACT_PATH không được khớp: ${p}`);
  assert.deepEqual(artifactPaths(p), [], `artifactPaths phải trả về rỗng cho: ${p}`);
}

// Payload lồng nhau (nested objects, mảng)
const nestedPayload = {
  tool: 'write_file',
  args: {
    target: 'docs/artifact/m1/intent.md',
    details: [
      { file: 'docs/artifact/m2/progress.md' },
      'ignored/file.md',
      { deeper: { path: 'docs\\artifact\\m3\\plan.md' } },
    ],
  },
};
assert.deepEqual(artifactPaths(nestedPayload), [
  'docs/artifact/m1/intent.md',
  'docs/artifact/m2/progress.md',
  'docs\\artifact\\m3\\plan.md',
]);

// Thiếu path hoặc payload rỗng -> mảng rỗng
assert.deepEqual(artifactPaths({}), []);
assert.deepEqual(artifactPaths(null), []);
assert.deepEqual(artifactPaths(undefined), []);
assert.deepEqual(artifactPaths(''), []);
assert.deepEqual(artifactPaths({ tool_name: 'read_file', path: 'src/app.ts' }), []);

// 1.2 getCwd: kiểm tra thứ tự ưu tiên CLAUDE_PROJECT_DIR || payload.cwd || process.cwd()
const origClaudeProjectDir = process.env.CLAUDE_PROJECT_DIR;
try {
  // Ưu tiên 1: CLAUDE_PROJECT_DIR
  process.env.CLAUDE_PROJECT_DIR = '/custom/claude/dir';
  assert.equal(getCwd({ cwd: '/payload/dir' }), '/custom/claude/dir');
  assert.equal(getCwd({}), '/custom/claude/dir');
  assert.equal(getCwd(), '/custom/claude/dir');

  // Ưu tiên 2: payload.cwd khi không có CLAUDE_PROJECT_DIR
  delete process.env.CLAUDE_PROJECT_DIR;
  assert.equal(getCwd({ cwd: '/payload/dir' }), '/payload/dir');

  // Ưu tiên 3: process.cwd() khi payload.cwd rỗng hoặc không phải string
  assert.equal(getCwd({ cwd: '' }), process.cwd());
  assert.equal(getCwd({ cwd: 123 }), process.cwd());
  assert.equal(getCwd({}), process.cwd());
  assert.equal(getCwd(), process.cwd());
} finally {
  if (origClaudeProjectDir !== undefined) {
    process.env.CLAUDE_PROJECT_DIR = origClaudeProjectDir;
  } else {
    delete process.env.CLAUDE_PROJECT_DIR;
  }
}

// 1.3 resolveCli: tìm thấy CLI trên môi trường hiện tại
const resolvedDefault = resolveCli(REPO_ROOT);
assert.ok(fs.existsSync(resolvedDefault), `CLI mặc định phải tồn tại: ${resolvedDefault}`);
assert.equal(path.basename(resolvedDefault), 'artifactIndexCli.ts');

const origCliEnv = process.env.ATHENA_ARTIFACT_INDEX_CLI;
try {
  // Khi ATHENA_ARTIFACT_INDEX_CLI trỏ tới file tồn tại
  process.env.ATHENA_ARTIFACT_INDEX_CLI = resolvedDefault;
  assert.equal(resolveCli('/dummy/cwd'), resolvedDefault);
} finally {
  if (origCliEnv !== undefined) {
    process.env.ATHENA_ARTIFACT_INDEX_CLI = origCliEnv;
  } else {
    delete process.env.ATHENA_ARTIFACT_INDEX_CLI;
  }
}

// ============================================================================
// 2. END-TO-END / INTEGRATION TESTS
// ============================================================================

// 2.1 Khi payload không có đường dẫn 3 file: hook thoát êm (exit code 0), không gọi CLI, không có lỗi
{
  const rEmpty = spawnSync(process.execPath, [HOOK], { input: '{}', encoding: 'utf8' });
  assert.equal(rEmpty.status, 0, 'Payload {} phải thoát 0');
  assert.equal(rEmpty.stderr, '', 'Payload {} không in stderr');

  const rOther = spawnSync(
    process.execPath,
    [HOOK],
    { input: JSON.stringify({ file_path: 'src/main.ts' }), encoding: 'utf8' }
  );
  assert.equal(rOther.status, 0, 'Payload file khác phải thoát 0');
  assert.equal(rOther.stderr, '', 'Payload file khác không in stderr');

  const rInvalidJson = spawnSync(process.execPath, [HOOK], { input: 'not a json', encoding: 'utf8' });
  assert.equal(rInvalidJson.status, 0, 'Payload non-JSON phải thoát 0');
  assert.equal(rInvalidJson.stderr, '', 'Payload non-JSON không in stderr');
}

// 2.2 Tạo fixture repo tạm: kiểm tra sinh index.json và tuyệt đối không tự git commit
{
  const fixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), 'artifact-index-fixture-'));
  try {
    // Khởi tạo git repo tạm để theo dõi commit count
    execFileSync('git', ['init', '-q'], { cwd: fixtureDir });
    execFileSync('git', ['config', 'user.name', 'Tester'], { cwd: fixtureDir });
    execFileSync('git', ['config', 'user.email', 'tester@example.com'], { cwd: fixtureDir });
    fs.writeFileSync(path.join(fixtureDir, 'README.md'), '# Fixture\n');
    execFileSync('git', ['add', 'README.md'], { cwd: fixtureDir });
    execFileSync('git', ['commit', '-m', 'Initial commit'], { cwd: fixtureDir });

    const getCommitCount = () =>
      execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: fixtureDir, encoding: 'utf8' }).trim();
    assert.equal(getCommitCount(), '1', 'Repo fixture ban đầu có đúng 1 commit');

    const missionDir = path.join(fixtureDir, 'docs', 'artifact', '2026-10-17-test-mission');
    fs.mkdirSync(missionDir, { recursive: true });

    // (a) Ghi intent.md
    const intentPath = path.join(missionDir, 'intent.md');
    fs.writeFileSync(intentPath, '# Test Mission\n\n**Mục tiêu:** Thử nghiệm selftest hook artifact-index.\n');

    const resIntent = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({ tool_input: { file_path: intentPath }, cwd: fixtureDir }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: fixtureDir },
    });
    assert.equal(resIntent.status, 0, `Hook thất bại khi ghi intent: ${resIntent.stderr}`);

    const indexPath = path.join(fixtureDir, 'docs', 'artifact', 'index.json');
    assert.ok(fs.existsSync(indexPath), 'docs/artifact/index.json phải được sinh ra');
    const index1 = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    assert.equal(index1.schemaVersion, 1);
    assert.ok(index1.missions.some((m) => m.id === '2026-10-17-test-mission'));

    // Kiểm tra tuyệt đối không tự commit git
    assert.equal(getCommitCount(), '1', 'Hook tuyệt đối không được tự git commit');
    const statusOut = execFileSync('git', ['status', '--porcelain', '-uall'], { cwd: fixtureDir, encoding: 'utf8' });
    assert.ok(statusOut.includes('docs/artifact/index.json'), 'index.json phải ở trạng thái chưa commit');

    // (b) Ghi progress.md
    const progressPath = path.join(missionDir, 'progress.md');
    fs.writeFileSync(
      progressPath,
      '| ID | Task | Phụ thuộc | Trạng thái |\n|---|---|---|---|\n| T1 | Việc A | — | TODO |\n'
    );
    const resProgress = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({ tool_input: { file_path: progressPath }, cwd: fixtureDir }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: fixtureDir },
    });
    assert.equal(resProgress.status, 0, `Hook thất bại khi ghi progress: ${resProgress.stderr}`);
    const index2 = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    const missionEntry = index2.missions.find((m) => m.id === '2026-10-17-test-mission');
    assert.equal(missionEntry?.taskCounts.TODO, 1, 'taskCounts.TODO phải cập nhật theo progress.md');
    assert.equal(getCommitCount(), '1', 'Commit count không tăng sau khi chạy hook với progress.md');

    // (c) Ghi plan.md
    const planPath = path.join(missionDir, 'plan.md');
    fs.writeFileSync(planPath, '# Plan\n\n### Task 1: Việc A\nXong khi: pass.\n');
    const resPlan = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({ tool_input: { file_path: planPath }, cwd: fixtureDir }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: fixtureDir },
    });
    assert.equal(resPlan.status, 0, `Hook thất bại khi ghi plan: ${resPlan.stderr}`);
    assert.equal(getCommitCount(), '1', 'Commit count không tăng sau khi chạy hook với plan.md');
  } finally {
    fs.rmSync(fixtureDir, { recursive: true, force: true });
  }
}

// 2.3 Trường hợp CLI báo lỗi: hook in lỗi ra stderr và thoát với exit code non-zero (không nuốt lỗi)
{
  const tmpErrDir = fs.mkdtempSync(path.join(os.tmpdir(), 'artifact-index-err-'));
  try {
    // Tạo CLI ném lỗi
    const failingCli = path.join(tmpErrDir, 'failingCli.mjs');
    fs.writeFileSync(failingCli, 'throw new Error("Lỗi cố tình từ CLI");\n');

    const resErr = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({
        tool_input: { file_path: 'docs/artifact/test-err/intent.md' },
        cwd: tmpErrDir,
      }),
      encoding: 'utf8',
      env: {
        ...process.env,
        ATHENA_ARTIFACT_INDEX_CLI: failingCli,
      },
    });

    assert.notEqual(resErr.status, 0, 'Hook phải thoát mã lỗi khi CLI thất bại');
    assert.ok(
      resErr.stderr.includes('Lỗi cố tình từ CLI') || resErr.stderr.includes('Lỗi đồng bộ index'),
      `Stderr phải chứa thông báo lỗi CLI: ${resErr.stderr}`
    );
  } finally {
    fs.rmSync(tmpErrDir, { recursive: true, force: true });
  }
}

// 2.4 Repo không có CLI observatory (consumer): hook bỏ qua, thoát 0, không in stderr.
// Chép hook ra thư mục tạm để các đường dẫn tương đối theo hookDir không trỏ về CLI của kit.
{
  const tmpNoCli = fs.mkdtempSync(path.join(os.tmpdir(), 'artifact-index-nocli-'));
  try {
    const hookCopy = path.join(tmpNoCli, 'a', 'b', 'c', 'hooks', 'artifact-index.mjs');
    fs.mkdirSync(path.dirname(hookCopy), { recursive: true });
    fs.copyFileSync(HOOK, hookCopy);
    const { ATHENA_ARTIFACT_INDEX_CLI, ...env } = process.env;

    const resNoCli = spawnSync(process.execPath, [hookCopy], {
      input: JSON.stringify({ tool_input: { file_path: 'docs/artifact/test-nocli/intent.md' }, cwd: tmpNoCli }),
      encoding: 'utf8',
      env: { ...env, CLAUDE_PROJECT_DIR: tmpNoCli },
    });

    assert.equal(resNoCli.status, 0, `Thiếu CLI phải thoát 0: ${resNoCli.stderr}`);
    assert.equal(resNoCli.stderr, '', 'Thiếu CLI không in stderr');
  } finally {
    fs.rmSync(tmpNoCli, { recursive: true, force: true });
  }
}

// 2.5 ATHENA_ARTIFACT_INDEX_CLI trỏ tới file không có: cảnh báo một dòng stderr, thoát 0, không dò CLI mặc định.
{
  const tmpMissing = fs.mkdtempSync(path.join(os.tmpdir(), 'artifact-index-missing-'));
  try {
    const missingCli = path.join(tmpMissing, 'khong-co', 'artifactIndexCli.ts');
    const resMissing = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({ tool_input: { file_path: 'docs/artifact/test-missing/intent.md' }, cwd: tmpMissing }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: tmpMissing, ATHENA_ARTIFACT_INDEX_CLI: missingCli },
    });

    assert.equal(resMissing.status, 0, `Env trỏ sai phải thoát 0: ${resMissing.stderr}`);
    assert.equal(
      resMissing.stderr,
      `ATHENA_ARTIFACT_INDEX_CLI trỏ tới file không có: ${missingCli}\n`,
      'Env trỏ sai phải in đúng một dòng cảnh báo'
    );
    assert.ok(!fs.existsSync(path.join(tmpMissing, 'docs')), 'Env trỏ sai không được dò CLI mặc định');
  } finally {
    fs.rmSync(tmpMissing, { recursive: true, force: true });
  }
}

// ============================================================================
// 3. KIỂM TRA BYTE-IDENTICAL
// ============================================================================
{
  const claudeHook = path.join(REPO_ROOT, 'packages/agents-private/claude/hooks/artifact-index.mjs');
  const agyHook = path.join(REPO_ROOT, 'packages/agents-private/agy/hooks/artifact-index.mjs');
  const claudeSelftest = path.join(REPO_ROOT, 'packages/agents-private/claude/hooks/artifact-index.selftest.mjs');
  const agySelftest = path.join(REPO_ROOT, 'packages/agents-private/agy/hooks/artifact-index.selftest.mjs');

  const hookClaudeBuf = fs.readFileSync(claudeHook);
  const hookAgyBuf = fs.readFileSync(agyHook);
  assert.equal(
    Buffer.compare(hookClaudeBuf, hookAgyBuf),
    0,
    'Hook artifact-index.mjs của Claude và AGY phải byte-identical'
  );

  const selftestClaudeBuf = fs.readFileSync(claudeSelftest);
  const selftestAgyBuf = fs.readFileSync(agySelftest);
  assert.equal(
    Buffer.compare(selftestClaudeBuf, selftestAgyBuf),
    0,
    'Selftest artifact-index.selftest.mjs của Claude và AGY phải byte-identical'
  );
}

console.log('✓ artifact-index selftest: ĐẠT');
