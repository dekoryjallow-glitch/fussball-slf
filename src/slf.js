// Spiellogik "Stadt Land Fußball". Läuft in Node (Tests, Build) und im Browser.
// Erwartet die kompakten Daten aus build-data.mjs (siehe dort).
// Hängt von search.js ab (normName, looseName).

// ---------- Buchstaben ----------
const UMLAUT = { 'ä': 'a', 'ö': 'o', 'ü': 'u' };
export function letterOf(word) {
  const n = normName(String(word || '').replace(/^[^\p{L}\d]+/u, '').toLowerCase().replace(/^[äöü]/, c => UMLAUT[c]));
  const c = n.charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '';
}

// Wörter, die beim Buchstaben nicht zählen
const CLUB_STOP = new Set(['fc', 'sc', 'sv', 'vfb', 'vfl', 'tsv', 'tsg', 'fsv', 'ssv', 'spvgg', 'ac', 'as', 'ss', 'ssc', 'us', 'cf', 'cd', 'rc', 'rcd', 'ca', 'cr', 'se', 'ec', 'ud', 'sd', 'afc', 'sk', 'fk', 'nk', 'bk', 'if', 'ik', 'aik', 'kv', 'kaa', 'krc', 'rsc', 'psv', 'osc', 'ogc', 'sco', 'acf', 'f c', 'club', 'de', 'del', 'la', 'le', 'les', 'el', 'al', 'the', 'of', 'und', 'and', 'e', 'v', 'ev', 'futbol', 'football', 'fussball', 'calcio', 'sport', 'sports']);
const STADIUM_STOP = new Set([...CLUB_STOP, 'stadion', 'stadium', 'estadio', 'stade', 'stadio', 'arena', 'park', 'ground', 'field', 'sportpark', 'kampfbahn', 'sportplatz', 'platz', 'municipal', 'olympiastadion', 'olympic', 'olimpico', 'nacional', 'national']);
const PARTICLES = new Set(['van', 'von', 'de', 'da', 'do', 'dos', 'das', 'di', 'del', 'della', 'der', 'den', 'le', 'la', 'el', 'al', 'ter', 'ten', 'du', 'e', 'y', 'jr', 'junior', 'ii', 'iii', 'filho', 'neto']);

function words(s) { return normName(s).split(' ').filter(Boolean); }

// Buchstaben, mit denen eine Person "anfängt": Nachname (auch mit Partikel), letztes Namenswort, Künstlername.
// Der Nachname zählt nur, wenn er im geschriebenen Namen vorkommt (Pelé zählt nicht für D wie "do Nascimento").
export function personLetters(p) {
  const L = new Set();
  const add = w => { const c = letterOf(w); if (c) L.add(c); };
  const written = normName([p.name, ...(p.aliases || [])].join(' | '));
  if (p.fam && written.includes(normName(p.fam))) { add(p.fam); const sig = words(p.fam).find(w => !PARTICLES.has(w)); if (sig) add(sig); }
  for (const n of [p.name, ...(p.aliases || [])]) {
    const ws = words(n).filter(w => !/^\d+$/.test(w));
    if (!ws.length) continue;
    if (ws.length === 1) { add(ws[0]); continue; }
    const sig = ws.filter(w => !PARTICLES.has(w));
    if (sig.length) add(sig[sig.length - 1]);
  }
  return L;
}

// Vereine und Stadien: jedes bedeutungstragende Wort zählt (FC Bayern München: B und M).
export function wordLetters(names, stop) {
  const L = new Set();
  for (const n of names) for (const w of words(n)) if (!stop.has(w) && !/^\d+$/.test(w) && w.length > 1) { const c = letterOf(w); if (c) L.add(c); }
  return L;
}

// Länder: nur der Anfang des Namens oder eines Alias (Vereinigte Staaten: V, USA: U).
export function countryLetters(c) {
  const L = new Set();
  for (const n of [c.name, ...(c.aliases || [])]) { const x = letterOf(n); if (x) L.add(x); }
  return L;
}

// ---------- Spalten ----------
export const COLUMNS = {
  player: { label: 'Spieler', hint: 'Nachname' },
  club: { label: 'Verein', hint: 'ein Namenswort' },
  stadium: { label: 'Stadion', hint: 'ein Namenswort' },
  coach: { label: 'Trainer', hint: 'Nachname' },
  country: { label: 'Land', hint: 'mit Nationalteam' },
  joker: { label: 'Joker', hint: 'Spieler' }
};

