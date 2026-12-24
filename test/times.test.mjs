import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const S = await import('data:text/javascript;base64,' + Buffer.from(readFileSync(new URL('../src/times.js', import.meta.url))).toString('base64'));
const a = (...s) => s.map(status => ({ status }));

test('zählt nur ohne Lücke und ab drei Treffern', () => {
  assert.equal(S.timeValue(30000, a('ok', 'ok', 'var', 'unknown')).v, 10);
  assert.equal(S.timeValue(30000, a('ok', 'ok', 'unknown')), null);
  assert.equal(S.timeValue(30000, a('ok', 'ok', 'ok', 'empty')), null);
});

test('Bestzeit je Buchstabe, Rücknahme, Gesamttempo', () => {
  let d = S.putTime({}, 'K', 1, { v: 10, used: 30000, hits: 3 });
  d = S.putTime(d, 'K', 2, { v: 8, used: 24000, hits: 3 });
  d = S.putTime(d, 'M', 3, { v: 4, used: 12000, hits: 3 });
  assert.deepEqual(S.timeRanking(d).rows.map(r => [r.letter, r.v]), [['M', 4], ['K', 8]]);
  assert.equal(S.timeRanking(d).overall, 6);
  d = S.putTime(d, 'K', 2, null);
  assert.equal(S.timeRanking(d).rows[1].v, 10);
  assert.deepEqual(S.putTime(d, 'M', 3, null).M, undefined);
});

test('Dauer je Feld folgt der Reihenfolge des Ausfüllens', () => {
  assert.deepEqual(S.fieldTimes([9000, 4000, null, 15000]), [5000, 4000, null, 6000]);
});
