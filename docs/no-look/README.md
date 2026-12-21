# NO LOOK | Kurvenheft: Umsetzung und Prüfprotokoll

Branch `nolook-redesign`, Basis `main` @ 580630f. Auftrag: [auftrag.md](auftrag.md) (die Referenzbilder liegen im ZIP des Auftrags).

## Was sich geändert hat

| Datei | Änderung |
| --- | --- |
| `web/template.html` | Komplettes Redesign aller Ansichten im Kurvenheft-Stil: Start, Moduswahl (Dialog), Codeformular (Dialog), Einstellungen (Dialog mit Name, Bild, Regeln, Erinnerung), Kabine, Anpfiff/Übergabe mit Buchstaben-Stempel, Spielbogen mit Klappuhr, Warten, Auswertung mit Schlagzeile, Klapptafel, Rangliste, Personenwechsel, VAR-Stempel und roter Karte, Laden. Spiellogik, IDs, Speicher-Schlüssel (`slf.`), Raum-Protokoll und `window.__slf` unverändert. |
| `web/kurvenheft/art/*.webp` | Druckmotive aus den Referenzbildern, freigestellt (Druckfarbe auf transparentem Grund), 560 KB gesamt. |
| `web/kurvenheft/fonts/` | Oswald, Barlow Condensed, Inter, Caveat als WOFF2 (Latin + Latin Extended, z. B. „Modrić“, „Žalgiris“) samt OFL-Lizenzen. Google Fonts entfällt. |
| `web/kurvenheft/extract-art.py` | Skript, das die Motive aus den Referenzbildern schneidet und freistellt. Wird nicht ausgeliefert. |
| `pipeline/build-web.mjs` | Kopiert `web/kurvenheft` nach `dist/kurvenheft`, prüft den Platzhalter `/*__CORE__*/` und dass `SLF_CONFIG` vor dem Spielcode steht. |
| `app/scripts/build-www.mjs`, `app/package*.json` | Kopiert `dist/kurvenheft` nach `app/www`, prüft auf externe Schriften und fehlende Ressourcen. Die nicht mehr genutzten `@fontsource`-Pakete sind entfernt. |
| `test/e2e.py`, `test/e2e-online.py` | Neue Klickwege, Uhr über `data-seconds`, alle Werte jetzt mit Assertions (Exit-Code 1 bei Fehlern). |
| `test/checks.py` | Neu: Gerätegrößen, 200 %, lange Texte, sechs Personen, Gleichstand, reduzierte Bewegung, Dialoge, Offline-Ressourcen. |
| `test/shots.py` | Neu: Vergleichsbilder der vier Ansichten bei 390 × 844. |
| `test/dev-server.mjs` | Liefert `.webp` und `.txt` mit passendem Typ aus. |

Unverändert: `src/slf.js`, `src/search.js`, `api/`, Wikidata-Pipeline, Bundle-ID, URLs.

## Vergleich mit der Vorlage (390 × 844, links Vorlage, rechts Umsetzung)

![Start](vergleich-01-start.jpg)
![Spielbogen](vergleich-02-spielbogen.jpg)
![Kabine](vergleich-03-kabine.jpg)
![Auswertung](vergleich-04-auswertung.jpg)

Weitere Zustände: [Moduswahl](05-freunde.jpg), [Anpfiff](06-anpfiff.jpg), [Übergabe](07-uebergabe.jpg), [Codeformular](08-code.jpg), [Kabine als Gast](09-kabine-gast.jpg), [Auswertung ganz](04-auswertung-voll.jpg).

Bewusste Abweichungen von den Bildern:

* **Auswertung:** Unter der Tafel stehen „Gesamt“ und Tempo, darunter die Personenwahl („Bogen: Deko | Sam“) und der Schalter „Streichen“. Die rote Karte und „doch gelten lassen“ erscheinen erst nach dem Schalter, damit der eigene Bogen so ruhig bleibt wie in der Vorlage. „VAR“ steht immer direkt an unbekannten Antworten. Die Schlagzeile passt ihre Größe dem Ergebnis an („Auswärtssieg!“ ist länger als „Heimsieg!“).
* **Kabine:** Die Tribüne ist etwas niedriger als im Bild, damit „Anpfiff!“ bei 844 px ohne Scrollen sichtbar bleibt. Ohne zweite Person ist „Anpfiff!“ gestrichelt und deaktiviert.
* **Spielbogen:** Am gemeinsamen Handy steht der Name im Kopf („Deko · Runde 1“). Beim Schreiben gibt es keine Rückmeldung, was erkannt wurde (Update 2).
* **Start:** Die Datenzeile (`#dataBadge`) liegt unter dem Raumcode-Knopf und ist erst beim Scrollen sichtbar.
* Die Motive stammen aus den 1254-px-Referenzbildern. Auf 3×-Displays wirken sie etwas weich. Mit hochaufgelösten Originalen einfach `extract-art.py` neu laufen lassen.

