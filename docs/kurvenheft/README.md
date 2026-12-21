# NO LOOK im Kurvenheft

Die Aufnahmen zeigen das Spiel in Chromium mit einer Fenstergröße von 390 × 844 CSS-Pixeln. Sie stammen aus verschiedenen Testrunden. Im Spielbogen sind Buchstabe und Joker für den Vergleich mit dem Entwurf vorgegeben. Die Auswertung zeigt die komplette Seite nach einer Korrektur.

| Start | Kabine |
| --- | --- |
| ![Startseite mit Spielmodi](start.png) | ![Kabine mit zwei Personen](kabine.png) |
| **Spielbogen** | **Auswertung** |
| ![Spielbogen mit drei ausgefüllten Zeilen](spielbogen.png) | ![Punktestand und Antwortkorrektur](auswertung.png) |

## Was sich geändert hat

Die Druckmotive und Piktogramme stammen aus den beiden freigegebenen Kurvenheftvorlagen. Die Ausschnitte sind in `web/print/heft.css` definiert. Alle Aktionen, Spieler, Codes, Eingaben, Uhrzeiten und Wertungen entstehen im DOM. Die Spieloberfläche für Web und Capacitor liegt in `web/template.html`. Beide Builds kopieren die lokalen Schriften, Lizenzen und Motive aus `web/print/`.

## Prüfprotokoll

Getestet mit Node 24 und Playwright unter Linux. Die Onlineprobe nutzte den lokalen Entwicklungsserver mit zwei unabhängigen Browserprofilen.

| Prüfung | Ergebnis |
| --- | --- |
| Sechs Tests für Suche, Buchstaben, Joker und Punkte | Bestanden |
| Lokale Partie, Übergabe, manuelle VAR-Entscheidung, Streichen und gespeichertes Daily | Bestanden |
| Einladungslink, gemeinsamer Buchstabe, zehn Sekunden Restzeit, übermittelte Antworten, Korrektur auf beiden Geräten und Gesamtpunkte in Runde zwei | Bestanden |
| Solo mit 150 Sekunden, Abbruch, sechs lokale Personen und Wechsel des angezeigten Bogens | Bestanden |
| Start, Bogen und Rangliste bei 320, 375, 390 und 430 Pixeln Breite | Bestanden. Bei geringer Höhe kann man vertikal scrollen. |
| Sechs Felder mit langem Text bei simulierten 380 Pixeln sichtbarer Höhe | Bestanden. Aktives Feld und Abpfiff bleiben sichtbar. |
| Web-Build und lokales Capacitor-Webpaket mit eigenen Ressourcen und konfigurierten API-Adressen | Bestanden |
| Physische iOS-Tastaturansicht, Xcode und native Dialoge | Nicht ausgeführt. Kein Mac oder iPhone in der Testumgebung. |
| Produktives Redis und externer KI-Schiedsrichter | Nicht ausgeführt. Die Testpartien liefen lokal. |

## Lokal starten

Im Projektstamm mit installierten npm-Abhängigkeiten ausführen.

```bash
node pipeline/build-data.mjs
SLF_WEB=1 node pipeline/build-web.mjs
SLF_DEV=1 node test/dev-server.mjs 8790
```

[Spiel öffnen](http://localhost:8790/). Für die Onlineprobe zwei getrennte Browserprofile benutzen. Im zweiten Terminal können die folgenden Prüfungen laufen. Die Browsertests benötigen Python, Playwright und Chromium.

```bash
node --test test/core.test.mjs
python3 test/e2e-online.py
```

Für den lokalen Test ohne Onlineanbindung den ersten Server beenden, den Web-Build ohne SLF_WEB erzeugen und statisch ausliefern.

```bash
node pipeline/build-web.mjs
python3 -m http.server 8765 --directory dist
```

Dann im zweiten Terminal `python3 test/e2e.py` ausführen. Für das iOS-Webpaket im Verzeichnis `app/` nach der Installation der Abhängigkeiten `npm run build` aufrufen. Die [Anleitung für iOS](../../app/README.md) beschreibt den nächsten Schritt in Xcode.
