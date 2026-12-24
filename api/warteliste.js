// Warteliste zum Start: E-Mail-Adressen sammeln, per Double-Opt-in bestätigen, für Deko als CSV ausgeben.
// Adressen liegen nur in der Datenbank (und ab Einrichtung bei Brevo), nie im Repo.
//
// Umgebungsvariablen (alle optional, in Vercel setzen):
//   BREVO_API_KEY   verschickt die Bestätigungsmail; ohne Schlüssel werden Anmeldungen nur gesammelt
//   BREVO_LIST_ID   bestätigte Adressen kommen zusätzlich in diese Brevo-Liste (dauerhafte Kopie)
//   BREVO_SENDER    Absender, in Brevo verifiziert
//   WARTELISTE_KEY  Passwort (mindestens 12 Zeichen) für den CSV-Export
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { store } from './_store.js';
import { allow, clientIp, corsHeaders, originAllowed } from './_guard.js';

const SLOT = 'slf:warte';
const KEEP_MS = 365 * 86400000; // so steht es in der Datenschutzerklärung
const MAIL = /^[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9-]+)*\.[a-z]{2,24}$/;

const json = (request, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(request, 'POST, OPTIONS'), 'Content-Type': 'application/json' } });
const sha = v => createHash('sha256').update(v).digest();
const idOf = email => sha(email).toString('hex').slice(0, 32);
const same = (a, b) => timingSafeEqual(sha(String(a)), sha(String(b)));
const site = request => process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : new URL(request.url).origin;
const link = (request, action, id, tok) => `${site(request)}/warteliste?${action}=${id}.${tok}`;

