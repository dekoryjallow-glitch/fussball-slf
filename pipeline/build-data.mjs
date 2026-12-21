// Macht aus data/players.json (Pipeline) die schlanke Spieldatei dist/data.json.
// Nutzung: node pipeline/build-data.mjs [eingabe] [ausgabe]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const IN = process.argv[2] || 'data/players.json';
const OUT = process.argv[3] || 'dist/data.json';
const raw = JSON.parse(readFileSync(IN, 'utf8'));

// Vereine: ohne Nationalteams, Jugend-/Reserveteams und falsch erfasste Orte/Länder (z. B. "Barcelona" die Stadt)
const GEO = new Set([6256, 3624078, 515, 1549591, 5119, 484170, 262166, 1637706, 2074737, 747074, 1093829, 7930989, 15284, 486972, 200250, 22865, 3957, 532, 1221156, 35657, 107390, 1187811]);
const countryNames = new Set(Object.values(raw.countries).map(c => c[0]));
const isClub = (id, t) => !t[3] && !t[4] && t[2] >= 2 && !raw.countries[id] && !countryNames.has(t[0]) && !(t[7] || []).some(x => GEO.has(x));
const clubIds = Object.entries(raw.teams).filter(([id, t]) => isClub(id, t)).map(([id]) => Number(id));
const clubSet = new Set(clubIds);
const clubs = clubIds.map(id => { const t = raw.teams[id]; return [id, t[0], t[5] || [], t[1], t[2]]; });

// Stadien: nur Heimstadien von Vereinen im Spiel
const venueIds = new Set(clubIds.flatMap(id => raw.teams[id][6] || []));
const stadiums = Object.entries(raw.stadiums || {})
  .filter(([id, s]) => venueIds.has(Number(id)) && !raw.countries[id] && !countryNames.has(s[0]) && !(s[5] || []).some(x => GEO.has(x)))
  .map(([id, s]) => [Number(id), s[0], s[3] || [], s[1], s[2]]);

// Länder: Flag "Fußballnation", wenn ein A-Nationalteam erfasst ist oder genug Spieler für das Land antreten
// (England, Schottland, Wales haben in Wikidata oft das Vereinigte Königreich als Staat).
const natCount = new Map();
for (const p of raw.players) for (const c of p[6]) natCount.set(c, (natCount.get(c) || 0) + 1);
const FORMAL = /^(Königreich|Kaiserreich|Fürstentum|Großherzogtum|Kingdom of) /;
const countries = Object.entries(raw.countries).map(([id, c]) => [Number(id), c[0], c[1] || [], !FORMAL.test(c[0]) && (c[2] || (natCount.get(Number(id)) || 0) >= 15) ? 1 : 0, natCount.get(Number(id)) || 0]);

// Personen: nur Vereinsstationen bei echten Vereinen
const persons = raw.players.map(p => [p[1], p[2], p[3], p[4], p[5], p[6], [...new Set(p[7].map(s => s[0]).filter(t => clubSet.has(t)))], p[8], p[9]]);

const out = {
  meta: { ...raw.meta, format: 'persons: [name, fam, aliases, born, pos, nations, clubIds, sitelinks, roles]; clubs: [id, name, aliases, countryId, sitelinks]; stadiums: [id, name, aliases, countryId, sitelinks]; countries: [id, name, aliases, hasNationalTeam, playerCount]' },
  persons, clubs, stadiums, countries
};
mkdirSync(dirname(OUT), { recursive: true });
const json = JSON.stringify(out);
writeFileSync(OUT, json);
console.log(`${OUT}: ${persons.length} Personen, ${clubs.length} Vereine, ${stadiums.length} Stadien, ${countries.length} Länder, ${(json.length / 1048576).toFixed(1)} MB`);
