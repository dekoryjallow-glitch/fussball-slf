import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const load = f => import('data:text/javascript;base64,' + Buffer.from(readFileSync(new URL('../' + f, import.meta.url), 'utf8')).toString('base64'));
const { initStats, track, statsSource } = await load('src/stats.js');

const sent = [];
globalThis.fetch = async (url, opt) => { sent.push({ url, body: JSON.parse(opt.body) }); };

test('ohne Projekt-Key wird nichts verschickt', () => {
  initStats(null, { search: '?von=tiktok' });
  track('runde_gestartet');
  assert.equal(sent.length, 0);
});

test('Ereignis trägt Herkunft, aber keine Codes aus der Adresse', () => {
  initStats({ key: 'phc_test' }, { search: '?von=TikTok&raum=AB12', referrer: 'https://www.tiktok.com/@x/video/1', platform: 'web', lang: 'de' });
  track('runde_gestartet', { modus: 'solo' });
  const { url, body } = sent.at(-1);
  assert.equal(url, 'https://eu.i.posthog.com/i/v0/e/');
  assert.equal(body.properties.von, 'tiktok');
  assert.equal(body.properties.$referring_domain, 'www.tiktok.com');
  assert.equal(body.properties.$process_person_profile, false);
  assert.ok(!JSON.stringify(body).includes('AB12'));
});

test('unsaubere Herkunft wird verworfen', () => {
  assert.equal(statsSource('?von=<script>'), '');
  assert.equal(statsSource('?utm_source=insta'), 'insta');
});