async function brevo(path, method, body) {
  const res = await fetch('https://api.brevo.com/v3' + path, {
    method,
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok && !(method === 'DELETE' && res.status === 404)) throw new Error('brevo ' + res.status);
}

function confirmMail(request, id, entry) {
  const yes = link(request, 'ja', id, entry.k), no = link(request, 'weg', id, entry.k);
  const t = entry.l === 'en'
    ? { subject: 'NO LOOK: please confirm your spot', hi: 'You (or someone using your address) joined the NO LOOK waitlist. Please confirm:', btn: 'Confirm my spot', ignore: 'Not you? Ignore this email, or delete your address here:' }
    : { subject: 'NO LOOK: Bestätige deinen Platz', hi: 'Du (oder jemand mit deiner Adresse) hast dich auf die Warteliste von NO LOOK gesetzt. Bitte bestätige:', btn: 'Platz bestätigen', ignore: 'Warst du das nicht? Ignoriere die Mail oder lösche deine Adresse hier:' };
  const imprint = `${site(request)}/impressum.html`;
  return {
    sender: { name: 'NO LOOK', email: process.env.BREVO_SENDER || 'dekory@onvisimedia.com' },
    to: [{ email: entry.e }],
    subject: t.subject,
    textContent: `${t.hi}\n\n${yes}\n\n${t.ignore}\n${no}\n\n${imprint}`,
    htmlContent: `<p>${t.hi}</p><p><a href="${yes}" style="display:inline-block;padding:12px 20px;background:#063820;color:#f8ecd0;text-decoration:none;border-radius:8px;font-weight:bold">${t.btn}</a></p><p style="font-size:13px">${t.ignore} <a href="${no}">${no}</a></p><p style="font-size:13px"><a href="${imprint}">Impressum</a></p>`
  };
}

// Schickt die Bestätigungsmail, höchstens zweimal am Tag je Adresse. Die Anmeldung bleibt auch bei Fehlern gespeichert.
async function sendConfirm(request, id, entry) {
  if (!process.env.BREVO_API_KEY) return false;
  if (!await allow(`warte-mail:${id}`, 2, 86400)) return true;
  try {
    await brevo('/smtp/email', 'POST', confirmMail(request, id, entry));
    entry.m = new Date().toISOString();
    await store.hset(SLOT, id, JSON.stringify(entry));
    return true;
  } catch (e) { console.error('warteliste mail', e?.message); return false; }
}

async function entries() {
  const all = await store.hgetall(SLOT), out = [];
  for (const [id, raw] of Object.entries(all)) {
    const entry = JSON.parse(raw);
    if (Date.now() - Date.parse(entry.t) > KEEP_MS) await store.hdel(SLOT, id);
    else out.push([id, entry]);
  }
  return out;
}

export function OPTIONS(request) { return new Response(null, { status: 204, headers: corsHeaders(request, 'POST, OPTIONS') }); }

export async function POST(request) {
  if (!store) return json(request, { error: 'store' }, 503);
  if (!originAllowed(request)) return json(request, { error: 'forbidden' }, 403);
  const text = await request.text();
  if (text.length > 1000) return json(request, { error: 'too large' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json(request, { error: 'bad json' }, 400); }
  const ip = clientIp(request);
  try {
    if (b?.action === 'join') {
      if (!await allow(`warte:${ip}`, 30, 3600)) return json(request, { error: 'too many requests' }, 429);
      if (b.website) return json(request, { ok: true, confirm: false }); // Köderfeld, füllen nur Bots aus
      const email = String(b.email || '').trim().toLowerCase();
      if (email.length > 120 || !MAIL.test(email)) return json(request, { error: 'email' }, 400);
      const id = idOf(email);
      let entry = {
        e: email,
        p: ['ios', 'android'].includes(b.phone) ? b.phone : '',
        q: /^[a-z0-9_-]{1,20}$/.test(b.source || '') ? b.source : '',
        l: b.lang === 'en' ? 'en' : 'de',
        t: new Date().toISOString(),
        k: randomBytes(16).toString('hex'),
        c: '' // Zeitpunkt der Bestätigung
      };
      if (!await store.hsetnx(SLOT, id, JSON.stringify(entry))) entry = JSON.parse((await store.hgetall(SLOT))[id]);
      // Antwort verrät nicht, ob die Adresse schon eingetragen war
      const sent = entry.c ? Boolean(process.env.BREVO_API_KEY) : await sendConfirm(request, id, entry);
      return json(request, { ok: true, confirm: sent });
    }

    if (b?.action === 'confirm' || b?.action === 'remove') {
      if (!await allow(`warte-link:${ip}`, 30, 3600)) return json(request, { error: 'too many requests' }, 429);
      const [id, tok] = String(b.token || '').split('.');
      const raw = /^[a-f0-9]{32}$/.test(id) ? (await store.hgetall(SLOT))[id] : null;
      const entry = raw ? JSON.parse(raw) : null;
      if (!entry || !same(tok, entry.k)) return json(request, { error: 'not found' }, 404);
      if (b.action === 'remove') {
        if (process.env.BREVO_API_KEY) await brevo('/contacts/' + encodeURIComponent(entry.e), 'DELETE');
        await store.hdel(SLOT, id);
      } else {
        entry.c ||= new Date().toISOString();
        await store.hset(SLOT, id, JSON.stringify(entry));
        const list = Number(process.env.BREVO_LIST_ID);
        if (process.env.BREVO_API_KEY && list) {
          try { await brevo('/contacts', 'POST', { email: entry.e, listIds: [list], updateEnabled: true }); }
          catch (e) { console.error('warteliste liste', e?.message); }
        }
      }
      return json(request, { ok: true });
    }

    if (b?.action === 'export' || b?.action === 'remind') {
      if (!await allow(`warte-admin:${ip}`, 10, 3600)) return json(request, { error: 'too many requests' }, 429);
      const key = process.env.WARTELISTE_KEY || '';
      if (key.length < 12 || !same(b.key, key)) return json(request, { error: 'forbidden' }, 403);
      const all = await entries();
      if (b.action === 'remind') {
        // Bestätigungsmail an alle nachschicken, die noch keine bekommen haben (Anmeldungen vor Brevo)
        let sent = 0;
        for (const [id, entry] of all.filter(([, x]) => !x.c && !x.m).slice(0, 50)) if (await sendConfirm(request, id, entry) && entry.m) sent++;
        return json(request, { ok: true, sent });
      }
      const rows = all.sort((a, z) => a[1].t.localeCompare(z[1].t))
        .map(([id, x]) => [x.e, x.p, x.q, x.l, x.t, x.c, link(request, 'weg', id, x.k)].join(';'));
      return json(request, { ok: true, total: all.length, confirmed: all.filter(([, x]) => x.c).length, csv: ['email;handy;quelle;sprache;angemeldet;bestaetigt;abmeldelink', ...rows].join('\n') });
    }
    return json(request, { error: 'bad request' }, 400);
  } catch (e) { console.error('warteliste', e?.message); return json(request, { error: 'store' }, 502); }
}
