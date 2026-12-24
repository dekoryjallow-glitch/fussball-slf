# Stadt Land Fußball

Stadt-Land-Fluss mit Fußball. Ein Buchstabe, sechs Spalten: **Spieler, Verein, Stadion, Trainer, Land** und ein **Joker** (Spieler mit Zusatzkriterium, z. B. „spielte für Ajax“). Kategorien lassen sich abschalten (mindestens drei), nur das Daily hat immer alle sechs.
- **Liga:** Freunde treten per Code oder Link bei. Die Daily-Punkte zählen für eine Wochentabelle (`api/league.js`).

## Spielen

- **Daily:** gleicher Buchstabe für alle, einmal am Tag, Ergebnis zum Teilen.
- **Zu mehreren / Solo:** ein Handy, reihum mit Zeitlimit. Allein richtig 20, verschiedene richtige Antworten 10, gleiche Antwort 5, dazu bis zu 10 Seltenheitspunkte. „Abpfiff!“ gibt Tempo-Bonus.
- **VAR:** Antworten, die nicht in der Datenbank stehen, prüft Claude mit Websuche. Ist der VAR nicht erreichbar, entscheidet die Runde.

## Wer war’s? (Testversion)

Spieler raten, als Tagesrätsel plus Training: **Altes Foto** (Hinweise: Verein, Anfangsbuchstabe, Buchstabenzahl) und **Vier Spuren** (Flagge, Trikot, Stadion, ein Moment). Joker: der Vorname.

- Rätsel: `pipeline/raten-liste.mjs`, daraus `node pipeline/raten-build.mjs` → `data/raten.json`
- Fotos: Wikimedia Commons, ausgewählt und zugeschnitten in `web/raten/` (Urheber und Lizenz in `fotos.json`, werden nach dem Auflösen angezeigt). Neue Kandidaten holt die Action „Fotos für Wer war’s?“ auf den Zweig `claude/raten-kandidaten`.

## Daten

| Schritt | Datei | Was passiert |
|---|---|---|
| 1 | `pipeline/fetch.mjs` | GitHub Action (montags + manuell) holt Spieler, Trainer, Vereine, Stadien, Länder aus Wikidata (CC0) nach `data/players.json` |
| 2 | `pipeline/build-data.mjs` | filtert Jugendteams, falsch verlinkte Orte, ergänzt Spitznamen und schreibt `dist/data.json` (bekannte Personen, lädt sofort) und `dist/data-more.json` (weniger bekannte, lädt im Hintergrund) |
| 3 | `pipeline/build-web.mjs` | baut `dist/index.html` aus `web/template.html` und der Logik in `src/` |

```bash
node pipeline/build-data.mjs && node pipeline/build-web.mjs
python3 -m http.server 8765 --directory dist   # dann http://localhost:8765
node --test test/core.test.mjs test/stats.test.mjs
```

## Regeln für den Buchstaben

- Spieler und Trainer: Nachname (auch mit Partikel: van Dijk gilt für V und D) oder Künstlername.
- Vereine und Stadien: jedes Namenswort außer Kürzeln (FC, SV, AC …) und Gattungswörtern (Stadion, Arena, Park …).
- Länder: Anfang des Namens oder eines gängigen Namens (USA).
- Es zählt der Name, den man hingeschrieben hat. Dieselbe Person punktet pro Runde nur einmal.

## Stand der Daten (21.12.2026)

220.694 Spieler und Trainer (davon 34.695 Trainer), 17.597 Vereine, 5.734 Stadien, 239 Fußballnationen.

## iOS-App

Siehe [`app/README.md`](app/README.md): Capacitor-Projekt für Xcode 26, Schritt für Schritt bis TestFlight.

## Web-Version und Online-Modus (Vercel)

- Live: https://stadt-land-fussball.vercel.app (baut bei jedem Push auf `main` neu)
- `api/room.js`: Online-Räume mit 4-stelligem Code. Geräte schicken Ereignisse per POST und holen neue etwa jede Sekunde per GET. Speicher: Upstash Redis aus dem Vercel Marketplace (`KV_REST_API_URL`, `KV_REST_API_TOKEN`). Räume verfallen nach 6 Stunden.
- `api/var.js`: VAR über das Vercel AI Gateway (Modell `VAR_MODEL`, Standard `anthropic/claude-haiku-5.5`) mit Parallel-Websuche (Modus `fast`, laut Vercel bis 31.01.2027 kostenlos, danach 5 $ je 1.000 Suchen).
- Lokal testen: `SLF_WEB=1 node pipeline/build-web.mjs && SLF_DEV=1 node test/dev-server.mjs 8790`, dann `python3 test/e2e-online.py`.

## Warteliste

`/warteliste` (`web/warteliste.html` + `api/warteliste.js`). Links für Beiträge mit Herkunft: `/warteliste?von=tiktok`.

- **Export:** `WARTELISTE_KEY` (mindestens 12 Zeichen) in Vercel setzen, dann `/warteliste?export` öffnen.
- **Double-Opt-in:** `BREVO_API_KEY` setzen, Absender in Brevo verifizieren (`BREVO_SENDER`), IP-Sperre für API-Schlüssel in Brevo abschalten. `BREVO_LIST_ID` legt bestätigte Adressen zusätzlich in eine Brevo-Liste.
- **Achtung:** Der kostenlose Redis-Plan speichert nur im Arbeitsspeicher. Die Liste regelmäßig exportieren oder Brevo einrichten.

## Sicherheit

- **Online-Räume:** Alles, was aus einem Raum kommt, wird in `src/net.js` geprüft. Jedes Gerät bindet seine ID mit einem geheimen Schlüssel, Runden startet nur der Host. Wer den Raumcode kennt, gehört zum Raum: Er sieht Namen und Antworten.
- **API:** Limits je IP, Aufrufe fremder Webseiten werden abgewiesen. VAR zusätzlich 500 Aufrufe pro Tag für alle zusammen (`VAR_DAILY_LIMIT`). Weitere erlaubte Herkünfte: `ALLOWED_ORIGINS` (kommagetrennt).
- **Seite:** Content-Security-Policy mit Hashes der eigenen Skripte (`pipeline/csp.mjs`, Web-Version und iOS-App), übrige Header in `vercel.json`.
- Tests: `node --test test/security.test.mjs`

