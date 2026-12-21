// Holt Fußballspieler, Trainer, Vereine, Stadien und Fußballnationen aus Wikidata (CC0) und schreibt data/players.json.
// Läuft in GitHub Actions (Node 20, keine Abhängigkeiten). Lokal: node pipeline/fetch.mjs
//
// Umgebungsvariablen:
//   YEARS=1985-1990     nur diese Geburtsjahrgänge (zum Testen). Standard: 1900 bis heute
//   MIN_SITELINKS=2     Mindestzahl Wikipedia-Sprachversionen (filtert Datenmüll und Kleinstligen)
//   OUT=data            Zielordner
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ENDPOINT = 'https://query.wikidata.org/sparql';
const UA = 'FussballSLF/1.0 (https://github.com/dekoryjallow-glitch/fussball-slf; data pipeline)';
const MIN_SL = Number(process.env.MIN_SITELINKS || 2);
const OUT = process.env.OUT || 'data';
const thisYear = new Date().getUTCFullYear();
const [Y0, Y1] = (process.env.YEARS || `1900-${thisYear - 14}`).split('-').map(Number);
const BATCH = 250;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const qnum = uri => Number(uri.slice(uri.lastIndexOf('/Q') + 2));
const v = (b, k) => (b[k] ? b[k].value : null);
const yearOf = s => (s ? Number(String(s).replace(/^-/, '').slice(0, 4)) || null : null);
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
let queries = 0;

class Timeout extends Error {}

async function sparql(query) {
  for (let attempt = 1; attempt <= 8; attempt++) {
    queries++;
    let status = 0, text = '', retryAfter = 0;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json', 'User-Agent': UA },
        body: new URLSearchParams({ query }),
        signal: AbortSignal.timeout(120_000)
      });
      status = res.status;
      retryAfter = Number(res.headers.get('retry-after')) || 0;
      text = await res.text(); // kann bei Verbindungsabbruch werfen
    } catch (e) {
      log(`  Verbindungsfehler (${e.cause?.code || e.name}), Versuch ${attempt}`);
      await sleep(attempt * 5000);
      continue;
    }
    if (status === 200) {
      // Bei Zeitüberschreitung bricht Wikidata die Antwort mitten im JSON ab: das wie einen Timeout behandeln
      try { return JSON.parse(text).results.bindings; } catch { throw new Timeout(); }
    }
    if (status === 500 && /TimeoutException|timeout/i.test(text)) throw new Timeout();
    const wait = retryAfter || attempt * 15;
    log(`  HTTP ${status}, warte ${wait}s (Versuch ${attempt})`);
    await sleep(wait * 1000);
  }
  throw new Error('Abfrage endgültig fehlgeschlagen');
}

// 1) Spieler-IDs je Geburtszeitraum. Bei Timeout wird der Zeitraum halbiert.
async function playersBorn(from, to) {
  // Q937857 = Fußballspieler, Q628099 = Fußballtrainer
  const q = `SELECT ?p ?occ ?sl WHERE {
    VALUES ?occ { wd:Q937857 wd:Q628099 }
    ?p wdt:P106 ?occ ; wdt:P569 ?birth ; wikibase:sitelinks ?sl .
    FILTER(?sl >= ${MIN_SL})
    FILTER(?birth >= "${from}"^^xsd:dateTime && ?birth < "${to}"^^xsd:dateTime)
  }`;
  try {
    return await sparql(q);
  } catch (e) {
    if (!(e instanceof Timeout)) throw e;
    const a = Date.parse(from), b = Date.parse(to);
    if (b - a < 4 * 86400e3) throw new Error(`Timeout trotz kleinem Zeitraum ${from}`);
    const mid = new Date((a + b) / 2).toISOString().slice(0, 10) + 'T00:00:00Z';
    log(`  Timeout ${from.slice(0, 10)}..${to.slice(0, 10)}, teile auf`);
    return [...await playersBorn(from, mid), ...await playersBorn(mid, to)];
  }
}

const values = ids => ids.map(id => 'wd:Q' + id).join(' ');

async function inBatches(ids, label, fn) {
  for (let i = 0; i < ids.length; i += BATCH) {
    await fn(ids.slice(i, i + BATCH));
    if ((i / BATCH) % 40 === 0) log(`  ${label}: ${Math.min(i + BATCH, ids.length)}/${ids.length}`);
  }
}

