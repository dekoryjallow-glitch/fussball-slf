// Content-Security-Policy als <meta>: erlaubt nur die eigenen Inline-Skripte (per Hash) und eigene Dateien.
// Eingeschleustes HTML kann damit keinen Code ausführen. Muss laufen, nachdem alle Skripte eingesetzt sind.
import { createHash } from 'node:crypto';

export function addCsp(html, connect = [], scripts = []) {
  // Eine schon vorhandene Richtlinie ersetzen (die iOS-App baut auf der Web-Seite auf)
  html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/g, '');
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  const policy = [
    "default-src 'self'",
    `script-src ${[...hashes, ...scripts].join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${["'self'", ...connect].join(' ')}`,
    "worker-src 'self'", "manifest-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'"
  ].join('; ');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  if (!/<meta charset="utf-8">/i.test(html)) throw new Error('<meta charset> fehlt, CSP kann nicht eingesetzt werden');
  return html.replace(/<meta charset="utf-8">/i, m => `${m}\n${meta}`);
}
