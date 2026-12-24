// Strenge der Antwortprüfung mit den echten Daten: node --test test/*.test.mjs
// Braucht dist/data.json (node pipeline/build-data.mjs), sonst wird der Test übersprungen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const file = new URL('../dist/data.json', import.meta.url);
const src = readFileSync(new URL('../src/search.js', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/slf.js', import.meta.url), 'utf8');
const S = await import('data:text/javascript;base64,' + Buffer.from(src.replace(/^import .*$/gm, '')).toString('base64'));

const cols = ['player', 'club', 'stadium', 'coach', 'country'];
let I, D;
if (existsSync(file)) {
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  D = { persons: raw.persons.map(p => ({ name: p[0], fam: p[1], aliases: p[2], born: p[3], pos: p[4], nations: p[5], clubs: p[6], fame: p[7], roles: p[8] })), clubs: {}, clubList: [], stadiums: [], countries: {}, countryList: [] };
  for (const c of raw.clubs) { const o = { id: c[0], name: c[1], aliases: c[2], country: c[3], fame: c[4] }; D.clubs[c[0]] = o; D.clubList.push(o); }
  for (const s of raw.stadiums) D.stadiums.push({ id: s[0], name: s[1], aliases: s[2], country: s[3], fame: s[4] });
  for (const c of raw.countries) { const o = { id: c[0], name: c[1], aliases: c[2], fame: c[4] }; D.countries[c[0]] = o; if (c[3]) D.countryList.push(o); }
  I = S.buildIndex(D);
}
const st = (letter, type, text) => S.judge(I, D, { letter, columns: cols, joker: {} }, cols.indexOf(type), text).status;
const opts = { skip: !I && 'dist/data.json fehlt' };

test('gilt: echte Namen, Nachnamen, Spitznamen, kleine Tippfehler', opts, () => {
  for (const [L, t, x] of [['M', 'player', 'Müller'], ['M', 'player', 'Thomas Müller'], ['M', 'player', 'Muller'], ['L', 'player', 'Lewandowski'], ['L', 'player', 'Lewandowsky'],
    ['P', 'player', 'Pele'], ['M', 'stadium', 'Mestalla'], ['W', 'stadium', 'Wembley'], ['A', 'stadium', 'Allianz Arena'], ['S', 'stadium', 'San Siro'], ['M', 'stadium', 'Maracana'],
    ['M', 'club', 'Mainz 05'], ['B', 'club', 'Bayern'], ['S', 'club', 'Schalke'], ['H', 'club', 'HSV'], ['K', 'coach', 'Klopp'], ['M', 'coach', 'Mourinho'], ['L', 'coach', 'Löw'],
    ['M', 'country', 'Mexiko'], ['D', 'country', 'Deutschland']])
    assert.equal(st(L, t, x), 'ok', `${t}: ${x}`);
});

test('gilt nicht: Anfänge, Orte statt Stadien, Mehrdeutiges, Unsinn', opts, () => {
  for (const [L, t, x] of [['M', 'player', 'M'], ['M', 'player', 'Mü'], ['M', 'stadium', 'Mes'], ['M', 'stadium', 'München'], ['H', 'stadium', 'Hamburg'],
    ['B', 'stadium', 'Berlin'], ['D', 'stadium', 'Dortmund'], ['T', 'stadium', 'Tisch'], ['S', 'stadium', 'Stadion'], ['M', 'club', 'Ma'], ['M', 'club', 'Madrid'], ['H', 'club', 'Haus'],
    ['D', 'country', 'Deutsch'], ['M', 'country', 'Ma'], ['M', 'player', 'Mustermann']])
    assert.notEqual(st(L, t, x), 'ok', `${t}: ${x}`);
});

test('Zufallssilben treffen fast nie', opts, () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const word = n => Array.from({ length: n }, (_, i) => (i % 2 ? 'aeiou' : 'bcdfghklmnprstvz')[Math.floor(rnd() * (i % 2 ? 5 : 16))]).join('');
  for (const [type, max] of [['stadium', 0.03], ['club', 0.08], ['country', 0.02], ['player', 0.15]]) {
    let ok = 0; for (let i = 0; i < 300; i++) { const w = word(3 + Math.floor(rnd() * 4)); if (st(w[0].toUpperCase(), type, w) === 'ok') ok++; }
    assert.ok(ok / 300 <= max, `${type}: ${ok}/300 Zufallswörter gelten`);
  }
});

test('Spielerpool: nur seit 2006 aktiv, Trainer bleiben', opts, () => {
  const has = (name, role) => D.persons.some(p => p.name === name && p.roles & role);
  for (const n of ['Lionel Messi', 'Zinédine Zidane', 'Lamine Yamal']) assert.ok(has(n, 1), n);
  for (const n of ['Diego Maradona', 'Franz Beckenbauer', 'Jürgen Klopp']) assert.ok(!has(n, 1), n);
  assert.ok(has('Jürgen Klopp', 2), 'Klopp als Trainer');
});
