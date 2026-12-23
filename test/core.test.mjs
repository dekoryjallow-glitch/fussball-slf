// Logik-Tests: node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/search.js', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/slf.js', import.meta.url), 'utf8');
const M = await import('data:text/javascript;base64,' + Buffer.from(src.replace(/^import .*$/gm, '')).toString('base64'));

test('Personen: Nachname, Partikel, Künstlername', () => {
  assert.deepEqual([...M.personLetters({ name: 'Thomas Müller', fam: 'Müller', aliases: [] })].sort(), ['M']);
  assert.ok(M.personLetters({ name: 'Virgil van Dijk', fam: 'van Dijk', aliases: [] }).has('D'));
  assert.ok(M.personLetters({ name: 'Virgil van Dijk', fam: 'van Dijk', aliases: [] }).has('V'));
  assert.ok(M.personLetters({ name: 'Kaká', fam: '', aliases: [] }).has('K'));
  assert.ok(M.personLetters({ name: 'Mesut Özil', fam: 'Özil', aliases: [] }).has('O'));
});

test('Vereine und Stadien: Kürzel und Gattungswörter zählen nicht', () => {
  const club = n => [...M.wordLetters([n], new Set(['fc', 'sv', 'ac']))].sort().join('');
  assert.equal(club('FC Bayern München'), 'BM');
  assert.equal(club('AC Mailand'), 'M');
  const L = M.personLetters; // nur damit der Import genutzt wird
  assert.ok(L);
});

test('Länder: nur der Anfang des Namens', () => {
  assert.deepEqual([...M.countryLetters({ name: 'Vereinigte Staaten', aliases: ['USA'] })].sort(), ['U', 'V']);
  assert.deepEqual([...M.countryLetters({ name: 'Österreich', aliases: [] })], ['O']);
});

test('Punkte: allein 20, verschieden 10, gleich 5, Seltenheitsbonus', () => {
  const s = M.scoreColumn([{ status: 'ok', k: 1, fame: 1 }, { status: 'ok', k: 1, fame: 1 }, { status: 'ok', k: 2, fame: 0.2 }]);
  assert.deepEqual(s.map(x => x.base), [5, 5, 10]);
  assert.equal(s[2].bonus, 8);
  const alone = M.scoreColumn([{ status: 'ok', k: 1, fame: 0.5 }, { status: 'x' }]);
  assert.equal(alone[0].base, 20);
});

test('Prüfung mit Mini-Datensatz: Tippfehler, falscher Buchstabe, Joker, unbekannt', () => {
  const D = {
    persons: [
      { name: 'Lionel Messi', fam: 'Messi', aliases: ['Leo Messi'], born: 1987, pos: 'FW', nations: [414], clubs: [1, 2], fame: 200, roles: 1 },
      { name: 'Jürgen Klopp', fam: 'Klopp', aliases: [], born: 1967, pos: 'MF', nations: [183], clubs: [3], fame: 120, roles: 3 }
    ],
    clubList: [{ id: 1, name: 'FC Barcelona', aliases: ['Barça'], country: 29, fame: 200 }, { id: 2, name: 'Paris Saint-Germain', aliases: ['PSG'], country: 142, fame: 150 }, { id: 3, name: '1. FSV Mainz 05', aliases: [], country: 183, fame: 60 }],
    stadiums: [{ id: 9, name: 'Camp Nou', aliases: ['Spotify Camp Nou'], country: 29, fame: 90 }],
    countryList: [{ id: 414, name: 'Argentinien', aliases: [], fame: 500 }], clubs: {}, countries: {}
  };
  D.clubList.forEach(c => { D.clubs[c.id] = c; });
  const I = M.buildIndex(D);
  const R = { letter: 'M', columns: ['player', 'club', 'stadium', 'coach', 'country', 'joker'], joker: { kind: 'club', id: 2, label: 'spielte für PSG' } };
  assert.equal(M.judge(I, D, R, 0, 'Mesi').status, 'ok');
  assert.equal(M.judge(I, D, R, 1, 'Mainz 05').status, 'ok');
  assert.equal(M.judge(I, D, R, 1, 'Barcelona').status, 'wrongLetter');
  assert.equal(M.judge(I, D, R, 3, 'Klopp').status, 'wrongLetter');
  assert.equal(M.judge(I, D, R, 5, 'Messi').status, 'ok');
  assert.equal(M.judge(I, D, R, 0, 'Zzzzqqq').status, 'unknown');
  const R2 = { ...R, joker: { kind: 'club', id: 3, label: 'spielte für Mainz' } };
  assert.equal(M.judge(I, D, R2, 5, 'Messi').status, 'wrongCriterion');
});

test('Nachname zählt nur, wenn er geschrieben wurde', () => {
  assert.ok(!M.personLetters({ name: 'Pelé', fam: 'do Nascimento', aliases: [] }).has('D'));
  assert.ok(M.personLetters({ name: 'Pelé', fam: 'do Nascimento', aliases: [] }).has('P'));
  assert.ok(M.personLetters({ name: 'Alfredo Di Stéfano', fam: 'Di Stéfano', aliases: [] }).has('D'));
  assert.ok(M.personLetters({ name: 'Alfredo Di Stéfano', fam: 'Di Stéfano', aliases: [] }).has('S'));
});

test('Kategorien: feste Reihenfolge, Unbekanntes fällt weg, unter drei gilt alles', () => {
  assert.deepEqual(M.pickColumns(['joker', 'club', 'player', 'quatsch']), ['player', 'club', 'joker']);
  assert.deepEqual(M.pickColumns(['club', 'player']), M.ROUND_TYPES);
  assert.deepEqual(M.pickColumns(null), M.ROUND_TYPES);
});