## Prüfprotokoll

Umgebung: Linux-Container, Node 22, Playwright mit Chromium (headless), Python 3. Kein iPhone, kein Simulator, kein Xcode.

| Prüfung | Ergebnis |
| --- | --- |
| `node --test test/core.test.mjs` | bestanden (6/6) |
| `python3 test/e2e.py` (Server auf `dist/`, ohne `SLF_WEB`) | bestanden. Geprüft: Titel und h1 „NO LOOK“, Uhr startet bei 60 s, Fortschritt zählt ausgefüllte Felder, Enter wechselt das Feld, Bogen ist vor der Übergabe geleert, Schlagzeile im Duell, VAR-Ersatz durch die Gruppe, Stempel erst nach der Entscheidung, Streichen ändert die Tafel, Rücknahme stellt sie wieder her, Personenwechsel, Revanche übernimmt den Gesamtstand, X mit Rückfrage, Solo mit einer Person, Daily mit 120 s, Daily-Teilen ohne Antworten, gespeichertes Daily, keine Konsolenfehler |
| `python3 test/e2e-online.py` (zwei Browserprofile, `SLF_DEV=1 node test/dev-server.mjs 8790`) | bestanden. Verglichen: Code aus dem Einladungslink, Kabine mit Host (C) und Gast, Gast ohne Zeitwahl und Anpfiff, gleicher Buchstabe, Zeitwahl des Hosts, Abpfiff begrenzt auf 10 s, Warteansicht, keine fremden Antworten vor der Auswertung, gleiche Tafeln und Antworten auf beiden Geräten, dreistellige Punkte (101), Gast sieht „Warte auf Host…“, Streichen kommt bei beiden an, Punkte nach dem Streichen in Runde 2 übernommen |
| `python3 test/checks.py` auf `dist/` | bestanden: 320 × 568, 375 × 667, 430 × 932 und 200 % (als 195 × 422 bei 4×) ohne seitliches Überlaufen, Buchstabe und Uhr sichtbar, „Borussia Mönchengladbach“, „Modrić“ und langer Joker, Raumcode-Knopf bei 430 × 932 ohne Scrollen, Gleichstand „Remis!“, sechs Personen mit geteilten Plätzen (1, 1, 3, 3, 3, 3), reduzierte Bewegung ohne Animation, Fehlertext im Codeformular, Profilname |
| `(cd app && npm ci && npm run build)` | bestanden |
| `python3 test/checks.py` auf `app/www` mit gesperrtem Netz | bestanden: alle vier Schriften und alle Motive laden lokal, keine externen Anfragen beim Start |
| Vercel-Vorschau dieses Branches | teilweise: Build fertig, Raum-API antwortet über Redis (`{"seq":0,"events":[]}`), Druckmotive werden ausgeliefert. Eine komplette Online-Partie mit zwei echten Geräten auf der Vorschau ist nicht ausgeführt. Der lokale Arbeitsspeicher-Server belegt keinen Live-Betrieb. |
| iPhone, Xcode, TestFlight | nicht ausgeführt (kein Mac in dieser Umgebung). Ein erfolgreicher Web-Build belegt keinen Test auf dem Gerät. |
| Bildschirmtastatur | nicht ausgeführt. Chromium headless hat keine Bildschirmtastatur. Umgesetzt: Kopf schrumpft über `visualViewport`, Buchstabe und Uhr bleiben oben fixiert, Zeilen haben `scroll-margin`, Enter/„Weiter“ wechselt das Feld. |
| VoiceOver | nicht ausgeführt. Umgesetzt: Uhr mit `role="timer"` ohne Live-Ansage pro Sekunde, Ansage bei 60, 30 und 10 Sekunden, beschriftete Icons und Eingaben, Fehler als Text, native Dialoge mit Fokusfalle. |

## Lokal starten

```bash
node pipeline/build-data.mjs && node pipeline/build-web.mjs
python3 -m http.server 8765 --directory dist        # lokale Modi
# oder mit Online-Räumen:
SLF_WEB=1 node pipeline/build-web.mjs && SLF_DEV=1 node test/dev-server.mjs 8790
```

## Update 2: strengere Prüfung und Homescreen-App

