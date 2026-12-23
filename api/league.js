// Liga mit Freunden: eine Gruppe mit Code, Wochentabelle aus den Daily-Punkten.
// Gespeichert werden nur Liga-Name, Spielername, Punkte je Tag und der Hash eines Geräteschlüssels.
import { createHash, randomInt } from 'node:crypto';
import { store } from './_store.js';
import { allow, clientIp, corsHeaders, originAllowed } from './_guard.js';

const TTL = 120 * 86400;   // eine Liga verschwindet nach 120 Tagen ohne Besuch
const MAX_MEMBERS = 30;
const MAX_POINTS = 150;    // mehr gibt ein Daily nicht her
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const json = (request, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(request, 'POST, OPTIONS'), 'Content-Type': 'application/json' } });
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max) : '');
const newCode = () => Array.from({ length: 6 }, () => CHARS[randomInt(CHARS.length)]).join('');
const dayMs = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? Date.parse(d + 'T12:00:00Z') : NaN;
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const monday = d => iso(dayMs(d) - ((new Date(dayMs(d)).getUTCDay() + 6) % 7) * 86400000);

export function OPTIONS(request) { return new Response(null, { status: 204, headers: corsHeaders(request, 'POST, OPTIONS') }); }

function table(code, all, from, day) {
  const start = monday(day);
  const members = Object.entries(all).filter(([f]) => f.startsWith('m:')).map(([f, v]) => {
    const m = JSON.parse(v), week = Object.entries(m.d).filter(([d]) => d >= start && d <= day);
    return { name: m.n, me: f === 'm:' + from, points: week.reduce((t, [, p]) => t + p, 0), days: week.length, today: m.d[day] ?? null };
  }).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, 'de'));
  return { code, name: all.name, week: start, members };
}

export async function POST(request) {
  if (!store) return json(request, { error: 'store' }, 503);
  if (!originAllowed(request)) return json(request, { error: 'forbidden' }, 403);
  const text = await request.text();
  if (text.length > 2000) return json(request, { error: 'too large' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json(request, { error: 'bad json' }, 400); }
  const action = b?.action, from = clean(b?.from, 24), day = b?.day;
  const key = typeof b?.key === 'string' && b.key.length >= 16 && b.key.length <= 64 ? b.key : '';
  // Der Kalendertag des Geräts darf höchstens einen Tag neben dem des Servers liegen (Zeitzonen)
  if (!['create', 'join', 'table', 'score', 'leave'].includes(action) || !/^[a-z0-9]{1,24}$/i.test(from) || !key
    || !(Math.abs(dayMs(day) - dayMs(iso(Date.now()))) <= 86400000)) return json(request, { error: 'bad request' }, 400);
  const hash = createHash('sha256').update(key).digest('hex');
  const points = Number.isInteger(b.points) && b.points >= 0 && b.points <= MAX_POINTS ? b.points : null;
  const ip = clientIp(request);
  try {
    if (!await allow(`liga:${ip}`, 60, 60)) return json(request, { error: 'too many requests' }, 429);
    let code = clean(b.code, 6).toUpperCase();
    const player = clean(b.player, 14);

    if (action === 'create') {
      const title = clean(b.name, 24);
      if (!title || !player) return json(request, { error: 'bad request' }, 400);
      if (!await allow(`liga-neu:${ip}`, 10, 3600)) return json(request, { error: 'too many requests' }, 429);
      for (let t = 0; ; t++) {
        code = newCode();
        if (await store.hsetnx(`slf:liga:${code}`, 'name', title)) break;
        if (t > 4) return json(request, { error: 'store' }, 502);
      }
    }
    if (!/^[A-Z0-9]{6}$/.test(code)) return json(request, { error: 'not found' }, 404);
    const slot = `slf:liga:${code}`, field = 'm:' + from;
    const all = await store.hgetall(slot);
    if (!all.name) return json(request, { error: 'not found' }, 404);
    let me = all[field] ? JSON.parse(all[field]) : null;
    if (me && me.h !== hash) return json(request, { error: 'forbidden' }, 403);

    if (action === 'leave') {
      if (me) await store.hdel(slot, field);
      return json(request, { ok: true });
    }
    if (!me) {
      if (action !== 'create' && action !== 'join') return json(request, { error: 'not a member' }, 403);
      if (!player) return json(request, { error: 'bad request' }, 400);
      if (Object.keys(all).filter(f => f.startsWith('m:')).length >= MAX_MEMBERS) return json(request, { error: 'full' }, 409);
      me = { n: player, h: hash, d: {} };
    }
    if (player) me.n = player;
    if (points !== null && action !== 'table') me.d[day] = Math.max(points, me.d[day] ?? 0);
    // Nur die letzten zwei Wochen aufheben
    const old = iso(dayMs(day) - 14 * 86400000);
    for (const d of Object.keys(me.d)) if (d < old) delete me.d[d];
    all[field] = JSON.stringify(me);
    await store.hset(slot, field, all[field]);
    await store.expire(slot, TTL);
    return json(request, table(code, all, from, day));
  } catch (e) { console.error('store', e?.message); return json(request, { error: 'store' }, 502); }
}
