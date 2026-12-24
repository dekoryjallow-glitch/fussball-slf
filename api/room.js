// Online-Raum: Geräte schicken Ereignisse (POST) und holen neue Ereignisse ab (GET, etwa jede Sekunde).
// Polling statt WebSocket: funktioniert hinter jedem Netz, braucht keine Verbindung zu einer bestimmten Instanz.
//
// Schutz: Limits je IP, erlaubte Herkunft, Größenlimit. Jedes Gerät schickt einen geheimen Schlüssel mit;
// der erste Schlüssel bindet die Absender-ID im Raum, damit niemand unter fremder ID schreiben kann.
import { createHash } from 'node:crypto';
import { store } from './_store.js';
import { allow, clientIp, corsHeaders, originAllowed } from './_guard.js';

const EVENTS = new Set(['hb', 'bye', 'round', 'stop', 'answers', 'ovr', 'var']);
const json = (request, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(request, 'GET, POST, OPTIONS'), 'Content-Type': 'application/json' } });
const validCode = c => /^[A-Z0-9]{4}$/.test(c || '');
const noStore = request => json(request, { error: 'Online-Speicher fehlt (Upstash Redis im Vercel-Projekt verbinden)' }, 503);

export function OPTIONS(request) { return new Response(null, { status: 204, headers: corsHeaders(request, 'GET, POST, OPTIONS') }); }

export async function GET(request) {
  if (!store) return noStore(request);
  if (!originAllowed(request)) return json(request, { error: 'forbidden' }, 403);
  const url = new URL(request.url);
  const code = (url.searchParams.get('code') || '').toUpperCase();
  const after = Number.parseInt(url.searchParams.get('after') || '-1', 10);
  if (!validCode(code) || Number.isNaN(after)) return json(request, { error: 'bad request' }, 400);
  const ip = clientIp(request);
  try {
    // Beitreten (after < 0) ist eng begrenzt, damit niemand Raumcodes durchprobiert.
    // Das laufende Abholen zählt nur im Speicher der Instanz, um Redis-Befehle zu sparen.
    const ok = after < 0 ? await allow(`join:${ip}`, 30, 60) : await allow(`poll:${ip}`, 1200, 60, false);
    if (!ok) return json(request, { error: 'too many requests' }, 429);
    // now: Serverzeit, damit alle Geräte das Alter eines Ereignisses gleich messen (Abpfiff-Countdown)
    return json(request, { ...await store.since(code, after), now: Date.now() });
  } catch (e) { console.error('store', e?.message); return json(request, { error: 'store' }, 502); }
}

export async function POST(request) {
  if (!store) return noStore(request);
  if (!originAllowed(request)) return json(request, { error: 'forbidden' }, 403);
  const text = await request.text();
  if (text.length > 20000) return json(request, { error: 'too large' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json(request, { error: 'bad json' }, 400); }
  const code = String(b?.code || '').toUpperCase();
  if (!validCode(code) || !EVENTS.has(b.ev) || typeof b.from !== 'string' || !/^[a-z0-9]{1,24}$/i.test(b.from) || typeof (b.p ?? {}) !== 'object') return json(request, { error: 'bad request' }, 400);
  const key = typeof b.key === 'string' && b.key.length <= 64 ? b.key : '';
  try {
    if (!await allow(`post:${clientIp(request)}`, 400, 60)) return json(request, { error: 'too many requests' }, 429);
    // Ältere App-Versionen schicken keinen Schlüssel: erlaubt, solange die ID noch nicht gebunden ist
    const slot = `slf:${code}:key:${b.from}`;
    const hash = key ? createHash('sha256').update(key).digest('hex') : '';
    const bound = hash ? await store.claim(slot, hash) : await store.read(slot);
    if (bound && bound !== hash) return json(request, { error: 'forbidden' }, 403);
    const s = await store.append(code, seq => ({ s: seq, ev: b.ev, from: b.from, p: b.p ?? null, t: Date.now() }));
    return json(request, { s });
  } catch (e) { console.error('store', e?.message); return json(request, { error: 'store' }, 502); }
}
