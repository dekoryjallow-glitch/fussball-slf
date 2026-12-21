// Baut app/www für die iOS-App: Spiel + Daten + Schriften lokal (läuft komplett offline).
// Nutzung (im Ordner app): npm run build
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(app, '..');
const www = join(app, 'www');

// 1) Spieldaten und Seite im Hauptprojekt bauen
if (!existsSync(join(root, 'data/players.json'))) throw new Error('data/players.json fehlt. Erst die Wikidata-Action laufen lassen oder git pull.');
execSync('node pipeline/build-data.mjs', { cwd: root, stdio: 'inherit' });
// Relative Web-API-Pfade dürfen die absolute Capacitor-Konfiguration nicht überlagern.
execSync('node pipeline/build-web.mjs', {
  cwd: root, stdio: 'inherit', env: { ...process.env, VERCEL: '', SLF_WEB: '' }
});

// 2) Kopieren
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const f of ['data.json', 'data-more.json']) copyFileSync(join(root, 'dist', f), join(www, f));
cpSync(join(root, 'dist/print'), join(www, 'print'), { recursive: true });

// 3) Dieselben lokal gebündelten Schriften und Illustrationen wie im Browser
let html = readFileSync(join(root, 'dist/index.html'), 'utf8');
// Online-Räume und VAR laufen über die Vercel-Version (app/slf.config.json, siehe slf.config.example.json)
const cfgFile = join(app, 'slf.config.json');
const cfg = existsSync(cfgFile) ? JSON.parse(readFileSync(cfgFile, 'utf8')) : {};
const web = (process.env.SLF_WEB_URL || cfg.webUrl || '').replace(/\/$/, '');
const conf = web ? { roomUrl: web + '/api/room', varUrl: web + '/api/var', webUrl: web } : {};
if (web) html = html.replace('<script>', `<script>window.SLF_CONFIG=${JSON.stringify(conf)};</script>\n<script>`);
console.log(web ? `Online-Modus und VAR über ${web}` : 'Ohne webUrl: kein Online-Modus, VAR entscheidet die Runde.');
writeFileSync(join(www, 'index.html'), html);
console.log('app/www fertig: Spiel, Daten und Druckmotive');
