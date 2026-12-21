// Baut die Startseite dist/index.html (web/landing) und das Spiel: dist/spielen.html (Code) + dist/kurvenheft/ (Grafiken, Schriften) + dist/data.json (Daten, von build-data.mjs)
import { readFileSync, writeFileSync, mkdirSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = p => readFileSync(p, 'utf8');
const core = ['src/search.js', 'src/slf.js'].map(f => read(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
const tpl = read('web/template.html');
if (!tpl.includes('/*__CORE__*/')) throw new Error('Platzhalter /*__CORE__*/ fehlt in web/template.html');
let html = tpl.replace('/*__CORE__*/', () => core).replace('<!--__STARTUP__-->', () => read('web/pwa/startup-links.html').trim());
// Auf Vercel (oder mit SLF_WEB=1): Online-Räume und VAR über die eigenen API-Routen
if (process.env.VERCEL || process.env.SLF_WEB) {
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const cfg = { roomUrl: '/api/room', varUrl: '/api/var', webUrl: process.env.SLF_WEB_URL || (prod ? 'https://' + prod : '') };
  html = html.replace('<script>', `<script>window.SLF_CONFIG=${JSON.stringify(cfg)};</script>\n<script>`);
  // Die Konfiguration muss vor dem Spielcode stehen
  if (html.indexOf('window.SLF_CONFIG=') > html.indexOf('window.__slf')) throw new Error('SLF_CONFIG steht nach dem Spielcode');
  console.log('Web-Konfiguration:', cfg);
}
mkdirSync('dist', { recursive: true });
writeFileSync('dist/spielen.html', html);
// Startseite: web/landing/index.html mit echten Datenzahlen, Bilder und Styles nach dist/landing/
const fmt = n => n.toLocaleString('de-DE');
let landing = read('web/landing/index.html');
const dj = existsSync('dist/data.json') ? JSON.parse(read('dist/data.json')) : null;
if (dj) {
  const more = existsSync('dist/data-more.json') ? JSON.parse(read('dist/data-more.json')).persons.length : 0;
  const n = { personen: dj.persons.length + more, vereine: dj.clubs.length, stadien: dj.stadiums.length };
  landing = landing.replace('{{PERSONEN}}', fmt(n.personen)).replace('{{VEREINE}}', fmt(n.vereine)).replace('{{STADIEN}}', fmt(n.stadien))
    .replace('{{STAND}}', new Date(dj.meta.generatedAt).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }));
} else landing = landing.replace(/<!--zahlen-->[\s\S]*?<!--\/zahlen-->/, ''); // ohne Daten keine Zahlen
if (/\{\{[A-Z]+\}\}/.test(landing)) throw new Error('Platzhalter in web/landing/index.html nicht ersetzt');
writeFileSync('dist/index.html', landing);
cpSync('web/landing', 'dist/landing', { recursive: true, filter: s => !s.endsWith('index.html') });
// Druckmotive und Schriften (samt Lizenzen) mit gleicher relativer Struktur
cpSync('web/kurvenheft', 'dist/kurvenheft', { recursive: true, filter: s => !s.endsWith('.py') });
// Homescreen-App: Manifest, Icons, Startbilder und Service Worker
cpSync('web/pwa', 'dist/pwa', { recursive: true, filter: s => !s.endsWith('.html') && !s.endsWith('.webmanifest') });
cpSync('web/pwa/manifest.webmanifest', 'dist/manifest.webmanifest');
const list = dir => readdirSync('dist/' + dir, { recursive: true, withFileTypes: true }).filter(d => d.isFile()).map(d => (d.parentPath || d.path).replace(/^dist\//, '') + '/' + d.name);
const shell = ['./', 'index.html', 'spielen.html', 'manifest.webmanifest', ...list('landing'), ...list('kurvenheft').filter(f => /\.(webp|woff2)$/.test(f)), 'pwa/icon-192.png', 'pwa/icon-512.png', 'pwa/apple-touch-icon.png'];
const h = createHash('sha256');
for (const f of shell.slice(1)) h.update(readFileSync('dist/' + f));
if (existsSync('dist/data.json')) h.update(readFileSync('dist/data.json'));
const version = h.digest('hex').slice(0, 12);
writeFileSync('dist/sw.js', read('web/sw.js').replace('__VERSION__', version).replace('__SHELL__', JSON.stringify(shell)));
console.log(`dist/spielen.html (${(html.length / 1024).toFixed(0)} KB) + Startseite + dist/kurvenheft/ + PWA (Version ${version})`);
