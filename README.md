# Stadt Land Fußball

Stadt-Land-Fluss mit Fußball. Ein Buchstabe, sechs Spalten: **Spieler, Verein, Stadion, Trainer, Land** und ein **Joker** (Spieler mit Zusatzkriterium, z. B. „spielte für Ajax“).

## Spielen

- **Daily:** gleicher Buchstabe für alle, einmal am Tag, Ergebnis zum Teilen.
- **Zu mehreren / Solo:** ein Handy, reihum mit Zeitlimit. Allein richtig 20, verschiedene richtige Antworten 10, gleiche Antwort 5, dazu bis zu 10 Seltenheitspunkte. „Abpfiff!“ gibt Tempo-Bonus.
- **VAR:** Antworten, die nicht in der Datenbank stehen, prüft Claude mit Websuche (nur im Claude-Artifact). Sonst entscheidet die Runde.

## Daten

| Schritt | Datei | Was passiert |
|---|---|---|
| 1 | `pipeline/fetch.mjs` | GitHub Action (montags + manuell) holt Spieler, Trainer, Vereine, Stadien, Länder aus Wikidata (CC0) nach `data/players.json` |
| 2 | `pipeline/build-data.mjs` | filtert Jugendteams, falsch verlinkte Orte, ergänzt Spitznamen und schreibt `dist/data.json` (bekannte Personen, lädt sofort) und `dist/data-more.json` (weniger bekannte, lädt im Hintergrund) |
| 3 | `pipeline/build-web.mjs` | baut `dist/index.html` aus `web/template.html` und der Logik in `src/` |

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
