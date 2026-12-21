# NO LOOK

Stadt-Land-Fluss mit Fußball im Stil eines gedruckten Kurvenhefts. Ein Buchstabe, sechs Spalten: **Spieler, Verein, Stadion, Trainer, Land** und ein **Joker** (Spieler mit Zusatzkriterium, z. B. „spielte für Ajax“).

[Die vier Ansichten und der Testbericht](docs/kurvenheft/README.md)

## Spielen

- **Daily:** gleicher Buchstabe für alle, einmal am Tag, Ergebnis zum Teilen.
- **Mit Freunden spielen:** Online einen Raum eröffnen oder lokal mit zwei bis sechs Personen spielen. Zum Beitreten Einladung öffnen oder Raumcode eingeben.
- **Ein Handy / Solo:** ein Handy, reihum mit Zeitlimit. Allein richtig 20, verschiedene richtige Antworten 10, gleiche Antwort 5, dazu bis zu 10 Seltenheitspunkte. „Abpfiff!“ gibt Tempo-Bonus.
- **VAR:** Bei unbekannten Antworten „VAR prüfen“ wählen. Ohne verfügbare Anbindung entscheidet die Runde.

## Daten

| Schritt | Datei | Was passiert |
|---|---|---|
| 1 | `pipeline/fetch.mjs` | GitHub Action (montags + manuell) holt Spieler, Trainer, Vereine, Stadien, Länder aus Wikidata (CC0) nach `data/players.json` |
| 2 | `pipeline/build-data.mjs` | filtert Jugendteams, falsch verlinkte Orte, ergänzt Spitznamen und schreibt `dist/data.json` (bekannte Personen, lädt sofort) und `dist/data-more.json` (weniger bekannte, lädt im Hintergrund) |
| 3 | `pipeline/build-web.mjs` | baut `dist/index.html` aus `web/template.html` und der Logik in `src/`, kopiert Motive, Schriften und CSS aus `web/print/` nach `dist/print/` |

```bash
node pipeline/build-data.mjs && node pipeline/build-web.mjs
python3 -m http.server 8765 --directory dist   # dann http://localhost:8765
node --test test/core.test.mjs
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
- `api/var.js`: VAR über das Vercel AI Gateway (Modell `VAR_MODEL`, Standard `anthropic/claude-haiku-5.5`).
- Lokal testen: `SLF_WEB=1 node pipeline/build-web.mjs && SLF_DEV=1 node test/dev-server.mjs 8790`, dann `python3 test/e2e-online.py`.
