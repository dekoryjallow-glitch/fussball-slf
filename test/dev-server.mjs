// Lokaler Server wie auf Vercel: dist/ statisch + api/room und api/var. Start: SLF_DEV=1 node test/dev-server.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import * as room from '../api/room.js';
import * as vr from '../api/var.js';
import * as league from '../api/league.js';
import * as waitlist from '../api/warteliste.js';

const port = Number(process.argv[2] || 8790);
const routes = { '/api/room': room, '/api/var': vr, '/api/league': league, '/api/warteliste': waitlist };
const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8' };

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  const mod = routes[url.pathname];
  if (mod) {
    const body = ['POST', 'PUT'].includes(req.method) ? await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); }) : undefined;
    const handler = mod[req.method];
    const out = handler ? await handler(new Request(url, { method: req.method, headers: req.headers, body })) : new Response('method', { status: 405 });
    res.writeHead(out.status, Object.fromEntries(out.headers));
    return res.end(Buffer.from(await out.arrayBuffer()));
  }
  const file = join('dist', url.pathname === '/' ? 'index.html' : url.pathname === '/warteliste' ? 'warteliste.html' : url.pathname);
  try { const data = await readFile(file); res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }); res.end(data); }
  catch { res.writeHead(404); res.end('not found'); }
}).listen(port, () => console.log('dev server on', port));
