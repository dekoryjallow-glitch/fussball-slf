# NO LOOK | Kurvenheft
Umsetzungsauftrag für Claude Code · 21.12.2026

## Setze NO LOOK im Kurvenheft-Stil um.

https://github.com/dekoryjallow-glitch/fussball-slf · Geprüfte Basis main, Commit 580630f0ccde147d731610a38989e19b8dfbef63.

Arbeite im bestehenden Repository. Lies zuerst die Projektvorgaben und öffne beide Bildpaare. Setze das Redesign direkt im Spiel um. Erhalte die funktionierenden Spielabläufe und liefere den getesteten Code mit mobilen Vergleichsbildern.

Der Name im Spiel lautet NO LOOK. Die Gestaltung folgt einem gedruckten Fußballheft der 1970er Jahre. Die gedruckten Elemente gehören dem Spiel. Die blauen handschriftlichen Einträge gehören den Spielern.

### Welche Vorlage gilt?

Nur die beiden Bildpaare in diesem Guide sind freigegeben. Übernimm ihre Motive, Proportionen und Materialwirkung. Verwirf die frühere Pixelwelt samt Möwe, das Augenlogo und die Flutlicht-Variante. Für Inhalte und Aktionen gilt die echte Spiellogik.

### Was soll sich ändern?

Gestalte Start, Kabine, Spielbogen und Auswertung samt Ladezustand, Übergabe, Warten, Regeln und VAR. Ersetze den sichtbaren Titel auch in Einladungen und Teilen-Texten. Bewahre Wertung, Daten, gespeicherte Spiele, URLs und die Identität der iOS-App.

### Wie sieht die Abgabe aus?

Vergleiche jede Ansicht mit der zugehörigen Bildhälfte. Korrigiere sichtbare Abweichungen. Nenne zum Schluss geänderte Dateien, Testbefunde und offene Punkte. Bewahre vorhandene Änderungen im Arbeitsbaum.

**WENN DIR DATEIEN FEHLEN**

Fehlt der Projektzugriff, frage nach dem Repository. Nutze die eingebetteten Vorlagen oder die Originalbilder aus dem ZIP. Setze unabhängig davon die funktionalen Komponenten um.

## Start und Spielbogen

![01   START links und 02   SPIELBOGEN rechts](referenzen/01-start-spielbogen.png)

### 01   Startseite

Das gedruckte Titelmotiv dominiert. Darunter folgen die grüne Hauptaktion, Daily und Solo nebeneinander und der Raumcode über die ganze Breite.

### 02   Spielbogen

Runde und Fortschritt stehen über dem Buchstaben und der Uhr. Sechs linierte Zeilen führen zum Abpfiff. Handschrift bleibt den Antworten vorbehalten.

## Kabine und Auswertung

![03   KABINE links und 04   AUSWERTUNG rechts](referenzen/02-kabine-auswertung.png)

### 03   Kabine

Die Fankurve sitzt über der perforierten Eintrittskarte. Danach folgen die Spielerliste, die Zeitauswahl für den Host und beide Aktionen.

### 04   Auswertung

Die Schlagzeile reagiert auf das Ergebnis. Die Tafel zeigt echte Punkte. Der eigene Bogen bleibt auf einen Blick lesbar. Alle anderen Antworten bleiben erreichbar.

## Papier, Druckfarbe und Kugelschreiber

| Rolle | Richtwert |
| --- | --- |
| Papier | #F8ECD0 |
| Druckgrün | #063820 |
| Rot | #BE2918 |
| Tinte | #152D79 |
| Linien | #D6C8A9 |

**HEIMSIEG!**  
Oswald Bold für Headlines und Ziffern. Für den Titel die originale Torwartgrafik mit Schriftzug verwenden.

**Mit Freunden spielen**  
Barlow Condensed Bold für Labels und Aktionen. Inter für Regeln, Hilfen und Statusmeldungen.

**Müller  ·  Modrić**  
Caveat Regular als Annäherung an die Handschrift. Echte Tastatureingabe mit sichtbarem Cursor und lesbaren Akzenten.

### Maße für 390 × 844 CSS-Pixel

Beginne mit 12 bis 16 px Seitenrand und einer maximalen Breite von 500 px. Plane 48 bis 56 px für die Kopfzeile, 60 bis 66 px je Antwortzeile und 60 bis 72 px für Hauptaktionen. Alle interaktiven Ziele sind mindestens 44 × 44 px groß.

