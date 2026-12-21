// Baut das Spiel: dist/index.html (Code) + dist/data.json (Daten, von build-data.mjs)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = p => readFileSync(p, 'utf8');
const core = ['src/search.js', 'src/slf.js'].map(f => read(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
const html = read('web/template.html').replace('/*__CORE__*/', () => core);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
console.log(`dist/index.html (${(html.length / 1024).toFixed(0)} KB)`);
