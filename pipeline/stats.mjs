// Statistik-Einstellungen für Web und iOS-App (stats.config.json). Der PostHog-Projekt-Key ist öffentlich,
// er darf nur Ereignisse schreiben.
import { readFileSync } from 'node:fs';

export function statsConfig() {
  const c = JSON.parse(readFileSync(new URL('../stats.config.json', import.meta.url), 'utf8'));
  const key = process.env.POSTHOG_KEY || c.posthogKey;
  return key ? { key, host: c.posthogHost } : null;
}

// Vercel Web Analytics (Seitenaufrufe, ohne Cookies). Aus der Adresse bleiben nur die Herkunfts-Angaben übrig,
// Raumcodes, Liga-Codes und die Links aus den Wartelisten-Mails werden nie mitgeschickt.
export const VERCEL_ANALYTICS = `<script>
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.va('beforeSend', function (e) {
  var u = new URL(e.url);
  Array.from(u.searchParams.keys()).forEach(function (k) { if (k !== 'von' && k.indexOf('utm_') !== 0) u.searchParams.delete(k); });
  u.hash = '';
  return Object.assign({}, e, { url: u.toString() });
});
</script>
<script defer src="/_vercel/insights/script.js"></script>`;