// ---------- Index ----------
// D: { persons[], clubList[], stadiums[], countryList[], clubs{id: club}, countries{id: land} }
// Einträge haben name, aliases, fame; Personen zusätzlich fam, born, pos, nations, clubs, roles
export function buildIndex(D) {
  const pct = list => {
    const order = list.map((e, i) => [e.fame || 0, i]).sort((a, b) => a[0] - b[0]);
    const out = new Float32Array(list.length);
    order.forEach(([, i], r) => { out[i] = list.length > 1 ? r / (list.length - 1) : 1; });
    return out;
  };
  const sets = {
    player: D.persons.map((p, i) => ({ e: p, i })).filter(x => x.e.roles & 1),
    coach: D.persons.map((p, i) => ({ e: p, i })).filter(x => x.e.roles & 2),
    club: D.clubList.map((e, i) => ({ e, i })),
    stadium: D.stadiums.map((e, i) => ({ e, i })),
    country: D.countryList.map((e, i) => ({ e, i }))
  };
  const idx = {};
  for (const [type, list] of Object.entries(sets)) {
    const ents = list.map(x => x.e);
    const famePct = pct(ents);
    // Für die Lösbarkeit einer Runde zählt nur der Hauptname (Aliasse werden beim Prüfen trotzdem akzeptiert)
    const letters = ents.map(e => type === 'player' || type === 'coach' ? personLetters({ name: e.name, fam: e.fam, aliases: [] })
      : type === 'country' ? countryLetters({ name: e.name, aliases: [] })
      : wordLetters([e.name], type === 'stadium' ? STADIUM_STOP : CLUB_STOP));
    const byLetter = new Map();
    letters.forEach((set, k) => set.forEach(c => { if (!byLetter.has(c)) byLetter.set(c, []); byLetter.get(c).push(k); }));
    // Suchindex: Schlüssel je Eintrag, Buckets nach erstem Zeichen jedes Tokens
    // Schlüssel je Eintrag, dazu der Originalname, aus dem der Schlüssel entstand (für die Buchstabenprüfung)
    const keys = [], orig = [];
    for (const e of ents) {
      const m = new Map();
      for (const n of [e.name, ...(e.aliases || [])]) {
        const k = looseName(n); if (k && !m.has(k)) m.set(k, n);
        const c = k.replace(/ /g, ''); // U. S. A. -> usa
        if (c.length <= 5 && c !== k && !m.has(c)) m.set(c, n);
      }
      keys.push([...m.keys()]); orig.push([...m.values()]);
    }
    const lettersOfName = (e, n) => type === 'player' || type === 'coach' ? personLetters({ fam: n === e.name ? e.fam : '', name: n, aliases: [] })
      : type === 'country' ? countryLetters({ name: n, aliases: [] })
      : wordLetters([n], type === 'stadium' ? STADIUM_STOP : CLUB_STOP);
    const buckets = new Map();
    keys.forEach((ks, k) => {
      const firsts = new Set(ks.flatMap(x => x.split(' ').map(t => t[0])));
      firsts.forEach(f => { if (!buckets.has(f)) buckets.set(f, []); buckets.get(f).push(k); });
    });
    idx[type] = { ents, famePct, letters, byLetter, keys, orig, buckets, lettersOfName };
  }
  return idx;
}

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let m = i;
    for (let j = 1; j <= b.length; j++) {
      const x = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(x); if (x < m) m = x;
    }
    if (m > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function score(q, ks) {
  let best = 0, bestKey = 0;
  const qt = q.split(' ');
  for (let ki = 0; ki < ks.length; ki++) {
    const k = ks[ki];
    const before = best;
    if (k === q) return [ki === 0 ? 101 : 100, ki];
    const kt = k.split(' ');
    if (k.startsWith(q) || k.endsWith(' ' + q)) best = Math.max(best, 88);
    else if (qt.length > 1 && qt.every(t => kt.some(x => x.startsWith(t)))) best = Math.max(best, 85);
    else if (kt.includes(q)) best = Math.max(best, 82);
    else if (kt.some(x => x.startsWith(q)) && q.length >= 3) best = Math.max(best, 70);
    else if (q.length >= 4) {
      const max = Math.max(1, Math.floor(q.length / 4));
      for (const cand of [k, ...kt]) {
        const d = lev(q, cand.length > q.length + max ? cand.slice(0, q.length) : cand, max);
        if (d <= max) best = Math.max(best, 60 - d * 10);
      }
    }
    if (best > before) bestKey = ki;
  }
  return [best, bestKey];
}

// Findet Kandidaten für eine Eingabe in einer Spalte.
export function findCandidates(I, type, text, limit = 6) {
  const T = I[type === 'joker' ? 'player' : type];
  const q = looseName(text);
  if (!q) return [];
  const firsts = new Set(q.split(' ').map(t => t[0]));
  const pool = new Set();
  firsts.forEach(f => (T.buckets.get(f) || []).forEach(k => pool.add(k)));
  const hits = [];
  for (const k of pool) { const [s, ki] = score(q, T.keys[k]); if (s > 0) hits.push([k, s, ki]); }
  hits.sort((a, b) => b[1] - a[1] || T.famePct[b[0]] - T.famePct[a[0]]);
  return hits.slice(0, limit);
}

// ---------- Joker-Kriterien ----------
// Kriterium: { kind: 'club'|'nation'|'playedIn'|'pos'|'decade', id, label }
export function jokerMatches(p, crit, D) {
  switch (crit.kind) {
    case 'club': return p.clubs.includes(crit.id);
    case 'nation': return p.nations.includes(crit.id);
    case 'playedIn': return p.clubs.some(c => D.clubs[c] && D.clubs[c].country === crit.id);
    case 'pos': return p.pos === crit.id;
    case 'decade': return p.born >= crit.id && p.born < crit.id + 10;
    default: return false;
  }
}

// Prüft eine Antwort. Wählt bei Namensgleichheit zugunsten des Spielers den passenden Eintrag.
// Iext: optionaler Index der weniger bekannten Personen (wird im Hintergrund geladen).
export function judge(I, D, round, col, text, Iext) {
  const r = judgeIn(I, D, round, col, text);
  const type = round.columns[col];
  if (Iext && (type === 'player' || type === 'coach' || type === 'joker') && (r.status === 'unknown' || r.status === 'wrongLetter' || r.status === 'wrongCriterion')) {
    const r2 = judgeIn(Iext, D, round, col, text);
    // Unbekannte Person zählt als maximal selten
    if (r2.status === 'ok' && (r.status === 'unknown' || (r2.typed && looseName(r2.typed) === looseName(text)))) return { ...r2, fame: 0 };
  }
  return r;
}

function judgeIn(I, D, round, col, text) {
  const type = round.columns[col];
  const T = I[type === 'joker' ? 'player' : type];
  const cands = findCandidates(I, type, text, 8);
  if (!cands.length) return { status: 'unknown', text };
  const top = cands[0][1];
  // Nah beieinander liegende Treffer: der bekannteste gültige gewinnt (Wembley -> Wembley-Stadion, nicht Wembley Park)
  // Exakte Treffer gehen vor (Hauptname vor Alias). Sonst gewinnt unter ähnlich guten Treffern der bekannteste.
  const close = top >= 100
    ? cands.filter(([, s]) => s === top).sort((a, b) => T.famePct[b[0]] - T.famePct[a[0]])
    : cands.filter(([, s]) => s >= top - 10).sort((a, b) => T.famePct[b[0]] - T.famePct[a[0]]);
  // Buchstabe zählt für den Namen, den der Spieler tatsächlich geschrieben hat (nicht für irgendeinen Alias)
  const letterOk = ([k, , ki]) => T.lettersOfName(T.ents[k], T.orig[k][ki]).has(round.letter);
  const critOk = ([k]) => type !== 'joker' || jokerMatches(T.ents[k], round.joker, D);
  const best = close.find(h => letterOk(h) && critOk(h)) || close.find(letterOk) || close[0];
  const k = best[0];
  const e = T.ents[k];
  // uid: dieselbe Person (Spieler, Trainer, Joker) oder derselbe Verein darf pro Runde nur einmal punkten
  const uid = (type === 'player' || type === 'coach' || type === 'joker' ? 'p:' : type + ':') + e.name + '|' + (e.born || e.id || '');
  const res = { k, uid, name: e.name, typed: T.orig[k][best[2]], fame: T.famePct[k], alternatives: cands.slice(0, 4).map(([x]) => T.ents[x].name) };
  if (top < 55) return { ...res, status: 'unknown', text };
  if (!letterOk(best)) return { ...res, status: 'wrongLetter' };
  if (!critOk(best)) return { ...res, status: 'wrongCriterion' };
  return { ...res, status: 'ok' };
}

// ---------- Runden ----------
export const ROUND_TYPES = ['player', 'club', 'stadium', 'coach', 'country', 'joker'];
const KNOWN = { player: 0.9, coach: 0.75, club: 0.85, stadium: 0.7, country: 0 }; // Bekanntheits-Perzentil für "fair lösbar"

function knownCount(I, type, letter, extra) {
  const T = I[type];
  let n = 0;
  for (const k of T.byLetter.get(letter) || []) {
    if (T.famePct[k] < KNOWN[type]) continue;
    if (extra && !extra(T.ents[k])) continue;
    n++;
  }
  return n;
}

export function jokerOptions(I, D) {
  const P = I.player.ents;
  const known = P.filter((_, k) => I.player.famePct[k] >= 0.8);
  const count = (f) => { const m = new Map(); for (const p of known) for (const x of f(p)) m.set(x, (m.get(x) || 0) + 1); return m; };
  const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => id);
  const clubs = top(count(p => p.clubs.filter(c => D.clubs[c] && !D.clubs[c].national)), 40);
  const nations = top(count(p => p.nations), 25);
  const lands = top(count(p => [...new Set(p.clubs.map(c => D.clubs[c] && !D.clubs[c].national ? D.clubs[c].country : 0).filter(Boolean))]), 12);
  const opts = [];
  clubs.forEach(id => opts.push({ kind: 'club', id, label: `spielte für ${D.clubs[id].name}` }));
  nations.forEach(id => D.countries[id] && opts.push({ kind: 'nation', id, label: `aus ${D.countries[id].name}` }));
  lands.forEach(id => D.countries[id] && opts.push({ kind: 'playedIn', id, label: `spielte in ${D.countries[id].name}` }));
  [['GK', 'Torwart'], ['DF', 'Verteidiger'], ['MF', 'Mittelfeldspieler'], ['FW', 'Stürmer']].forEach(([id, l]) => opts.push({ kind: 'pos', id, label: l }));
  [1950, 1960, 1970, 1980, 1990, 2000].forEach(d => opts.push({ kind: 'decade', id: d, label: `Jahrgang ${String(d).slice(2)}er` }));
  return opts;
}

