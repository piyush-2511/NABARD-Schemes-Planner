// Runs the whole site on this computer, with the login and Ask AI. Started by start.cmd.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { exec } from 'node:child_process';
import site from './netlify/edge-functions/site.js';

try { globalThis.SITE_SETTINGS = { ...await import('./settings.js') }; }
catch (e) { console.log(e.code === 'ERR_MODULE_NOT_FOUND' ? 'settings.js is missing from this folder.' : 'settings.js has a typing mistake: ' + e.message); process.exit(1); }

const PORT = +process.env.PORT || 8888, URL0 = `http://localhost:${PORT}`, ROOT = path.join(import.meta.dirname, 'public');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };
async function file(p) {
  const f = path.join(ROOT, p === '/' ? 'index.html' : path.normalize(decodeURIComponent(p)));
  try { if (!f.startsWith(ROOT + path.sep)) throw 0; return new Response(await fs.readFile(f), { headers: { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' } }); }
  catch { return new Response(await fs.readFile(path.join(ROOT, '404.html')), { status: 404, headers: { 'Content-Type': TYPE['.html'] } }); }
}
const server = http.createServer(async (q, s) => {
  try {
    const body = q.method === 'GET' || q.method === 'HEAD' ? undefined : Readable.toWeb(q);
    const req = new Request(URL0 + q.url, { method: q.method, headers: q.headers, body, duplex: 'half' });
    const r = await site(req, { ip: q.socket.remoteAddress, next: () => file(new URL(req.url).pathname) });
    s.writeHead(r.status, Object.fromEntries(r.headers));
    if (r.body && q.method !== 'HEAD') Readable.fromWeb(r.body).on('error', () => s.end()).pipe(s); else s.end();
  } catch (e) { console.log(e.message); if (!s.headersSent) s.writeHead(500); s.end('Something went wrong.'); }
});
server.on('error', e => { console.log(e.code === 'EADDRINUSE' ? `The site is already running. Open ${URL0}` : e.message); process.exit(1); });
server.listen(PORT, 'localhost', () => {
  console.log(`\n  Your site is running at ${URL0}\n  Keep this window open. Close it to stop.\n  After changing settings.js, close this window and start again.\n`);
  if (process.platform === 'win32' && !process.env.NO_OPEN) exec(`start "" ${URL0}`);
});
