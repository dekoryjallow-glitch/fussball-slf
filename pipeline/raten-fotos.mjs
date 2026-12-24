// Sucht zu jedem Rätsel alte Fotos auf Wikimedia Commons (nur Commons, mit Urheber und Lizenz).
// Läuft in GitHub Actions. Schreibt nach OUT (Standard: kandidaten/): <id>-<n>.jpg und fotos.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const OUT = process.env.OUT || 'kandidaten';
const UA = 'NoLookRaten/1.0 (https://github.com/dekoryjallow-glitch/fussball-slf)';
const PER = Number(process.env.PER || 5);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, binary) {
  for (let i = 1; i <= 6; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60_000) });
      if (res.ok) return binary ? Buffer.from(await res.arrayBuffer()) : await res.json();
      if (res.status === 404) return null;
      await sleep((Number(res.headers.get('retry-after')) || i * 5) * 1000);
    } catch (e) { await sleep(i * 3000); }
  }
  return null;
}
const api = (host, q) => get(`https://${host}/w/api.php?format=json&formatversion=2&${new URLSearchParams(q)}`);
const strip = h => String(h || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim().slice(0, 80);
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

async function info(titles) {
  const out = [];
  for (let i = 0; i < titles.length; i += 40) {
    const j = await api('commons.wikimedia.org', { action: 'query', titles: titles.slice(i, i + 40).join('|'), prop: 'imageinfo', iiprop: 'url|extmetadata|mime|size', iiurlwidth: '640' });
    for (const p of j?.query?.pages || []) {
      const x = p.imageinfo?.[0]; if (!x || x.mime !== 'image/jpeg' || x.width < 250) continue;
      const m = x.extmetadata || {};
      const year = Number((strip(m.DateTimeOriginal?.value).match(/\b(19|20)\d\d\b/) || p.title.match(/\b(19[2-9]\d|20[0-2]\d)\b/) || [0])[0]);
      out.push({ title: p.title, url: x.thumburl, page: x.descriptionurl, year, author: strip(m.Artist?.value), license: strip(m.LicenseShortName?.value) });
    }
  }
  return out;
}
async function claims(id) {
  const j = await api('www.wikidata.org', { action: 'wbgetentities', ids: 'Q' + id, props: 'claims' });
  const c = j?.entities?.['Q' + id]?.claims || {};
  const val = p => (c[p] || []).map(x => x.mainsnak?.datavalue?.value).filter(Boolean);
  return { images: val('P18'), category: val('P373')[0] };
}
async function files(category) {
  const j = await api('commons.wikimedia.org', { action: 'query', list: 'categorymembers', cmtitle: 'Category:' + category, cmtype: 'file', cmlimit: '200' });
  return (j?.query?.categorymembers || []).map(x => x.title);
}

const { foto, spuren } = JSON.parse(readFileSync('data/raten.json', 'utf8'));
mkdirSync(OUT, { recursive: true });
const result = {};
async function save(key, list) {
  result[key] = [];
  for (const f of list) {
    const bin = await get(f.url, true); if (!bin) continue;
    const file = `${key}-${result[key].length + 1}.jpg`;
    writeFileSync(`${OUT}/${file}`, bin);
    const { url, ...meta } = f;
    result[key].push({ file, ...meta });
    await sleep(200);
  }
}
for (const x of foto) {
  const c = await claims(x.id);
  const main = c.images.map(n => 'File:' + n);
  const all = c.category ? await files(c.category) : [];
  // Zuerst Dateien, die den Namen tragen; aus der aktiven Zeit (16 bis 36 Jahre), die ältesten zuerst
  const last = norm(x.solve.split(' ').pop());
  const named = all.filter(t => norm(t).includes(last)).slice(0, 120);
  const list = await info([...new Set([...main, ...(named.length >= 3 ? named : all.slice(0, 120))])]);
  const active = f => f.year >= x.born + 15 && f.year <= x.born + 37;
  const score = f => (active(f) ? 0 : f.year ? 2 : 1);
  list.sort((a, b) => score(a) - score(b) || a.year - b.year);
  // Nicht fünfmal dieselbe Serie: höchstens zwei Fotos je Jahr
  const per = new Map(), pick = [];
  for (const f of list) { const n = per.get(f.year) || 0; if (n < 2) { pick.push(f); per.set(f.year, n + 1); } if (pick.length === PER) break; }
  await save(String(x.id), pick);
  console.log(x.name, result[x.id].length, result[x.id].map(f => f.year).join(' '));
}
for (const id of new Set(spuren.map(x => x.stadiumId))) {
  const c = await claims(id);
  await save('s' + id, (await info(c.images.slice(0, 2).map(n => 'File:' + n))).slice(0, 2));
  console.log('Stadion', id, result['s' + id].length);
}
writeFileSync(`${OUT}/fotos.json`, JSON.stringify(result, null, 1));