### Schrift, Linien und Fokus

Nutze 28 bis 34 px für Antworten, 18 bis 21 px für Kategorien und 14 bis 16 px für Hinweise. Setze feine grüne Linien, eine rote Randlinie und eine rote Fokusfassung. Die Papierstruktur bleibt dezent. Gedruckte Piktogramme ersetzen Emojis.

### Bildmaterial präzise einsetzen

Nutze die Grafik oberhalb der Startbuttons und das Tribünenmotiv als eigene dekorative Flächen. Baue Code, Uhr, Spieler, Ergebnisse und Buttons in HTML und CSS. Verwende keine vollständigen Bildschirmbilder mit unsichtbaren Klickflächen.

**OPTIONALES STARTPAKET**

Im ZIP liegen die zwei Originalbilder, lokale Schriften samt Lizenzen und CSS-Beispiele. Farbwerte, Schriften und Abstände sind Startwerte für den visuellen Abgleich.

## Was bei jedem Tippen passiert

### 01 · Start und Spielauswahl

„Mit Freunden spielen“ bietet die Wahl zwischen einem gemeinsamen Handy und einem Onlineraum. Lokal bleiben 2 bis 6 Personen, Namen und Zeitwahl verfügbar. Solo startet mit einer Person. Daily bleibt bei 120 Sekunden und zeigt ein bereits gespeichertes Ergebnis.

### 02 · Einladung und Kabine

„Raumcode eingeben“ öffnet Name und Code. Ein Link mit ?raum=ABCD führt direkt hierhin. Zeige Host und anwesende Gäste. Nur der Host wählt 60, 90 oder 150 Sekunden und darf ab zwei Personen starten. Ohne Onlineverbindung bleiben lokale Modi erreichbar.

### 03 · Anpfiff und Übergabe

Stemple den Buchstaben kurz ein. Online bleibt der automatische Start erhalten. Am gemeinsamen Handy verschwinden alte Antworten vor der Übergabe. Der Nächste startet erst mit „Los geht’s“. Beim Daily und Solo bleibt der manuelle Start erhalten.

### 04 · Spielbogen und Tastatur

Zähle ausgefüllte Felder, nicht richtige Antworten. Zeige den echten Jokerhinweis. Bei geöffneter Tastatur schrumpft der Kopf, Buchstabe und Zeit bleiben sichtbar. Enter wechselt das Feld. Erkennungshinweise dürfen den Cursor und die aktive Zeile nicht verschieben.

### 05 · Abpfiff und Warten

Behalte die bestehende Zeitsteuerung bei. Der erste Online-Abpfiff begrenzt die Restzeit der anderen auf höchstens zehn Sekunden. Zeige nach Abgabe, wer noch schreibt. Verhindere doppelte Abgaben. Keine fremden Antworten vor der Auswertung.

### 06 · Auswertung und nächste Runde

Bei zwei Personen steht der Rundenvergleich oben. Ab drei Personen zeige eine Rangliste. Trenne Rundenpunkte und Gesamtstand. Pro Kategorie bleiben alle Einträge, Boni, „VAR prüfen“, Streichen und Rücknahme erreichbar. Aktualisiere das Ergebnis nach jeder Entscheidung.

**BEISPIELWERTE BLEIBEN BEISPIELE**

Deko, Sam, M7K2, 85 und 70 kommen aus dem Entwurf. Nutze aktuelle Daten. Der Haken steht für Anwesenheit. Ein eigener Bereit-Status ist im Raumprotokoll nicht vorgesehen.

## Wo Claude den Code anpasst

### 01 · web/template.html   /   Layout und Navigation

Passe Markup, Styles und die dynamischen Ansichten an. Behalte show(), die IDs der Abschnitte und die Handler. Ergänze die Moduswahl und das Codeformular als zugängliche Dialoge. Das Zahnrad öffnet Regeln und verfügbare Optionen. Bewahre #dataBadge.

### 02 · startSheet(), recognise(), tick() und finishSheet()

Behalte #sForm, #f0 bis #f5 und #r0 bis #r5. Leite Fortschritt aus den aktuellen Eingaben ab. Nutze für die Klappuhr dieselbe Zeitquelle wie tick(). Behalte die Sekunden maschinenlesbar, zum Beispiel als data-seconds. Aktualisiere nur geänderte Ziffern.

### 03 · renderLobby(), initOnline() und showResults()

