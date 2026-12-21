# Fußball Stadt-Land-Fluss

Stadt-Land-Fluss mit Fußball: Spieler, Verein, Stadion, Trainer, Land und eine Joker-Spalte.

## Daten

`pipeline/fetch.mjs` holt Spieler, Trainer, Vereine, Stadien und Fußballnationen aus Wikidata (CC0).
Die GitHub Action `Spielerdaten aus Wikidata` läuft jeden Montag und speichert das Ergebnis in `data/players.json`.
Manuell starten: Actions › Spielerdaten aus Wikidata › Run workflow (optional nur einige Jahrgänge zum Testen).
