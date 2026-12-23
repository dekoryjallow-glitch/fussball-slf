// Gemeinsamer Schutz der API-Routen: erlaubte Herkunft (CORS) und Anfragelimits je IP.
import { store } from './_store.js';

const APP_ORIGINS = ['capacitor://localhost']; // iOS-App
const extra = () => (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

// Ohne Origin-Header (gleiche Seite per GET, Skripte) gelten nur die Limits.
export function originAllowed(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  if (APP_ORIGINS.includes(origin) || extra().includes(origin)) return true;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  try { return new URL(origin).host === host; } catch { return false; }
}

export function corsHeaders(request, methods) {
  const origin = request.headers.get('origin');
  return {
    ...(origin && originAllowed(request) ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'content-type',
    Vary: 'Origin',
    'Cache-Control': 'no-store'
  };
}

// Vercel setzt diese Header selbst, Werte vom Client werden überschrieben.
export const clientIp = request => request.headers.get('x-real-ip') || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';

const mem = new Map();
function memoryHit(key, windowSec) {
  const now = Date.now();
  if (mem.size > 5000) for (const [k, v] of mem) if (v.until < now) mem.delete(k);
  let e = mem.get(key);
  if (!e || e.until < now) mem.set(key, e = { n: 0, until: now + windowSec * 1000 });
  return ++e.n;
}

// true, wenn noch erlaubt. shared: Zähler in Redis (gilt über alle Function-Instanzen), sonst nur in dieser Instanz.
export async function allow(key, max, windowSec, shared = true) {
  const k = `slf:rl:${key}:${Math.floor(Date.now() / (windowSec * 1000))}`;
  const n = shared && store ? await store.hit(k, windowSec) : memoryHit(k, windowSec);
  return n <= max;
}
