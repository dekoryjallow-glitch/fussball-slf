// Jeder Text, den das Spiel über T('…') holt, braucht eine englische Fassung.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { EN, T, setLang } = await import('data:text/javascript;base64,' + Buffer.from(read('src/i18n.js')).toString('base64'));

test('alle Texte haben eine englische Fassung', () => {
  const code = read('web/template.html') + read('src/penalty.js');
  const keys = [...code.matchAll(/\bT\('((?:[^'\\]|\\.)*)'/g)].map(m => m[1]);
  assert.ok(keys.length > 100);
  assert.deepEqual([...new Set(keys.filter(k => !Object.hasOwn(EN, k)))], []);
});

test('Platzhalter werden in beiden Sprachen ersetzt', () => {
  assert.equal(T('Runde {n}', { n: 2 }), 'Runde 2');
  setLang('en');
  assert.equal(T('Runde {n}', { n: 2 }), 'Round 2');
  setLang('de');
});