Bewahre #onCode, #btnJoin, #lPlayers, #btnKick, #rBoard, #btnNext sowie data-var und data-ovr. Binde den eigenen Onlinebogen an G.cur. Lokal muss sich die angezeigte Person wechseln lassen. Escaping für Namen, Antworten und VAR-Texte beibehalten.

### 04 · pipeline/build-web.mjs und app/scripts/build-www.mjs

Bearbeite die Quellen. Der Web-Build erzeugt dist/index.html. Kopiere neue Ressourcen nach dist und beim iOS-Build weiter nach app/www. Nutze relative Pfade. Erhalte den Platzhalter `/*__CORE__*/` und prüfe die SLF_CONFIG-Injektion vor dem Start des Spiels.

### 05 · Markenwechsel und lokale Daten

Passe sichtbare Texte einschließlich Seitentitel, Ladebildschirm, Einladungen, Daily und Benachrichtigungen an. Behalte slf.-Speicherschlüssel, den slf-Seed, window.__slf, Raumlinks, Bundle-ID und API-Verträge. Keine globale Ersetzung von „slf“.

### 06 · Spielregeln und Tests

Lass src/slf.js, src/search.js, api/ und die Wikidata-Pipeline funktional unverändert. Die bekannte zu großzügige Antwortprüfung bleibt eine separate Aufgabe. Passe test/e2e.py und test/e2e-online.py an neue Klickwege und die Uhr an. Erhalte die Prüftiefe.

**RUNDENWECHSEL UND TEILEN**

„Revanche!“ führt wie bisher in die nächste Runde mit Gesamtstand. Gäste sehen „Warte auf Host…“. Ergebnis teilen nutzt die echte Auswertung. Beim Daily bleiben die Antworten verborgen.

## Prüfen, vergleichen und übergeben

### Build und Tests im Projektstamm

Starte die Server in getrennten Terminals. Führe erst den lokalen Test aus, beende den statischen Server und baue anschließend die Onlineversion. Nutze die bestehenden Projektdaten, Node und Playwright mit Chromium.

```bash
node --test test/core.test.mjs
node pipeline/build-data.mjs && node pipeline/build-web.mjs
python3 -m http.server 8765 --directory dist
python3 test/e2e.py

SLF_WEB=1 node pipeline/build-web.mjs
SLF_DEV=1 node test/dev-server.mjs 8790
python3 test/e2e-online.py

(cd app && npm ci && npm run build)
```

### 01 · Vergleiche vier Ansichten bei 390 × 844 px

Zeige jeweils Vorlage und Screenshot. Prüfe Titelgröße, Torwart, Linienraster, blaue Handschrift, Zeit und Rangfolge der Buttons. Start und Spielbogen sollen bei normaler Schrift ohne Tastatur bis zur Hauptaktion auf einen Bildschirm passen.

### 02 · Prüfe kleine Geräte und lange Texte

Teste 320 × 568, 375 × 667 und 430 × 932 px sowie 200 % Textgröße. Bei Platzmangel vertikal scrollen. Teste „Borussia Mönchengladbach“, „Modrić“, einen langen Joker, offene Tastatur und den unteren iPhone-Sicherheitsbereich.

### 03 · Prüfe Funktionen und Sonderfälle

Spiele Solo, Daily, lokal zu zweit und online mit zwei Browserprofilen. Prüfe Einladung, Gästeansicht, Abpfiff, Punktegleichstand, sechs Personen, dreistellige Punkte, fehlenden VAR, Korrektur und die nächste Runde. Teste offline geladene iOS-Ressourcen separat.

### 04 · Prüfe Barrierefreiheit und Bewegung

Beschrifte Icons und Eingaben. Zeige Fehler als Text. Prüfe Fokus und Timer mit Screenreader. Bei prefers-reduced-motion entfallen Animationen für Klappen, Stempel und Seitenwechsel.

**ABSCHLUSS**

Dokumentiere tatsächliche Testresultate. Lokaler Arbeitsspeicher bestätigt keinen Live-Betrieb mit Redis. Ein erfolgreicher Web-Build belegt keinen Test auf einem iPhone.


## Ergänzende Hinweise für Claude Code

### Dateien im entpackten Paket

