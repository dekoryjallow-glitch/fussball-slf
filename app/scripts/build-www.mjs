// Baut app/www für die iOS-App: Spiel + Daten + Druckmotive + Schriften lokal (läuft offline, nur Online-Räume und VAR brauchen Netz).
// Nutzung (im Ordner app): npm run build
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addCsp } from '../../pipeline/csp.mjs';
import { statsConfig } from '../../pipeline/stats.mjs';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(app, '..');
const www = join(app, 'www');

// 1) Spieldaten und Seite im Hauptprojekt bauen
if (!existsSync(join(root, 'data/players.json'))) throw new Error('data/players.json fehlt. Erst die Wikidata-Action laufen lassen oder git pull.');
execSync('node pipeline/build-data.mjs', { cwd: root, stdio: 'inherit' });
execSync('node pipeline/build-web.mjs', { cwd: root, stdio: 'inherit' });

// 2) Kopieren: Seite, Daten und die NO-LOOK-Ressourcen (Druckmotive, Schriften samt Lizenzen) mit relativen Pfaden
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const f of ['data.json', 'data-more.json']) copyFileSync(join(root, 'dist', f), join(www, f));
cpSync(join(root, 'dist', 'kurvenheft'), join(www, 'kurvenheft'), { recursive: true });

let html = readFileSync(join(root, 'dist/index.html'), 'utf8');
// Homescreen-Teile (Manifest, Icons, Startbilder, Service Worker) braucht die native App nicht
html = html.replace(/<link rel="(manifest|icon|apple-touch-icon|apple-touch-startup-image)"[^>]*>\n?/g, '');
// Die App lädt nichts aus dem Netz außer Raum-API und VAR: keine externen Schriften oder Bilder
if (/https?:\/\/fonts\.(googleapis|gstatic)\.com/.test(html)) throw new Error('Externe Schriften in index.html');
for (const m of html.matchAll(/(?:src|href)="(kurvenheft\/[^"]+)"/g)) if (!existsSync(join(www, m[1]))) throw new Error('Ressource fehlt in app/www: ' + m[1]);
// Online-Räume und VAR laufen über die Vercel-Version (app/slf.config.json, siehe slf.config.example.json)
const cfgFile = join(app, 'slf.config.json');
const cfg = existsSync(cfgFile) ? JSON.parse(readFileSync(cfgFile, 'utf8')) : {};
const web = (process.env.SLF_WEB_URL || cfg.webUrl || '').replace(/\/$/, '');
const stats = statsConfig();
const conf = { ...(web ? { roomUrl: web + '/api/room', varUrl: web + '/api/var', webUrl: web } : {}), ...(stats ? { stats } : {}) };
if (web || stats) html = html.replace('<script>', `<script>window.SLF_CONFIG=${JSON.stringify(conf)};</script>\n<script>`);
console.log(web ? `Online-Modus und VAR über ${web}` : 'Ohne webUrl: kein Online-Modus, VAR entscheidet die Runde.');
writeFileSync(join(www, 'index.html'), addCsp(html, [web, stats?.host].filter(Boolean).map(u => new URL(u).origin)));
console.log('app/www fertig: index.html, data.json, data-more.json, kurvenheft/');
