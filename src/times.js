// Bestzeiten je Buchstabe, nur auf diesem Gerät. Gewertet wird die Zeit je richtiger Antwort,
// damit Runden mit unterschiedlich vielen Spalten vergleichbar bleiben. Punkte bleiben davon unberührt.
export const TIME_MIN_HITS = 3;
const TIME_KEEP = 5; // beste Runden je Buchstabe

// Sekunden je richtiger Antwort, oder null, wenn die Runde nicht zählt (Lücke oder zu wenig richtig)
export function timeValue(usedMs, answers) {
  const hits = answers.filter(a => a.status === 'ok' || a.status === 'var').length;
  if (!(usedMs > 0) || hits < TIME_MIN_HITS || answers.some(a => a.status === 'empty')) return null;
  return { v: Math.round(usedMs / hits / 100) / 10, used: usedMs, hits };
}

// Trägt eine Runde ein oder nimmt sie wieder heraus (rote Karte). Gibt neue Daten zurück.
export function putTime(data, letter, id, value) {
  const list = (data[letter] || []).filter(e => e.id !== id);
  if (value) list.push({ id, ...value });
  list.sort((a, b) => a.v - b.v);
  const out = { ...data, [letter]: list.slice(0, TIME_KEEP) };
  if (!out[letter].length) delete out[letter];
  return out;
}

// Buchstaben, schnellster zuerst, und das Gesamttempo als Schnitt der Bestzeiten
export function timeRanking(data) {
  const rows = Object.entries(data).filter(([, l]) => l.length).map(([letter, l]) => ({ letter, ...l[0] })).sort((a, b) => a.v - b.v || a.letter.localeCompare(b.letter));
  return { rows, overall: rows.length ? Math.round(rows.reduce((t, r) => t + r.v, 0) / rows.length * 10) / 10 : null };
}

// Dauer je Feld: Abstand zwischen den Zeitpunkten, an denen die Felder zuletzt geändert wurden
export function fieldTimes(marks) {
  const out = marks.map(() => null);
  let last = 0;
  marks.map((t, i) => [t, i]).filter(([t]) => t != null).sort((a, b) => a[0] - b[0]).forEach(([t, i]) => { out[i] = Math.max(0, t - last); last = t; });
  return out;
}
