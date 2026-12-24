// „Wer war’s?“: jedes Rätsel ist lösbar, die Tagesreihenfolge ist stabil. Braucht dist/data.json (build-data.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const src = ['src/search.js', 'src/slf.js', 'src/raten.js'].map(read).join('\n').replace(/^import .*$/gm, '');
const M = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));

const raw = JSON.parse(read('dist/data.json'));
const persons = raw.persons.map(([name, fam, aliases, born, pos, nations, clubs, fame, roles]) => ({ name, fam, aliases, born, pos, nations, clubs, fame, roles }));
const D = { persons, clubList: raw.clubs.map(([id, name, aliases, country, fame]) => ({ id, name, aliases, country, fame })), stadiums: raw.stadiums.map(([id, name, aliases, country, fame]) => ({ id, name, aliases, country, fame })), countryList: raw.countries.map(([id, name, aliases]) => ({ id, name, aliases, fame: 0 })), clubs: {}, countries: {} };
const I = M.buildIndex(D);
const list = JSON.parse(read('data/raten.json'));

test('jedes Rätsel nimmt den gesuchten und den ganzen Namen an', () => {
  const bad = [...list.foto, ...list.spuren].filter(p => !M.ratenCheck(I, p, p.solve) || !M.ratenCheck(I, p, p.name)).map(p => p.name);
  assert.deepEqual([...new Set(bad)], []);
});

test('falsche Namen und zu kurze Eingaben zählen nicht', () => {
  const gerd = list.foto.find(p => p.name === 'Gerd Müller');
  assert.ok(!M.ratenCheck(I, gerd, 'Beckenbauer'));
  assert.ok(!M.ratenCheck(I, gerd, 'Mü'));
  assert.ok(!M.ratenCheck(I, gerd, 'Thomas Müller'));
  const kahn = list.foto.find(p => p.name === 'Oliver Kahn');
  assert.ok(M.ratenCheck(I, kahn, 'kahn'));
});

test('Tagesrätsel: gleicher Tag gleiches Rätsel, Stufen wechseln, keine Wiederholung pro Durchlauf', () => {
  const o = M.ratenOrder(list.foto);
  assert.equal(o.length, list.foto.length);
  assert.equal(new Set(o.map(p => p.id)).size, o.length);
  assert.deepEqual(o.slice(0, 6).map(p => p.level), [1, 2, 3, 1, 2, 3]);
  assert.equal(M.ratenDaily(list.foto, '2026-12-24').id, M.ratenDaily(list.foto, '2026-12-24').id);
  assert.notEqual(M.ratenDaily(list.foto, '2026-12-24').id, M.ratenDaily(list.foto, '2026-12-25').id);
});

test('Hinweise', () => {
  assert.equal(M.ratenInitial({ solve: 'van Basten' }), 'V');
  assert.deepEqual(M.ratenLengths({ solve: 'van Basten' }), [3, 6]);
  assert.equal(M.ratenFirstName({ name: 'Gerd Müller', solve: 'Müller' }), 'Gerd');
  assert.equal(M.ratenFirstName({ name: 'Pelé', solve: 'Pelé' }), '');
});
