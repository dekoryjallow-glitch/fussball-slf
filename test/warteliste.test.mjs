// Warteliste: node --test test/warteliste.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SLF_DEV = '1';
process.env.WARTELISTE_KEY = 'ein-langes-testpasswort';
for (const k of ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'REDIS_URL', 'KV_URL', 'BREVO_API_KEY', 'BREVO_LIST_ID']) delete process.env[k];
const api = await import('../api/warteliste.js');

const post = async (body, headers = {}) => {
  const res = await api.POST(new Request('http://x.test/api/warteliste', { method: 'POST', headers: { host: 'x.test', ...headers }, body: JSON.stringify(body) }));
  return { status: res.status, ...await res.json() };
};
const admin = () => post({ action: 'export', key: process.env.WARTELISTE_KEY });

test('Anmelden, doppelte und ungültige Adressen, Köderfeld, Export nur mit Passwort', async () => {
  assert.equal((await post({ action: 'join', email: 'Fan@Example.org', phone: 'ios', source: 'tiktok' })).confirm, false);
  await post({ action: 'join', email: 'fan@example.org' });
  await post({ action: 'join', email: 'bot@example.org', website: 'http://spam' });
  for (const email of ['', 'x', '=1+1@example.org', 'a;b@example.org']) assert.equal((await post({ action: 'join', email })).status, 400);
  assert.equal((await post({ action: 'export', key: 'falsch' })).status, 403);
  assert.equal((await post({ action: 'join', email: 'a@example.org' }, { origin: 'https://fremd.test' })).status, 403);
  const out = await admin();
  assert.equal(out.total, 1);
  assert.match(out.csv, /fan@example\.org;ios;tiktok;de;/);
});

test('Mail: Bestätigen und Abmelden nur mit dem richtigen Link', async () => {
  const sent = [];
  process.env.BREVO_API_KEY = 'test';
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => { sent.push({ url, body: init.body && JSON.parse(init.body) }); return new Response('{}', { status: 201 }); };
  try {
    assert.equal((await post({ action: 'join', email: 'neu@example.org' })).confirm, true);
    const token = sent[0].body.textContent.match(/\?ja=([a-f0-9.]+)/)[1];
    assert.equal((await post({ action: 'confirm', token: token.slice(0, -1) + '!' })).status, 404);
    assert.equal((await post({ action: 'confirm', token })).status, 200);
    assert.equal((await admin()).confirmed, 1);
    assert.equal((await post({ action: 'remove', token })).status, 200);
    assert.equal((await admin()).total, 1);
  } finally { globalThis.fetch = real; delete process.env.BREVO_API_KEY; }
});
