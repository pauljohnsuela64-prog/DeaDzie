import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const routes = new Map([
  ['/', ['../apps/client/index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['../apps/client/style.css', 'text/css; charset=utf-8']]
]);
export function createPreview() {
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET') { res.writeHead(405, { Allow: 'GET' }).end(); return; }
    const path = (req.url ?? '').split('?')[0];
    if (path === '/health') {
      res.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify({status:'ok',project:'DeaDzie',phase:0})); return;
    }
    const route = routes.get(path);
    if (!route) { res.writeHead(404).end('Not found'); return; }
    try {
      const data = await readFile(new URL(route[0], import.meta.url));
      res.writeHead(200, {'Content-Type':route[1]}).end(data);
    } catch { res.writeHead(500).end('Preview unavailable'); }
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 5173);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  const server = createPreview();
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`DeaDzie Phase 0: http://127.0.0.1:${port}`));
}
