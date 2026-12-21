// Baut das Spiel: dist/index.html (Code) + dist/kurvenheft/ (Grafiken, Schriften) + dist/data.json (Daten, von build-data.mjs)
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
const read = p => readFileSync(p, 'utf8');
const core = ['src/search.js', 'src/slf.js'].map(f => read(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
const tpl = read('web/template.html');
if (!tpl.includes('/*__CORE__*/')) throw new Error('Platzhalter /*__CORE__*/ fehlt in web/template.html');
let html = tpl.replace('/*__CORE__*/', () => core);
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
writeFileSync('dist/index.html', html);
// Druckmotive und Schriften (samt Lizenzen) mit gleicher relativer Struktur
cpSync('web/kurvenheft', 'dist/kurvenheft', { recursive: true, filter: s => !s.endsWith('.py') });
console.log(`dist/index.html (${(html.length / 1024).toFixed(0)} KB) + dist/kurvenheft/`);
