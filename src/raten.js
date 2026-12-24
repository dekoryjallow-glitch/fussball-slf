// „Wer war’s?“: Spieler raten (altes Foto oder vier Spuren). Läuft in Node (Tests) und im Browser.
// Hängt von search.js (looseName) und slf.js (findCandidates, mulberry32) ab.
import { looseName } from './search.js';
import { findCandidates, mulberry32 } from './slf.js';

// Tagesrätsel: feste Reihenfolge, die Stufen 1, 2, 3 wechseln sich ab. Gleicher Tag, gleiches Rätsel.
export function ratenOrder(list) {
  const rng = mulberry32(1954);
  const groups = [1, 2, 3].map(l => {
    const g = list.filter(x => x.level === l);
    for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; }
    return g;
  });
  const out = [];
  for (let i = 0; groups.some(g => i < g.length); i++) for (const g of groups) if (i < g.length) out.push(g[i]);
  return out;
}
export const ratenDay = day => Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
export function ratenDaily(list, day) { const o = ratenOrder(list); return o.length ? o[ratenDay(day) % o.length] : null; }

// Namensprüfung wie im Spiel: Nachname oder ganzer Name, kleine Tippfehler erlaubt
export function ratenCheck(I, puzzle, text) {
  const q = looseName(text);
  if (q.replace(/ /g, '').length < 3 && q !== looseName(puzzle.solve)) return false;
  if ([puzzle.solve, puzzle.name, puzzle.data].some(n => looseName(n) === q)) return true;
  return findCandidates(I, 'player', text, Infinity).some(([k, s]) => s >= 60 && I.player.ents[k].name === puzzle.data && I.player.ents[k].born === puzzle.born);
}

export const ratenInitial = p => p.solve.replace(/^al-/i, '').charAt(0).toUpperCase();
// Buchstaben je Wort, z. B. „van Basten“ -> [3, 6]
export const ratenLengths = p => p.solve.split(/[ -]+/).map(w => [...w].length);
// Joker: der Vorname. Wer nur einen Namen trägt (Pelé, Zico), hat keinen.
export function ratenFirstName(p) {
  const rest = p.name.endsWith(p.solve) ? p.name.slice(0, -p.solve.length).trim() : '';
  return rest || '';
}
// 100 Punkte, je Hinweis und Joker 20 weniger, je Fehlversuch 5 weniger
export const ratenPoints = st => st.gaveUp ? 0 : Math.max(10, 100 - 20 * (st.hints + (st.joker ? 1 : 0)) - 5 * st.wrong);
