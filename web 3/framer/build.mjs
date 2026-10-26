// Đóng gói web 3 thành 1 file HTML tự chứa để dán vào Framer (Insert → Embed → HTML).
// Chạy sau `npm run build` (lấy CSS Tailwind đã biên dịch trong .next): `node framer/build.mjs`.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };

const cssDir = join(root, '.next/static/chunks');
const cssFiles = existsSync(cssDir) ? readdirSync(cssDir).filter((f) => f.endsWith('.css')) : [];
if (!cssFiles.length) throw new Error('Không thấy CSS trong .next/static/chunks — chạy `npm run build` trước.');
const css = cssFiles.map((f) => readFileSync(join(cssDir, f), 'utf8')).join('\n');

const out = await build({
  entryPoints: [join(root, 'framer/entry.tsx')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  target: 'es2020',
  alias: { '@': join(root, 'src') },
  loader: { '.css': 'empty' },
  define: {
    'process.env.NODE_ENV': '"production"',
    'process.env.NEXT_PUBLIC_GAME_URL': JSON.stringify(process.env.NEXT_PUBLIC_GAME_URL ?? 'http://localhost:3000'),
  },
});
let js = out.outputFiles[0].text;

// Thay đường dẫn /media/... bằng data URI để file chạy được ở bất kỳ đâu.
const used = new Set(js.match(/\/media\/[A-Za-z0-9/_.-]+\.(webp|png|jpg|svg|mp3)/g) ?? []);
let mediaBytes = 0;
for (const path of used) {
  const file = join(root, 'public', path);
  if (!existsSync(file)) { console.warn('thiếu', path); continue; }
  const buf = readFileSync(file);
  mediaBytes += buf.length;
  js = js.split(path).join(`data:${MIME[extname(path)]};base64,${buf.toString('base64')}`);
}

const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Ký hoạ phố nghề — Giải mã Hà Thành</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=VT323&subset=vietnamese&display=swap" rel="stylesheet" />
<style>${css}</style>
</head>
<body class="antialiased font-pixel">
<div id="root"></div>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>
`;
const dest = join(root, 'framer/ky-hoa-pho-nghe.html');
writeFileSync(dest, html);
console.log(`OK ${dest}: ${(html.length / 1e6).toFixed(2)} MB (${used.size} media, ${(mediaBytes / 1e6).toFixed(2)} MB gốc)`);
