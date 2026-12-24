// Löst die Rätselliste gegen data/players.json auf: data/raten.json (Wikidata-IDs, Geburtsjahr, gesuchter Name).
// Nutzung: node pipeline/raten-build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { FOTO, SPUREN } from './raten-liste.mjs';
const raw = JSON.parse(readFileSync('data/players.json', 'utf8'));
const byName = new Map(), stadium = new Map();
for (const p of raw.players) for (const n of [p[1], ...p[3]]) { const c = byName.get(n); const main = n === p[1]; if (!c || (main && !c.main) || (main === c.main && p[8] > c.p[8])) byName.set(n, { p, main }); }
for (const [id, s] of Object.entries(raw.stadiums)) for (const n of [s[0], ...s[3]]) { const c = stadium.get(n); if (!c || s[2] > c.sl) stadium.set(n, { id: Number(id), sl: s[2] }); }
const missing = [];
const PARTICLE = new Set(['van', 'von', 'de', 'di', 'da', 'der', 'den']);
const surname = n => { const w = n.split(' '); if (w.length === 1) return n; let i = w.length - 1; while (i > 1 && PARTICLE.has(w[i - 1].toLowerCase())) i--; return w.slice(i).join(' '); };
function person(name, solve) {
  const hit = byName.get(name);
  if (!hit) { missing.push(name); return null; }
  const p = hit.p;
  return { id: p[0], name, data: p[1], born: p[4], solve: solve || surname(name) };
}
const foto = FOTO.map(([level, name, club, solve]) => ({ ...person(name, solve), level, club })).filter(x => x.id);
const spuren = SPUREN.map(([level, name, flag, shirt, number, stad, year, de, en, solve]) => {
  const st = stadium.get(stad); if (!st) missing.push('Stadion: ' + stad);
  return { ...person(name, solve), level, flag, shirt, number, stadium: stad, stadiumId: st?.id || 0, year, de, en };
}).filter(x => x.id);
writeFileSync('data/raten.json', JSON.stringify({ foto, spuren }));
console.log(`${foto.length} Foto-Rätsel, ${spuren.length} Vier-Spuren-Rätsel`);
if (missing.length) console.log('Nicht gefunden:', missing);