async function main() {
  log(`Start: Jahrgänge ${Y0}-${Y1}, mindestens ${MIN_SL} Sprachversionen`);
  const P = new Map(); // id -> Spieler

  for (let y = Y0; y <= Y1; y++) {
    const rows = await playersBorn(`${y}-01-01T00:00:00Z`, `${y + 1}-01-01T00:00:00Z`);
    for (const r of rows) {
      const id = qnum(v(r, 'p'));
      if (!P.has(id)) P.set(id, { id, sl: Number(v(r, 'sl')), born: y, roles: 0, names: {}, fam: null, aliases: new Set(), pos: new Set(), sport: new Set(), cit: new Set(), stints: [] });
      P.get(id).roles |= qnum(v(r, 'occ')) === 628099 ? 2 : 1; // 1 = Spieler, 2 = Trainer
    }
    if (y % 10 === 0 || y === Y1) log(`Jahrgang ${y}: gesamt ${P.size} Personen`);
  }
  const ids = [...P.keys()];

  log('Namen, Nachnamen, Positionen, Nationen');
  await inBatches(ids, 'Details', async chunk => {
    const rows = await sparql(`SELECT ?p ?lang ?label ?fam ?pos ?sport ?cit WHERE {
      VALUES ?p { ${values(chunk)} }
      OPTIONAL { ?p rdfs:label ?label . BIND(LANG(?label) AS ?lang) FILTER(?lang IN ("de", "en", "mul")) }
      OPTIONAL { ?p wdt:P734 ?f . ?f rdfs:label ?fam . FILTER(LANG(?fam) IN ("mul", "en", "de")) }
      OPTIONAL { ?p wdt:P413 ?pi . ?pi rdfs:label ?pos . FILTER(LANG(?pos) = "en") }
      OPTIONAL { ?p wdt:P1532 ?sport }
      OPTIONAL { ?p wdt:P27 ?cit }
    }`);
    for (const r of rows) {
      const p = P.get(qnum(v(r, 'p')));
      if (v(r, 'label')) p.names[v(r, 'lang')] = v(r, 'label');
      if (v(r, 'fam') && !p.fam) p.fam = v(r, 'fam');
      if (v(r, 'pos')) p.pos.add(v(r, 'pos'));
      if (v(r, 'sport')) p.sport.add(qnum(v(r, 'sport')));
      if (v(r, 'cit')) p.cit.add(qnum(v(r, 'cit')));
    }
  });

  log('Aliasse');
  await inBatches(ids, 'Aliasse', async chunk => {
    const rows = await sparql(`SELECT ?p ?a WHERE {
      VALUES ?p { ${values(chunk)} }
      ?p skos:altLabel ?a . FILTER(LANG(?a) IN ("de", "en", "mul"))
    }`);
    for (const r of rows) { const p = P.get(qnum(v(r, 'p'))); if (p.aliases.size < 6) p.aliases.add(v(r, 'a')); }
  });

  log('Vereinsstationen');
  const teamIds = new Set();
  await inBatches(ids, 'Stationen', async chunk => {
    const rows = await sparql(`SELECT ?p ?st ?t ?start ?end WHERE {
      VALUES ?p { ${values(chunk)} }
      ?p p:P54 ?st . ?st ps:P54 ?t ; wikibase:rank ?rank .
      FILTER(?rank != wikibase:DeprecatedRank)
      OPTIONAL { ?st pq:P580 ?start }
      OPTIONAL { ?st pq:P582 ?end }
    }`);
    const seen = new Set();
    for (const r of rows) {
      const key = v(r, 'st');
      if (seen.has(key)) continue;
      seen.add(key);
      const t = qnum(v(r, 't'));
      teamIds.add(t);
      P.get(qnum(v(r, 'p'))).stints.push([t, yearOf(v(r, 'start')), yearOf(v(r, 'end'))]);
    }
  });

  log(`Teams: ${teamIds.size}`);
  const T = new Map();
  await inBatches([...teamIds], 'Teams', async chunk => {
    const rows = await sparql(`SELECT ?t ?lang ?label ?country ?type ?sl WHERE {
      VALUES ?t { ${values(chunk)} }
      OPTIONAL { ?t rdfs:label ?label . BIND(LANG(?label) AS ?lang) FILTER(?lang IN ("de", "en", "mul")) }
      OPTIONAL { ?t wdt:P17 ?country }
      OPTIONAL { ?t wdt:P31 ?type }
      OPTIONAL { ?t wikibase:sitelinks ?sl }
    }`);
    for (const r of rows) {
      const id = qnum(v(r, 't'));
      if (!T.has(id)) T.set(id, { names: {}, country: null, types: new Set(), sl: 0 });
      const t = T.get(id);
      if (v(r, 'label')) t.names[v(r, 'lang')] = v(r, 'label');
      if (v(r, 'country') && !t.country) t.country = qnum(v(r, 'country'));
      if (v(r, 'type')) t.types.add(qnum(v(r, 'type')));
      if (v(r, 'sl')) t.sl = Number(v(r, 'sl'));
    }
  });

  // Vereine: Aliasse (z. B. BVB) und Heimstadien, nur echte Vereine mit etwas Bekanntheit
  const clubIds = [...T.entries()].filter(([, t]) => t.sl >= 3).map(([id]) => id);
  log(`Vereine mit Bekanntheit: ${clubIds.length}`);
  await inBatches(clubIds, 'Vereins-Aliasse/Stadien', async chunk => {
    const rows = await sparql(`SELECT ?t ?a ?venue WHERE {
      VALUES ?t { ${values(chunk)} }
      { ?t skos:altLabel ?a . FILTER(LANG(?a) IN ("de", "en", "mul")) }
      UNION
      { ?t wdt:P115 ?venue }
    }`);
    for (const r of rows) {
      const t = T.get(qnum(v(r, 't')));
      t.aliases ||= new Set(); t.venues ||= new Set();
      if (v(r, 'a') && t.aliases.size < 10) t.aliases.add(v(r, 'a'));
      if (v(r, 'venue')) t.venues.add(qnum(v(r, 'venue')));
    }
  });

  const venueIds = new Set();
  for (const t of T.values()) (t.venues || []).forEach(x => venueIds.add(x));
  log(`Stadien: ${venueIds.size}`);
  const S = new Map();
  await inBatches([...venueIds], 'Stadien', async chunk => {
    const rows = await sparql(`SELECT ?s ?lang ?label ?a ?country ?cap ?sl ?type WHERE {
      VALUES ?s { ${values(chunk)} }
      { ?s rdfs:label ?label . BIND(LANG(?label) AS ?lang) FILTER(?lang IN ("de", "en", "mul")) }
      UNION { ?s skos:altLabel ?a . FILTER(LANG(?a) IN ("de", "en", "mul")) }
      UNION { ?s wdt:P31 ?type }
      UNION { ?s wdt:P17 ?country }
      UNION { ?s wdt:P1083 ?cap }
      UNION { ?s wikibase:sitelinks ?sl }
    }`);
    for (const r of rows) {
      const id = qnum(v(r, 's'));
      if (!S.has(id)) S.set(id, { names: {}, aliases: new Set(), country: 0, cap: 0, sl: 0, types: new Set() });
      const st = S.get(id);
      if (v(r, 'label')) st.names[v(r, 'lang')] = v(r, 'label');
      if (v(r, 'a') && st.aliases.size < 6) st.aliases.add(v(r, 'a'));
      if (v(r, 'country')) st.country = qnum(v(r, 'country'));
      if (v(r, 'cap')) st.cap = Math.max(st.cap, Math.round(Number(v(r, 'cap'))) || 0);
      if (v(r, 'sl')) st.sl = Number(v(r, 'sl'));
      if (v(r, 'type')) st.types.add(qnum(v(r, 'type')));
    }
  });

  const countryIds = new Set();
  for (const s2 of S.values()) if (s2.country) countryIds.add(s2.country);
  for (const p of P.values()) { p.sport.forEach(c => countryIds.add(c)); p.cit.forEach(c => countryIds.add(c)); }
  for (const t of T.values()) if (t.country) countryIds.add(t.country);
  log(`Länder: ${countryIds.size}`);
  const C = new Map();
  await inBatches([...countryIds], 'Länder', async chunk => {
    const rows = await sparql(`SELECT ?c ?lang ?label ?a WHERE {
      VALUES ?c { ${values(chunk)} }
      { ?c rdfs:label ?label . BIND(LANG(?label) AS ?lang) FILTER(?lang IN ("de", "en", "mul")) }
      UNION { ?c skos:altLabel ?a . FILTER(LANG(?a) = "de") }
    }`);
    for (const r of rows) {
      const id = qnum(v(r, 'c'));
      if (!C.has(id)) C.set(id, { names: {}, aliases: new Set() });
      if (v(r, 'label')) C.get(id).names[v(r, 'lang')] = v(r, 'label');
      if (v(r, 'a') && C.get(id).aliases.size < 6) C.get(id).aliases.add(v(r, 'a'));
    }
  });

  // Ausgabe, kompakt. Namen bevorzugt deutsch, dann mehrsprachig, dann englisch.
  const pick = n => n.de || n.mul || n.en || null;
  const POS = s => {
    const x = [...s].join(' ').toLowerCase();
    if (x.includes('goalkeeper')) return 'GK';
    if (/back|defender|sweeper|libero/.test(x)) return 'DF';
    if (x.includes('midfield')) return 'MF';
    if (/forward|striker|wing/.test(x)) return 'FW';
    return '';
  };
  const NATIONAL_TYPES = new Set([6979593]); // national association football team
  const teams = {};
  for (const [id, t] of T) {
    const name = pick(t.names);
    if (!name) continue;
    const national = [...t.types].some(x => NATIONAL_TYPES.has(x)) || /national(mannschaft| football team| association football team)/i.test(name);
    const youth = /\bU-?\s?\d{2}\b|under-\d{2}|youth|junior|olympic (football )?team|olympia-auswahl|reserves?\b|\bII\b|\b[BC]$|atl[eè]tic$|castilla|juvenil|primavera|academy|akademie|amateure|jugend/i.test(name);
    const aliases = [...new Set([t.names.en, t.names.mul, ...(t.aliases || [])].filter(a => a && a !== name))].slice(0, 10);
    teams[id] = [name, t.country || 0, t.sl, national ? 1 : 0, youth ? 1 : 0, aliases, [...(t.venues || [])], [...t.types].slice(0, 6)];
  }
  const stadiums = {};
  for (const [id, st] of S) {
    const name = pick(st.names);
    if (!name || /^Q\d+$/.test(name)) continue;
    const aliases = [...new Set([st.names.en, st.names.mul, ...st.aliases].filter(a => a && a !== name))].slice(0, 6);
    stadiums[id] = [name, st.country, st.sl, aliases, st.cap, [...st.types].slice(0, 6)];
  }
  // Länder: Name, Aliasse, hat eine A-Nationalmannschaft in den Daten
  const withNational = new Set(Object.values(teams).filter(t => t[3] && !t[4]).map(t => t[1]));
  const countries = {};
  for (const [id, c] of C) {
    const name = pick(c.names);
    if (!name) continue;
    const aliases = [...new Set([c.names.en, ...c.aliases].filter(a => a && a !== name))].slice(0, 6);
    countries[id] = [name, aliases, withNational.has(id) ? 1 : 0];
  }

  const players = [];
  let noName = 0;
  for (const p of P.values()) {
    const name = pick(p.names);
    if (!name || /^Q\d+$/.test(name)) { noName++; continue; }
    const aliases = [...new Set([p.names.en, p.names.mul, ...p.aliases].filter(a => a && a !== name))].slice(0, 6);
    const nations = [...(p.sport.size ? p.sport : p.cit)];
    const stints = p.stints.filter(s => teams[s[0]]).sort((a, b) => (a[1] || 0) - (b[1] || 0));
    players.push([p.id, name, p.fam || '', aliases, p.born, POS(p.pos), nations, stints, p.sl, p.roles]);
  }
  players.sort((a, b) => b[8] - a[8]);

  mkdirSync(OUT, { recursive: true });
  const meta = {
    source: 'Wikidata (CC0)',
    generatedAt: new Date().toISOString().slice(0, 10),
    years: `${Y0}-${Y1}`,
    minSitelinks: MIN_SL,
    players: players.length,
    teams: Object.keys(teams).length,
    stadiums: Object.keys(stadiums).length,
    countries: Object.keys(countries).length,
    queries,
    seconds: Math.round((Date.now() - t0) / 1000),
    format: 'players: [id, name, familyName, aliases[], born, pos, nations[countryId], stints[[teamId, from, to]], sitelinks, roles(1=Spieler,2=Trainer)]; teams: {id: [name, countryId, sitelinks, isNational, isYouth, aliases[], venueIds[], typeIds[]]}; stadiums: {id: [name, countryId, sitelinks, aliases[], capacity, typeIds[]]}; countries: {id: [name, aliases[], hasNationalTeam]}'
  };
  writeFileSync(join(OUT, 'players.json'), JSON.stringify({ meta, countries, teams, stadiums, players }));
  writeFileSync(join(OUT, 'meta.json'), JSON.stringify(meta, null, 2));
  log(`Fertig: ${players.length} Personen (${players.filter(p => p[9] & 2).length} Trainer, ${noName} ohne Namen verworfen), ${meta.teams} Teams, ${meta.stadiums} Stadien, ${meta.countries} Länder, ${queries} Abfragen`);
}

main().catch(e => { console.error(e); process.exit(1); });
