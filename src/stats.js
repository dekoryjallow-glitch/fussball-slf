// Nutzungsstatistik an PostHog (EU): ohne Cookies, ohne Speicher auf dem Gerät, ohne Namen oder Eingaben.
// Die Kennung ist zufällig und lebt nur, solange die Seite oder App offen ist. Ohne Projekt-Key passiert nichts.
let stats = null;

// Herkunft aus ?von= (oder utm_source), nur kurze harmlose Werte
export function statsSource(search) {
  const q = new URLSearchParams(search);
  const v = (q.get('von') || q.get('utm_source') || '').toLowerCase();
  return /^[a-z0-9_-]{1,20}$/.test(v) ? v : '';
}

export function initStats(cfg, { search = '', referrer = '', platform = 'web', lang = 'de' } = {}) {
  stats = null;
  if (!cfg?.key) return;
  const base = { $process_person_profile: false, plattform: platform, sprache: lang };
  const source = statsSource(search);
  if (source) base.von = source;
  const q = new URLSearchParams(search);
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) if (q.get(k)) base[k] = q.get(k).slice(0, 60);
  // Von der Herkunftsseite nur der Rechnername, nie die ganze Adresse
  try { if (referrer) base.$referring_domain = new URL(referrer).hostname; } catch (e) { /* egal */ }
  const id = globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36);
  stats = { key: cfg.key, url: (cfg.host || 'https://eu.i.posthog.com') + '/i/v0/e/', id, base };
}

export function track(event, props = {}) {
  if (!stats) return;
  try {
    fetch(stats.url, {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: stats.key, event, distinct_id: stats.id, properties: { ...props, ...stats.base } })
    }).catch(() => {});
  } catch (e) { /* Statistik darf das Spiel nie stören */ }
}
