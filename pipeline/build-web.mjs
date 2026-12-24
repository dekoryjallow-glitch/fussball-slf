// Baut das Spiel: dist/index.html (Code) + dist/kurvenheft/ (Grafiken, Schriften) + dist/data.json (Daten, von build-data.mjs)
import { readFileSync, writeFileSync, mkdirSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { addCsp } from './csp.mjs';
import { statsConfig, VERCEL_ANALYTICS } from './stats.mjs';
const read = p => readFileSync(p, 'utf8');
const core = ['src/i18n.js', 'src/stats.js', 'src/search.js', 'src/slf.js', 'src/net.js', 'src/penalty.js', 'src/times.js', 'src/raten.js'].map(f => read(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
const tpl = read('web/template.html');
if (!tpl.includes('/*__CORE__*/')) throw new Error('Platzhalter /*__CORE__*/ fehlt in web/template.html');
let html = tpl.replace('/*__CORE__*/', () => core).replace('<!--__STARTUP__-->', () => read('web/pwa/startup-links.html').trim());
// Auf Vercel (oder mit SLF_WEB=1): Online-Räume und VAR über die eigenen API-Routen
if (process.env.VERCEL || process.env.SLF_WEB) {
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const cfg = { roomUrl: '/api/room', varUrl: '/api/var', webUrl: process.env.SLF_WEB_URL || (prod ? 'https://' + prod : '') };
  // Statistik nur auf der echten Seite: Vorschau-Deployments und lokale Tests würden die Zahlen verfälschen
  const countHere = process.env.VERCEL_ENV === 'production' || Boolean(process.env.POSTHOG_KEY);
  const stats = countHere ? statsConfig() : null;
  if (stats) cfg.stats = stats;
  html = html.replace('<script>', `<script>window.SLF_CONFIG=${JSON.stringify(cfg)};</script>\n<script>`);
  // Die Konfiguration muss vor dem Spielcode stehen
  if (html.indexOf('window.SLF_CONFIG=') > html.indexOf('window.__slf')) throw new Error('SLF_CONFIG steht nach dem Spielcode');
  if (process.env.VERCEL) html = html.replace('</head>', () => VERCEL_ANALYTICS + '\n</head>');
  html = addCsp(html, stats ? [new URL(stats.host).origin] : [], process.env.VERCEL ? ["'self'"] : []);
  console.log('Web-Konfiguration:', cfg);
}
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
// Druckmotive und Schriften (samt Lizenzen) mit gleicher relativer Struktur
cpSync('web/kurvenheft', 'dist/kurvenheft', { recursive: true, filter: s => !s.endsWith('.py') });
// Impressum und Datenschutz: eigene Seiten neben der Spielseite (auch die Datenschutz-URL für App Store Connect)
cpSync('web/legal', 'dist', { recursive: true });
// Landingpage mit Warteliste (/warteliste)
const waitStats = process.env.VERCEL_ENV === 'production' || process.env.POSTHOG_KEY ? statsConfig() : null;
writeFileSync('dist/warteliste.html', read('web/warteliste.html')
  .replace('<!--__STATS__-->', () => `<script>${read('src/stats.js').replace(/^export /gm, '')}
initStats(${JSON.stringify(waitStats)}, { search: location.search, referrer: document.referrer, lang: (navigator.language || 'de').startsWith('de') ? 'de' : 'en' });</script>`)
  .replace('</head>', () => (process.env.VERCEL ? VERCEL_ANALYTICS + '\n' : '') + '</head>'));
// „Wer war’s?“: Rätsel samt Fotonachweisen als raten.json, die Bilder daneben
if (existsSync('web/raten/fotos.json')) {
  const list = JSON.parse(read('data/raten.json')), fotos = JSON.parse(read('web/raten/fotos.json'));
  const raten = {
    foto: list.foto.filter(x => fotos[x.id]?.length).map(x => ({ ...x, photos: fotos[x.id] })),
    spuren: list.spuren.map(x => ({ ...x, photo: fotos['s' + x.stadiumId]?.[0] || null }))
  };
  writeFileSync('dist/raten.json', JSON.stringify(raten));
  cpSync('web/raten', 'dist/raten', { recursive: true, filter: s => !s.endsWith('.json') });
}
// Homescreen-App: Manifest, Icons, Startbilder und Service Worker
cpSync('web/pwa', 'dist/pwa', { recursive: true, filter: s => !s.endsWith('.html') && !s.endsWith('.webmanifest') });
cpSync('web/pwa/manifest.webmanifest', 'dist/manifest.webmanifest');
const list = dir => readdirSync('dist/' + dir, { recursive: true, withFileTypes: true }).filter(d => d.isFile()).map(d => (d.parentPath || d.path).replace(/^dist\//, '') + '/' + d.name);
const shell = ['./', 'index.html', 'manifest.webmanifest', ...list('kurvenheft').filter(f => /\.(webp|woff2)$/.test(f)), 'pwa/icon-192.png', 'pwa/icon-512.png', 'pwa/apple-touch-icon.png'];
const h = createHash('sha256');
for (const f of shell.slice(1)) h.update(readFileSync('dist/' + f));
if (existsSync('dist/data.json')) h.update(readFileSync('dist/data.json'));
const version = h.digest('hex').slice(0, 12);
writeFileSync('dist/sw.js', read('web/sw.js').replace('__VERSION__', version).replace('__SHELL__', JSON.stringify(shell)));
console.log(`dist/index.html (${(html.length / 1024).toFixed(0)} KB) + dist/kurvenheft/ + PWA (Version ${version})`);
