// Đẩy web 3 lên Framer dưới dạng Code Component rồi publish.
// Chạy sau `npm run build`:
//   FRAMER_PROJECT=<link project> FRAMER_API_KEY=<key> NEXT_PUBLIC_GAME_URL=<link web 1> node framer/push.mjs
// Ảnh/âm thanh được tải lên kho asset của Framer; component thay instance cũ trong frame trang chủ.
import { build } from 'esbuild';
import { connect } from 'framer-api';
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE_NAME = 'KyHoaPhoNghe.tsx';
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const { FRAMER_PROJECT, FRAMER_API_KEY } = process.env;
if (!FRAMER_PROJECT || !FRAMER_API_KEY) throw new Error('Thiếu FRAMER_PROJECT hoặc FRAMER_API_KEY');

const cssDir = join(root, '.next/static/chunks');
// Tailwind v4 bọc CSS trong @layer; CSS không layer của Framer (reset button, font…) luôn thắng CSS có layer,
// nên gỡ vỏ @layer (giữ thứ tự theme → base → utilities) để class Tailwind áp dụng như trên web gốc.
const unlayer = (src) => {
  let out = '';
  for (let i = 0; i < src.length; ) {
    if (src.startsWith('@layer', i)) {
      const semi = src.indexOf(';', i), brace = src.indexOf('{', i);
      if (semi !== -1 && (brace === -1 || semi < brace)) { i = semi + 1; continue; } // khai báo thứ tự layer
      let depth = 1, j = brace + 1;
      for (; depth && j < src.length; j++) depth += src[j] === '{' ? 1 : src[j] === '}' ? -1 : 0;
      out += unlayer(src.slice(brace + 1, j - 1));
      i = j;
    } else out += src[i++];
  }
  return out;
};
const css = unlayer(readdirSync(cssDir).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(cssDir, f), 'utf8')).join('\n'));
if (!css) throw new Error('Không thấy CSS trong .next — chạy `npm run build` trước.');

const out = await build({
  entryPoints: [join(root, 'framer/component.tsx')],
  bundle: true,
  minifySyntax: true,
  write: false,
  format: 'esm',
  jsx: 'automatic',
  target: 'es2020',
  alias: { '@': join(root, 'src') },
  loader: { '.css': 'empty' },
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  define: {
    'process.env.NODE_ENV': '"production"',
    'process.env.NEXT_PUBLIC_GAME_URL': JSON.stringify(process.env.NEXT_PUBLIC_GAME_URL ?? 'http://localhost:3000'),
    __TAILWIND_CSS__: JSON.stringify(css),
  },
});
let code = out.outputFiles[0].text;

const framer = await connect(FRAMER_PROJECT, FRAMER_API_KEY);
try {
  // 1. Tải media lên Framer (nhớ URL đã tải trong framer/.assets-cache.json), thay /media/... bằng URL asset.
  const cachePath = join(root, 'framer/.assets-cache.json');
  const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
  const used = [...new Set(code.match(/\/media\/[A-Za-z0-9/_.-]+\.(webp|png|jpg|svg|mp3)/g) ?? [])];
  for (const path of used) {
    const file = join(root, 'public', path);
    if (!existsSync(file)) { console.warn('thiếu', path); continue; }
    const bytes = new Uint8Array(readFileSync(file));
    const key = `${FRAMER_PROJECT}|${path}|${bytes.length}`;
    if (!cache[key]) {
      const mimeType = MIME[extname(path)];
      const asset = mimeType.startsWith('image/')
        ? await framer.uploadImage({ image: { bytes, mimeType }, name: basename(path) })
        : await framer.uploadFile({ file: { bytes, mimeType }, name: basename(path) });
      cache[key] = asset.url;
      writeFileSync(cachePath, JSON.stringify(cache, null, 2));
    }
    code = code.split(path).join(cache[key]);
  }
  console.log('assets', used.length);

  // 2. Bọc export mặc định kèm annotation layout của Framer.
  const m = code.match(/export\s*\{\s*(?:(\w+)\s+as\s+)?FramerRoot\s*\};?\s*$/);
  if (!m) throw new Error('Không tìm thấy export FramerRoot trong bundle');
  code = `// @ts-nocheck
// Ký hoạ phố nghề — Giải mã Hà Thành (web 3). Sinh tự động bởi web 3/framer/push.mjs, đừng sửa tay.\n`
    + code.slice(0, m.index)
    // Framer chỉ nhận component khi export mặc định trả về cú pháp JSX.
    + `\nconst KyHoaPhoNgheInner = ${m[1] ?? 'FramerRoot'};\n\n/**\n * @framerSupportedLayoutWidth any-prefer-fixed\n * @framerSupportedLayoutHeight any\n * @framerIntrinsicWidth 1200\n * @framerIntrinsicHeight 6000\n */\nexport default function KyHoaPhoNghe(props) {\n  return <KyHoaPhoNgheInner {...props} />;\n}\n`;
  writeFileSync(join(root, 'framer/KyHoaPhoNghe.framer.js'), code);

  // 3. Tạo hoặc cập nhật code file.
  const files = await framer.getCodeFiles();
  let file = files.find((f) => f.name === FILE_NAME);
  file = file ? await file.setFileContent(code) : await framer.createCodeFile(FILE_NAME, code);
  for (let i = 0; i < 12 && !file.exports.length; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    file = (await framer.getCodeFiles()).find((f) => f.name === FILE_NAME);
  }
  const exp = file.exports.find((e) => e.isDefaultExport) ?? file.exports[0];
  if (!exp?.insertURL) throw new Error('Code file không có export component: ' + JSON.stringify(file.exports));
  console.log('codeFile', file.name, code.length, 'chars', exp.insertURL);

  // 4. Đặt component vào frame breakpoint của trang chủ, thay instance cũ.
  const [home] = (await framer.getNodesWithType('WebPageNode')).filter((p) => p.path === '/');
  const [frame] = await home.getChildren();
  const old = await frame.getChildren();
  const existing = old.find((n) => n.insertURL?.split('@')[0] === exp.insertURL.split('@')[0]);
  if (!existing) {
    if (old.length) await framer.removeNodes(old.map((n) => n.id));
    await framer.addComponentInstance({ url: exp.insertURL, parentId: frame.id, attributes: { width: '1fr', height: 'fit-content', position: 'relative' } });
    console.log('instance mới trong', frame.name, '(đã gỡ', old.map((n) => n.name).join(', ') || 'không có', ')');
  }

  // 5. Publish preview rồi đưa lên production.
  const { deployment, hostnames } = await framer.publish();
  console.log('preview', hostnames.map((h) => h.hostname ?? h).join(', '));
  const prod = await framer.deploy(deployment.id);
  console.log('production', prod.map((h) => h.hostname ?? h).join(', '));
} finally {
  await framer.disconnect();
}
