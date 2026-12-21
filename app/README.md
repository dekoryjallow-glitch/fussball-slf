# iOS-App: Stadt Land Fußball

Capacitor 8 (läuft mit Xcode 26), Swift Package Manager, iPhone, Hochformat. Spiel, 220.000 Personen und Schriften sind in der App: Sie läuft komplett offline.

- Bundle-ID: `com.dekoryjallow.stadtlandfussball` (änderbar, siehe unten)
- Name unter dem Icon: „SLF Fußball“ (in `ios/App/App/Info.plist`, `CFBundleDisplayName`)
- Extras: Haptik, iOS-Teilen-Menü für das Daily-Ergebnis, tägliche Erinnerung um 18 Uhr (Opt-in auf der Startseite)

## Erstes TestFlight-Build (ca. 30 Minuten)

Voraussetzungen auf dem Mac: Xcode 26, Node 20 oder neuer (`node -v`), Git.

### 1. Projekt holen und bauen

```bash
git clone https://github.com/dekoryjallow-glitch/fussball-slf.git
cd fussball-slf/app
npm install
npm run sync      # baut Spiel + Daten und kopiert alles ins iOS-Projekt
npm run open      # öffnet Xcode
```

Xcode lädt beim ersten Öffnen die Swift-Pakete. Kurz warten, bis oben „Ready“ steht.

### 2. Signieren

1. Links auf **App** (blaues Projekt-Icon) klicken, dann Target **App** › Reiter **Signing & Capabilities**.
2. **Automatically manage signing** anhaken, bei **Team** deinen Developer-Account wählen.
3. Meldet Xcode, die Bundle-ID sei vergeben: unter **Bundle Identifier** eine eigene eintragen (z. B. `de.deinname.stadtlandfussball`) und dieselbe in `app/capacitor.config.json` bei `appId` setzen.

Testlauf: iPhone per Kabel anschließen (oder Simulator wählen) und oben auf ▶︎ drücken.

### 3. App in App Store Connect anlegen

[appstoreconnect.apple.com](https://appstoreconnect.apple.com) › **Apps** › **+** › **Neue App**:
- Plattform iOS, Name „Stadt Land Fußball“ (falls vergeben: Variante wählen), Primärsprache Deutsch
- Bundle-ID: die aus Schritt 2 (erscheint in der Liste, nachdem Xcode einmal signiert hat)
- SKU: z. B. `slf-001`

### 4. Hochladen

1. In Xcode oben als Ziel **Any iOS Device (arm64)** wählen.
2. Menü **Product › Archive**. Danach öffnet sich der Organizer.
3. **Distribute App** › **App Store Connect** › **Upload** › durchklicken.

Nach 10 bis 30 Minuten Verarbeitung erscheint der Build in App Store Connect unter **TestFlight**. Die Frage nach Verschlüsselung ist bereits beantwortet (`ITSAppUsesNonExemptEncryption = false`).

### 5. Tester einladen

- **Intern (sofort):** TestFlight › Interne Tests › Gruppe anlegen, Personen hinzufügen. Sie müssen Nutzer in deinem App-Store-Connect-Team sein. Sie installieren über die TestFlight-App.
- **Extern (Freunde, öffentlicher Link):** Externe Gruppe anlegen, Build hinzufügen, Beta-Infos ausfüllen (Beschreibung, Kontakt-Mail, Datenschutz-URL). Der erste Build geht durch Apples Beta-Prüfung, danach Link teilen.

## Nächste Builds

```bash
git pull              # holt auch die wöchentlich aktualisierten Daten
npm run sync
```

In Xcode unter **General › Identity › Build** die Zahl um 1 erhöhen, dann wieder **Product › Archive**. TestFlight-Builds laufen nach 90 Tagen ab.

## VAR in der App (optional)

Im Artifact prüft Claude unbekannte Antworten. In der App übernimmt das eine Supabase-Funktion mit OpenRouter (`supabase/functions/var`). Ohne sie entscheidet bei unbekannten Antworten die Runde.

```bash
# im Repo-Ordner, Supabase-CLI installiert und eingeloggt
supabase link --project-ref <dein-projekt>
supabase functions deploy var
supabase secrets set OPENROUTER_API_KEY=<dein-key> OPENROUTER_MODEL=<Modell von openrouter.ai/models, mit :online für Websuche>
```

Dann `app/slf.config.example.json` nach `app/slf.config.json` kopieren, URL und Anon-Key eintragen, `npm run sync`. Der OpenRouter-Key bleibt dabei nur in Supabase.

## Icon und Splash ändern

Bilder in `app/assets/` ersetzen (`icon-only.png` 1024 px, `splash.png` und `splash-dark.png` 2732 px), dann `npm run assets`.