| Pfad | Verwendung |
| --- | --- |
| `referenzen/01-start-spielbogen.png` | Links Titelmotiv und Menü, rechts laufende Runde. |
| `referenzen/02-kabine-auswertung.png` | Links Tribüne und Ticket, rechts Zeitung und Wertung. |
| `starter/kurvenheft.css` | Grundlage für Farben, Fokus, Typografie, Zettel und einzelne Ziffern. Aktiviere die Klasse `nl` am Body. |
| `starter/motive.css` | Hintergrundpositionen der Druckmotive aus den PNGs für eine erste Umsetzung. |
| `starter/fonts/` | Lokale Schriften mit Lizenztexten. Pfade relativ zur CSS-Datei erhalten. |

Die CSS-Dateien sind ein Ausgangspunkt. Passe die bestehenden Komponenten an und ergänze fehlende Zustände. Lege die benötigten Ressourcen z. B. unter `web/kurvenheft/` ab und erhalte die relative Ordnerstruktur beim Kopieren in die Builds. Binde die Stile nach den vorhandenen Regeln ein oder führe die Regeln zusammen. Vermeide doppelte Downloads der vorhandenen Inter- und Caveat-Schriften. Erhalte die Lizenzen bei der Auslieferung.

### Detailregie

* Der Heftumschlag ist eine zusammenhängende Illustration. Behalte das Größenverhältnis bei. Verwende ein semantisches h1 mit zugänglichem Namen NO LOOK. Avatar und Name sind lokal, ohne neuen Login. In einer schmalen Ansicht verkürzt sich zuerst der freie Raum um die Illustration.
* Die Uhr zeigt bei 150 Sekunden `02:30`, bei 42 Sekunden `00:42` und am Ende `00:00`. Klappe nur die wechselnden Ziffern um, etwa 140 ms. Lies die Restzeit aus dem bestehenden Countdown. Ein Screenreader soll beim Tippen nicht jede Sekunde unterbrechen.
* Ungültiges mit rotem Strich und begründetem Status markieren. Den eingegebenen Text lesbar lassen. Ein VAR-Stempel erscheint erst nach der Entscheidung, auch bei einer manuellen Prüfung. Bei Ausfall die vorhandene manuelle Entscheidung erhalten. Den Seltenheitsbonus neben dem Grundwert erklären.
* Beim Seitenwechsel kann der Papierbogen in etwa 180 ms ausblenden. Verzögere die Eingabe und den Timer nie für die Animation. Vermeide automatisch abgespielte Sounds.
* Im Duell darf die Schlagzeile „Heimsieg!“ nur bei eindeutigem Sieg des Hosts erscheinen. Nutze andernfalls „Auswärtssieg!“, „Remis!“ oder eine neutrale Überschrift wie „Rundenbericht“. Nach einer Korrektur neu berechnen. Bei Gleichstand keine erfundene Platzierung.
* Einladungslink, Code kopieren und Ergebnis teilen sind drei verschiedene Aktionen. Für neue Teilen-Aktionen biete Browser- oder natives Teilen mit Kopieralternative. Eine Absage im Teilen-Menü führt zurück zum Spiel. Veröffentliche nichts automatisch.
* Beim Wechsel eines Geräts in den Hintergrund muss die bestehende Zeitberechnung erhalten bleiben. Prüfe mit der Bildschirmtastatur, dass die aktuelle Zeile, die Tastaturaktion „Weiter“ und Abpfiff erreichbar sind.
* Das Schließen der Kabine nutzt die bestehende Aktion „Verlassen“. Ein X während der laufenden Runde braucht eine verständliche Rückfrage und muss Timer und Raumzustand sauber behandeln. Ändere das Onlineprotokoll dafür nicht.

### Prüfprotokoll

Gib für jede Prüfung „bestanden“, „fehlgeschlagen“ oder „nicht ausgeführt“ mit Grund an. Lege Screenshots aller vier Ansichten ab. Zeige zusätzlich eine Aufnahme mit offener Tastatur, sofern ein echtes Gerät oder ein geeigneter Simulator verfügbar ist. Vergleiche bei zwei Browserprofilen den Buchstaben, die übermittelten Antworten, den veränderten Spielstand nach dem Streichen und die Punktübernahme in Runde zwei. Die vorhandenen Browserskripte geben teils nur Werte aus. Vergleiche die Werte ausdrücklich oder ergänze Assertions.

Nenne am Ende den lokalen Startbefehl und die tatsächlich getestete Umgebung. Live-Deployment und Veröffentlichung sind ein eigener Schritt.