* **Kein „erkannt“ mehr beim Schreiben.** Der Bogen verrät nicht, ob oder als was eine Eingabe erkannt wird.
* **Strengere Antwortprüfung** (`src/slf.js`, `score` und `judgeIn`): keine Wortanfänge mehr („Mü“, „Mes“, „Deutsch“), Personen nur über den Nachnamen oder Vor- und Nachnamen, Stadien nur mit allen unterscheidenden Namenswörtern und nie nur über einen Ort („München“, „Hamburg“, „Dortmund“ zählen nicht als Stadion), ein Vereinswort, das mehrere Vereine tragen, nur für den klar bekanntesten („München“ → Bayern, „Madrid“ → nichts), Tippfehler nur ein Zeichen ab sechs Buchstaben, kurze Eingaben nie für unbekannte Einträge. Zufallssilben, die gelten: Spieler 35 % → 10 %, Vereine 32 % → 4 %, Stadien 22 % → 1 %, Trainer 25 % → 3 %, Länder 2,5 % → 0 %. Die 400 bekanntesten Einträge je Spalte gelten mit vollem Namen weiterhin zu 100 %. Abgesichert in `test/judge.test.mjs`.
* **Homescreen-App (PWA):** Manifest, Icon (auch maskierbar), iOS-Startbilder für elf iPhone-Größen, Service Worker mit Offline-Cache (Seite, Motive, Schriften, Spieldaten), Installationshilfe in den Einstellungen und ein einmaliger Hinweis in Safari. Natives Verhalten: kein Gummiband-Scrollen, kein Doppeltipp-Zoom, keine Textauswahl auf Knöpfen, Druckzustand auf allen Tasten. Tastaturerkennung funktioniert in Safari, als Homescreen-App und in der iOS-App.
* **iOS-App:** helles Erscheinungsbild fest (`UIUserInterfaceStyle Light`), Papierfarbe als Hintergrund, die Homescreen-Teile werden aus dem App-Bundle entfernt. Icon und Name der App sind unverändert; `python3 web/kurvenheft/make-icons.py --app` und danach `npm run assets` im Ordner `app` setzt das NO-LOOK-Icon.

| Prüfung (Update 2) | Ergebnis |
| --- | --- |
| `node --test test/*.test.mjs` | bestanden (9/9, davon 3 mit echten Daten) |
| `test/e2e.py`, `test/e2e-online.py` | bestanden, zusätzlich: Bogen zeigt beim Schreiben keinen Erkennungshinweis |
| `test/checks.py` auf `dist/` | bestanden, zusätzlich: Manifest und Icons, Service Worker aktiv mit 29 Dateien im Cache, Neustart und Spiel ohne Netz |
| `test/checks.py` auf `app/www` | bestanden |
| Homescreen-App auf einem echten iPhone | nicht ausgeführt |

## Offene Punkte

* App-Name und Icon in iOS sind unverändert („SLF Fußball“, Bundle-ID `com.dekoryjallow.stadtlandfussball`). Ob der Homescreen-Name „NO LOOK“ heißen soll, ist eine eigene Entscheidung.
* Die zu großzügige Antwortprüfung bleibt wie vereinbart eine separate Aufgabe.
* Die Claude-Artifact-Version des Spiels ist nicht aktualisiert.
* Für die Release-Qualität der Motive: hochaufgelöste Einzelgrafiken statt der Ausschnitte aus den Referenzbildern.

## Startseite (Branch `landing-hallmark`)

- Gebaut nach dem Design-Skill Hallmark (github.com/nutlope/hallmark, SKILL.md v2.0.0) mit den NO-LOOK-Farben und -Schriften als festem System. Stempel, Selbstkritik und begründete Ausnahmen stehen oben in `web/landing/landing.css`. Hallmarks Skripte (theme.mjs, sloplint) liefen nicht, geprüft wurde per Playwright.
- `/` ist die Startseite (`web/landing/index.html`), das Spiel liegt unter `/spielen` (`dist/spielen.html`, Vercel-Rewrite). Die relativen Pfade im Spiel bleiben gleich.
- Einladungslinks `/?raum=CODE` und der Start vom Homescreen leiten sofort nach `/spielen` weiter. Das Manifest startet unter `spielen`, die Manifest-ID bleibt.
- Der Service Worker liefert beide Seiten offline: Navigation auf `/spielen` gibt `spielen.html`, alles andere `index.html`.
- Die Zahlen (Personen, Vereine, Stadien, Stand) setzt `pipeline/build-web.mjs` aus `dist/data.json` und `dist/data-more.json` ein.
- Bildschirmfotos in `web/landing/shots/` stammen aus `test/shots.py` (390 × 844, 2x). Neu erzeugen nach Designänderungen im Spiel.
- iOS-App: `app/scripts/build-www.mjs` nimmt jetzt `dist/spielen.html`, die App zeigt weiter direkt das Spiel.
- Vorschau: `docs/no-look/startseite-1440.jpg`, `docs/no-look/startseite-390-voll.jpg`.