// Erzeugt eine Runde: Buchstabe + Joker so, dass jede Spalte mindestens minKnown bekannte Antworten hat.
export function makeRound(I, D, rng, opts = {}) {
  const minKnown = opts.minKnown ?? 3;
  const letters = 'ABCDEFGHIJKLMNOPRSTUVWZ'.split('');
  const jokers = opts.jokers || jokerOptions(I, D);
  for (let t = 0; t < 400; t++) {
    const letter = letters[Math.floor(rng() * letters.length)];
    const base = ['player', 'club', 'stadium', 'coach', 'country'];
    if (base.some(type => knownCount(I, type, letter) < minKnown)) continue;
    const joker = jokers[Math.floor(rng() * jokers.length)];
    const nJ = knownCount(I, 'player', letter, p => jokerMatches(p, joker, D));
    if (nJ < Math.max(2, minKnown - 1)) continue;
    return { letter, columns: [...base, 'joker'], joker };
  }
  return null;
}

// ---------- Punkte ----------
// Klassisch: allein richtig 20, verschiedene richtige Antworten 10, gleiche Antwort 5. Dazu Seltenheitsbonus bis 10.
export function scoreColumn(answers) {
  // answers: [{ status, k, fame, var: bool }] je Spieler für eine Spalte
  const valid = answers.map(a => a && (a.status === 'ok' || a.status === 'var'));
  const nValid = valid.filter(Boolean).length;
  return answers.map((a, i) => {
    if (!valid[i]) return { base: 0, bonus: 0 };
    const same = answers.filter((b, j) => j !== i && valid[j] && b.status === 'ok' && a.status === 'ok' && b.k === a.k).length;
    const base = nValid === 1 && answers.length > 1 ? 20 : same ? 5 : 10;
    const bonus = a.status === 'ok' ? Math.round(10 * (1 - a.fame)) : 0;
    return { base, bonus };
  });
}

// Deterministischer Zufall (Daily)
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
