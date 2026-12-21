// Online-Raum: Geräte schicken Ereignisse (POST) und holen neue Ereignisse ab (GET, etwa jede Sekunde).
// Polling statt WebSocket: funktioniert hinter jedem Netz, braucht keine Verbindung zu einer bestimmten Instanz.
import { store } from './_store.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Cache-Control': 'no-store'
};
const EVENTS = new Set(['hb', 'bye', 'round', 'stop', 'answers', 'ovr', 'var']);
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const validCode = c => /^[A-Z0-9]{4}$/.test(c || '');

export function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

export async function GET(request) {
  if (!store) return json({ error: 'Online-Speicher fehlt (Upstash Redis im Vercel-Projekt verbinden)' }, 503);
  const url = new URL(request.url);
  const code = (url.searchParams.get('code') || '').toUpperCase();
  const after = Number.parseInt(url.searchParams.get('after') || '-1', 10);
  if (!validCode(code) || Number.isNaN(after)) return json({ error: 'bad request' }, 400);
  try { return json(await store.since(code, after)); } catch (e) { console.error('store', e?.message); return json({ error: 'store' }, 502); }
}

export async function POST(request) {
  if (!store) return json({ error: 'Online-Speicher fehlt (Upstash Redis im Vercel-Projekt verbinden)' }, 503);
  const text = await request.text();
  if (text.length > 20000) return json({ error: 'too large' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
  const code = String(b.code || '').toUpperCase();
  if (!validCode(code) || !EVENTS.has(b.ev) || typeof b.from !== 'string' || b.from.length > 24) return json({ error: 'bad request' }, 400);
  try {
    const s = await store.append(code, seq => ({ s: seq, ev: b.ev, from: b.from, p: b.p ?? null, t: Date.now() }));
    return json({ s });
  } catch (e) { console.error('store', e?.message); return json({ error: 'store' }, 502); }
}
