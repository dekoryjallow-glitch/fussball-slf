// Baut app/www für die iOS-App: Spiel + Daten + Schriften lokal (läuft komplett offline).
// Nutzung (im Ordner app): npm run build
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(app, '..');
const www = join(app, 'www');

// 1) Spieldaten und Seite im Hauptprojekt bauen
if (!existsSync(join(root, 'data/players.json'))) throw new Error('data/players.json fehlt. Erst die Wikidata-Action laufen lassen oder git pull.');
execSync('node pipeline/build-data.mjs', { cwd: root, stdio: 'inherit' });
execSync('node pipeline/build-web.mjs', { cwd: root, stdio: 'inherit' });

// 2) Kopieren
rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, 'fonts'), { recursive: true });
for (const f of ['data.json', 'data-more.json']) copyFileSync(join(root, 'dist', f), join(www, f));

// 3) Schriften lokal statt Google Fonts
const fonts = [
  ['Caveat', 600, '@fontsource/caveat/files/caveat-latin-600-normal.woff2'],
  ['Caveat', 700, '@fontsource/caveat/files/caveat-latin-700-normal.woff2'],
  ['Inter', 400, '@fontsource/inter/files/inter-latin-400-normal.woff2'],
  ['Inter', 600, '@fontsource/inter/files/inter-latin-600-normal.woff2'],
  ['Inter', 700, '@fontsource/inter/files/inter-latin-700-normal.woff2']
];
let css = '';
for (const [family, weight, src] of fonts) {
  const file = src.split('/').pop();
  copyFileSync(join(app, 'node_modules', src), join(www, 'fonts', file));
  css += `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(fonts/${file}) format("woff2")}\n`;
}
writeFileSync(join(www, 'fonts.css'), css);

let html = readFileSync(join(root, 'dist/index.html'), 'utf8');
html = html
  .replace(/<link rel="preconnect"[^>]*>\n?/g, '')
  .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts.css">');
if (html.includes('fonts.googleapis.com')) throw new Error('Google-Fonts-Link nicht ersetzt');
// Optional: VAR-Server (Supabase-Funktion). Wird aus app/slf.config.json oder Umgebungsvariablen gelesen.
const cfgFile = join(app, 'slf.config.json');
const cfg = existsSync(cfgFile) ? JSON.parse(readFileSync(cfgFile, 'utf8')) : {};
const varUrl = process.env.VAR_URL || cfg.varUrl || '';
const varKey = process.env.VAR_KEY || cfg.varKey || '';
if (varUrl) html = html.replace('<script>', `<script>window.SLF_CONFIG=${JSON.stringify({ varUrl, varKey }).replace(/</g, '\\u003c')};</script>\n<script>`);
console.log(varUrl ? `VAR-Server: ${varUrl}` : 'Kein VAR-Server konfiguriert: in der App entscheidet bei unbekannten Antworten die Runde.');
writeFileSync(join(www, 'index.html'), html);
console.log('app/www fertig:', ['index.html', 'fonts.css', 'data.json', 'data-more.json', ...fonts.map(f => 'fonts/' + f[2].split('/').pop())].join(', '));
