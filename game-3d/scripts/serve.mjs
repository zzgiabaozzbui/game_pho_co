/** Dependency-free production static server. TLS belongs at the reverse proxy. */
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream';
import { createGzip, gzipSync } from 'node:zlib';

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg' };
const security = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
};
const inside = (root, candidate) => candidate === root || candidate.startsWith(root + path.sep);

export async function createStaticServer(directory = new URL('../dist/', import.meta.url)) {
  const root = await realpath(fileURLToPathSafe(directory));
  await stat(path.join(root, 'index.html'));
  const gzipCache = new Map();
  return http.createServer(async (request, response) => {
    for (const [name, value] of Object.entries(security)) response.setHeader(name, value);
    const fail = (code, text) => { response.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); response.end(request.method === 'HEAD' ? '' : text); };
    if (!['GET', 'HEAD'].includes(request.method)) { response.setHeader('Allow', 'GET, HEAD'); return fail(405, 'Method not allowed'); }
    let pathname;
    try { pathname = decodeURIComponent((request.url || '/').split('?')[0]); } catch { return fail(400, 'Invalid URL'); }
    if (pathname.includes('\0') || pathname.includes('\\') || pathname.split('/').includes('..')) return fail(400, 'Invalid path');
    if (pathname === '/healthz') { response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return response.end(request.method === 'HEAD' ? '' : '{"status":"ok"}'); }
    const relative = pathname.replace(/^\/+/, '');
    if (relative.split('/').some(part => part.startsWith('.'))) return fail(404, 'Not found');
    let candidate = path.resolve(root, relative || 'index.html'), info;
    if (!inside(root, candidate)) return fail(403, 'Forbidden');
    try {
      try { info = await stat(candidate); if (info.isDirectory()) { candidate = path.join(candidate, 'index.html'); info = await stat(candidate); } }
      catch (error) {
        // Only browser navigation requests get the SPA shell, never missing assets/data.
        if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error;
        if (path.extname(pathname) || !(request.headers.accept || '').includes('text/html')) return fail(404, 'Not found');
        candidate = path.join(root, 'index.html'); info = await stat(candidate);
      }
      candidate = await realpath(candidate);
      if (!inside(root, candidate) || !info.isFile()) return fail(403, 'Forbidden');
      const extension = path.extname(candidate).toLowerCase(), tag = `W/"${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
      response.setHeader('Content-Type', mime[extension] || 'application/octet-stream');
      response.setHeader('Cache-Control', /[/\\]assets[/\\].+-[\w-]{8,}\.[\w]+$/.test(candidate) ? 'public, max-age=31536000, immutable' : 'no-cache');
      response.setHeader('ETag', tag); response.setHeader('Last-Modified', info.mtime.toUTCString());
      response.setHeader('Vary', 'Accept-Encoding');
      if ((request.headers['if-none-match'] || '').split(',').map(v => v.trim()).includes(tag)) { response.writeHead(304); return response.end(); }
      const gzip = info.size >= 1024 && ['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt'].includes(extension)
        && /(?:^|,)\s*gzip\s*(?:;\s*q=(?!0(?:\.0*)?(?:\s*,|\s*$))[\d.]+)?\s*(?:,|$)/i.test(request.headers['accept-encoding'] || '');
      if (gzip) {
        response.setHeader('Content-Encoding', 'gzip');
        if (info.size <= 8 * 1024 * 1024) {
          const cacheKey = `${candidate}:${tag}`;
          let compressed = gzipCache.get(cacheKey);
          if (!compressed) {
            const raw = await readFile(candidate);
            compressed = gzipSync(raw, { level: 6 });
            if (gzipCache.size > 32) gzipCache.clear();
            gzipCache.set(cacheKey, compressed);
          }
          response.setHeader('Content-Length', compressed.length);
          response.writeHead(200);
          return response.end(request.method === 'HEAD' ? undefined : compressed);
        }
      } else {
        response.setHeader('Content-Length', info.size);
      }
      response.writeHead(200);
      if (request.method === 'HEAD') return response.end();
      const stream = createReadStream(candidate);
      if (gzip) pipeline(stream, createGzip({ level: 6 }), response, () => {});
      else pipeline(stream, response, () => {});
    } catch (error) { if (!response.headersSent) fail(error.code === 'ENOENT' ? 404 : 500, error.code === 'ENOENT' ? 'Not found' : 'Server error'); else response.destroy(); }
  });
}
function fileURLToPathSafe(value) { return value instanceof URL ? fileURLToPath(value) : path.resolve(value); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8080), host = process.env.HOST || '127.0.0.1';
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535');
  const server = await createStaticServer(process.env.DIST_DIR || new URL('../dist/', import.meta.url));
  server.listen(port, host, () => console.log(`Phố cổ 3D listening at http://${host}:${port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
}
