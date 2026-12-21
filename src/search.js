// Namens-Normalisierung und fehlertolerante Suche (ohne Abhängigkeiten).
// Läuft in Node (Pipeline/Tests) und im Browser (Spiel).

const SPECIAL = { 'ß': 'ss', 'æ': 'ae', 'ø': 'o', 'œ': 'oe', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'þ': 'th', 'ı': 'i', 'ç': 'c' };

// Stufe 1: Kleinbuchstaben, Akzente weg, Sonderzeichen weg.
export function normName(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[ßæøœłđðþıç]/g, c => SPECIAL[c])
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Stufe 2: lautliche Angleichung, damit deutsche und englische Umschriften zusammenfallen
// (Arschawin = Arshavin, Mchitarjan = Mkhitaryan, Kwarazchelia = Kvaratskhelia).
// Wird auf Eingabe UND Namen gleich angewendet, daher ist sie symmetrisch.
const LOOSE_RULES = [
  [/szcz/g, 'shch'], [/cz/g, 'ch'], [/sz/g, 'sh'], [/tsch/g, 'ch'], [/sch/g, 'sh'], [/kh/g, 'h'], [/ch/g, 'h'], [/ph/g, 'f'], [/ck/g, 'k'],
  [/w/g, 'v'], [/j/g, 'y'], [/z/g, 'ts'], [/ae/g, 'a'], [/oe/g, 'o'], [/ue/g, 'u'], [/(.)\1/g, '$1']
];
export function looseName(s) {
  let out = normName(s);
  for (const [re, rep] of LOOSE_RULES) out = out.replace(re, rep);
  return out;
}

function levenshtein(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// Baut den Suchindex einmalig auf.
export function buildSearchIndex(players) {
  return players.map((p, idx) => {
    const names = [p.name, ...(p.aliases || [])];
    const keys = [...new Set(names.map(looseName).filter(Boolean))];
    const tokens = [...new Set(keys.flatMap(k => k.split(' ')).filter(t => t.length >= 2))];
    return { idx, keys, tokens };
  });
}

function scoreEntry(q, e) {
  let best = 0;
  for (const k of e.keys) {
    if (k === q) return 100;
    if (k.startsWith(q)) best = Math.max(best, 90);
    else if (k.includes(q)) best = Math.max(best, 65);
  }
  for (const t of e.tokens) {
    if (t === q) best = Math.max(best, 95);
    else if (t.startsWith(q)) best = Math.max(best, 80);
  }
  if (best > 0 || q.length < 4) return best;
  // Tippfehler-Toleranz: ca. 1 Fehler pro 4 Zeichen
  const max = Math.max(1, Math.floor(q.length / 4));
  for (const cand of [...e.keys, ...e.tokens]) {
    const target = cand.length > q.length + max ? cand.slice(0, q.length) : cand;
    const d = levenshtein(q, target, max);
    if (d <= max) best = Math.max(best, 55 - d * 10);
  }
  return best;
}

// Liefert die besten Treffer als Indizes in players.
export function searchPlayers(query, index, players, limit = 5) {
  const q = looseName(query);
  if (!q) return [];
  const hits = [];
  for (const e of index) {
    const s = scoreEntry(q, e);
    if (s > 0) hits.push({ idx: e.idx, s });
  }
  hits.sort((a, b) => b.s - a.s || (players[b.idx].fame || 0) - (players[a.idx].fame || 0));
  return hits.slice(0, limit).map(h => h.idx);
}
