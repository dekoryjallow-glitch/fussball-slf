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
// Positivfilter: Ein Verein muss einen Typ haben, der unter allen Teams häufig vorkommt (Fußballverein, Sportverein …).
// So fallen falsch verlinkte Flüsse, Städte, Zahlen oder Tiere heraus.
const typeCount = new Map();
for (const t of Object.values(raw.teams)) if (!t[3] && !t[4]) for (const x of t[7] || []) typeCount.set(x, (typeCount.get(x) || 0) + 1);
const clubType = x => (typeCount.get(x) || 0) >= 25 && !GEO.has(x);
const isClub = (id, t) => !t[3] && !t[4] && t[2] >= 2 && !raw.countries[id] && !countryNames.has(t[0]) && (t[7] || []).some(clubType);
const clubIds = Object.entries(raw.teams).filter(([id, t]) => isClub(id, t)).map(([id]) => Number(id));
const clubSet = new Set(clubIds);
// Gängige Spitznamen, die in Wikidata (noch) nicht unter den ersten Aliassen stehen
const CLUB_NICKS = { 'FC Barcelona': ['Barça', 'Barca'], 'Borussia Dortmund': ['BVB', 'Dortmund'], 'Manchester United': ['Man United', 'ManU'], 'Manchester City': ['Man City'], 'Paris Saint-Germain': ['PSG', 'Paris'], 'Inter Mailand': ['Inter', 'Internazionale'], 'Hamburger SV': ['HSV'], 'Borussia Mönchengladbach': ['Gladbach'], 'Bayer 04 Leverkusen': ['Leverkusen'], 'Eintracht Frankfurt': ['Frankfurt', 'SGE'], 'Atlético Madrid': ['Atletico'], 'Tottenham Hotspur': ['Spurs', 'Tottenham'] };
const clubs = clubIds.map(id => { const t = raw.teams[id]; return [id, t[0], [...new Set([...(t[5] || []), ...(t[2] >= 50 ? CLUB_NICKS[t[0]] || [] : [])])], t[1], t[2]]; });

// Stadien: nur Heimstadien von Vereinen im Spiel
// Heimstadien von Vereinen und A-Nationalteams (Wembley, Stade de France …)
const venueIds = new Set([...clubIds, ...Object.keys(raw.teams).filter(id => raw.teams[id][3] && !raw.teams[id][4])].flatMap(id => raw.teams[id][6] || []));
const stTypeCount = new Map();
for (const s of Object.values(raw.stadiums || {})) for (const x of s[5] || []) stTypeCount.set(x, (stTypeCount.get(x) || 0) + 1);
const stadiumType = x => (stTypeCount.get(x) || 0) >= 15 && !GEO.has(x);
const stadiums = Object.entries(raw.stadiums || {})
  .filter(([id, s]) => venueIds.has(Number(id)) && !raw.countries[id] && !countryNames.has(s[0]) && (s[5] || []).some(stadiumType) && !(s[5] || []).some(x => GEO.has(x)))
  .map(([id, s]) => [Number(id), s[0], s[3] || [], s[1], s[2]]);

// Länder: Flag "Fußballnation", wenn ein A-Nationalteam erfasst ist oder genug Spieler für das Land antreten
// (England, Schottland, Wales haben in Wikidata oft das Vereinigte Königreich als Staat).
const natCount = new Map();
for (const p of raw.players) for (const c of p[6]) natCount.set(c, (natCount.get(c) || 0) + 1);
const FORMAL = /^(Königreich|Kaiserreich|Fürstentum|Großherzogtum|Kingdom of) /;
// Gängige Kurz- und Umgangsnamen, die in Wikidata fehlen
const EXTRA_ALIASES = { 'Niederlande': ['Holland'], 'Vereinigte Staaten': ['USA', 'Amerika'], 'Vereinigtes Königreich': ['Großbritannien', 'UK'], 'Südkorea': ['Korea'], 'Tschechien': ['Tschechische Republik'], 'Elfenbeinküste': ['Côte d’Ivoire'], 'Bosnien und Herzegowina': ['Bosnien'], 'Nordmazedonien': ['Mazedonien'], 'Belarus': ['Weißrussland'], 'Weißrussland': ['Belarus'], 'Vereinigte Arabische Emirate': ['VAE', 'Emirate'], 'Demokratische Republik Kongo': ['Kongo'], 'Republik Irland': ['Irland'] };
for (const c of Object.values(raw.countries)) if (EXTRA_ALIASES[c[0]]) c[1] = [...new Set([...(c[1] || []), ...EXTRA_ALIASES[c[0]]])];
const countries = Object.entries(raw.countries).map(([id, c]) => [Number(id), c[0], c[1] || [], !FORMAL.test(c[0]) && (c[2] || (natCount.get(Number(id)) || 0) >= 15) ? 1 : 0, natCount.get(Number(id)) || 0]);

// Spielerpool: nur Fußballer, die seit SINCE aktiv waren. Belegt durch Stationsdaten; ohne Daten zählt der Jahrgang.
// Trainer bleiben alle drin (für sie gibt es keine Jahresangaben), verlieren aber ggf. die Spielerrolle.
const SINCE = Number(process.env.SINCE || 2006);
const activeSince = p => {
  const st = p[7], born = p[4];
  if (st.some(s => (s[1] || 0) >= SINCE || (s[2] || 0) >= SINCE)) return true;
  if (born >= SINCE - 31 && st.some(s => s[1] && !s[2])) return true; // Station ohne Ende
  return born >= SINCE - 26 && !st.some(s => s[1] || s[2]);
};
const pool = raw.players.map(p => [p, activeSince(p) ? p[9] : p[9] & ~1]).filter(([, roles]) => roles);

// Personen: nur Vereinsstationen bei echten Vereinen
const persons = pool.map(([p, roles]) => [p[1], p[2], p[3], p[4], p[5], p[6], [...new Set(p[7].map(s => s[0]).filter(t => clubSet.has(t)))], p[8], roles]);

// Aufteilung: bekannte Personen (ab CORE Sprachversionen) laden sofort, der Rest im Hintergrund
const CORE = Number(process.env.CORE_SITELINKS || 8);
const core = persons.filter(p => p[7] >= CORE);
const more = persons.filter(p => p[7] < CORE).map(p => [p[0], p[1], p[2].slice(0, 2), p[3], p[4], p[5], p[6], p[7], p[8]]);

const out = {
  meta: { ...raw.meta, since: SINCE, coreSitelinks: CORE, morePersons: more.length, format: 'persons: [name, fam, aliases, born, pos, nations, clubIds, sitelinks, roles]; clubs: [id, name, aliases, countryId, sitelinks]; stadiums: [id, name, aliases, countryId, sitelinks]; countries: [id, name, aliases, hasNationalTeam, playerCount]' },
  persons: core, clubs, stadiums, countries
};
mkdirSync(dirname(OUT), { recursive: true });
const json = JSON.stringify(out);
writeFileSync(OUT, json);
const moreJson = JSON.stringify({ persons: more });
writeFileSync(OUT.replace(/\.json$/, '-more.json'), moreJson);
console.log(`${OUT}: ${core.length} Personen, ${clubs.length} Vereine, ${stadiums.length} Stadien, ${countries.length} Länder, ${(json.length / 1048576).toFixed(1)} MB`);
console.log(`${OUT.replace(/\.json$/, '-more.json')}: ${more.length} weitere Personen, ${(moreJson.length / 1048576).toFixed(1)} MB`);
