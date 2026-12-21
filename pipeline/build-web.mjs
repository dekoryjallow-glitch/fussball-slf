// Baut das Spiel: dist/index.html (Code) + dist/data.json (Daten, von build-data.mjs)
import { readFileSync, writeFileSync, cpSync, mkdirSync } from 'node:fs';
const read = p => readFileSync(p, 'utf8');
const core = ['src/search.js', 'src/slf.js'].map(f => read(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
let html = read('web/template.html').replace('/*__CORE__*/', () => core);
// Auf Vercel (oder mit SLF_WEB=1): Online-Räume und VAR über die eigenen API-Routen
if (process.env.VERCEL || process.env.SLF_WEB) {
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const cfg = { roomUrl: '/api/room', varUrl: '/api/var', webUrl: process.env.SLF_WEB_URL || (prod ? 'https://' + prod : '') };
  html = html.replace('<script>', `<script>window.SLF_CONFIG=${JSON.stringify(cfg)};</script>\n<script>`);
  console.log('Web-Konfiguration:', cfg);
}
mkdirSync('dist', { recursive: true });
cpSync("web/print", "dist/print", { recursive: true });
// Einstieg für neue Spieler unter /start/. Spiel und bestehende Raumlinks bleiben auf /.
cpSync('web/start', 'dist/start', { recursive: true, filter: path => !path.includes('.hallmark') });
// Vercel kann den Schrägstrich am Ende von /start/ entfernen.
const start = read('web/start/index.html').replace(/(src|href)="(start\.css|anpfiff\.js|fallrueckzieher\.webp)"/g, '$1="/start/$2"');
writeFileSync('dist/start/index.html', start);
writeFileSync('dist/index.html', html);
console.log(`dist/index.html (${(html.length / 1024).toFixed(0)} KB)`);
