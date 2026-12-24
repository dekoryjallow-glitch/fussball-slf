// Prüft alles, was über das Netz aus einem Online-Raum kommt. Jeder mit dem Raumcode kann beliebige
// Ereignisse schicken, deshalb wird nichts ungeprüft übernommen. Gibt ein neu gebautes Objekt zurück oder null.
const NET_COLUMNS = ['player', 'club', 'stadium', 'coach', 'country', 'joker'];
const NET_STATUS = ['ok', 'unknown', 'wrongLetter', 'wrongCriterion', 'empty', 'duplicate', 'var', 'varNo'];
const NET_JOKERS = ['club', 'nation', 'playedIn', 'pos', 'decade'];
export const NET_MAX_PLAYERS = 12;

const netStr = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
const netInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max ? v : null;
const netNum = (v, min, max) => typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
const netName = v => netStr(v, 14) || '?';
const netObj = v => v && typeof v === 'object' ? v : {};

function netAnswer(a) {
  a = netObj(a);
  return {
    status: NET_STATUS.includes(a.status) ? a.status : 'empty',
    k: netInt(a.k, 0, 1e7) ?? undefined,
    uid: netStr(a.uid, 200) || undefined,
    name: netStr(a.name, 80) || undefined,
    typed: netStr(a.typed, 80) || undefined,
    fame: netNum(a.fame, 0, 1),
    reason: netStr(a.reason, 160) || undefined
  };
}

// from: Absender laut Server. Wer sich selbst nennt (hb, bye, answers), muss der Absender sein.
export function cleanEvent(ev, p, from) {
  if (!p || typeof p !== 'object') return null;
  const id = netStr(p.id, 24);
  const roundNo = netInt(p.roundNo, 1, 10000);
  if ((ev === 'hb' || ev === 'bye' || ev === 'answers') && (!id || id !== from)) return null;
  if (ev === 'hb') return { id, name: netName(p.name), host: p.host === true, since: netNum(p.since, 0, 1e14) };
  if (ev === 'bye') return { id };
  if (roundNo === null) return null;
  if (ev === 'stop') return { roundNo, name: netName(p.name) };
  if (ev === 'answers') return {
    roundNo, id, tempo: Math.floor(netNum(p.tempo, 0, 30)),
    used: Math.floor(netNum(p.used, 0, 300000)), split: NET_COLUMNS.map((_, k) => netInt(p.split?.[k], 0, 300000)),
    texts: NET_COLUMNS.map((_, k) => netStr(p.texts?.[k], 80)),
    answers: NET_COLUMNS.map((_, k) => netAnswer(p.answers?.[k]))
  };
  if (ev === 'ovr') return /^(\d|1[01]):[0-5]$/.test(p.key) ? { roundNo, key: p.key, val: p.val === true } : null;
  if (ev === 'var') {
    const i = netInt(p.i, 0, NET_MAX_PLAYERS - 1), k = netInt(p.k, 0, NET_COLUMNS.length - 1);
    return i === null || k === null ? null : { roundNo, i, k, valid: p.valid === true, reason: netStr(p.reason, 160), name: netStr(p.name, 80) };
  }
  if (ev === 'round') {
    const r = netObj(p.round), j = netObj(r.joker);
    if (!/^[A-Z]$/.test(r.letter) || !NET_JOKERS.includes(j.kind) || !['number', 'string'].includes(typeof j.id)) return null;
    if (!Array.isArray(p.roster) || p.roster.length < 1 || p.roster.length > NET_MAX_PLAYERS) return null;
    const roster = p.roster.map(x => ({ id: netStr(x?.id, 24), name: netName(x?.name) }));
    const totals = {};
    for (const x of roster) totals[x.id] = netNum(p.totals?.[x.id], 0, 1e6);
    // Abgewählte Kategorien: nur bekannte Spalten, in fester Reihenfolge. Ohne Angabe (alte Version) alle.
    const picked = Array.isArray(r.columns) ? NET_COLUMNS.filter(c => r.columns.includes(c)) : [];
    const columns = picked.length >= 3 ? picked : [...NET_COLUMNS];
    return {
      roundNo, secs: netInt(p.secs, 10, 300) ?? 90, roster, totals,
      round: { letter: r.letter, columns, joker: { kind: j.kind, id: j.id, label: netStr(j.label, 80) } }
    };
  }
  return null;
}
