// Sprachen: Deutsch steht direkt im Code, Englisch kommt aus dieser Tabelle (Schlüssel = deutscher Text).
// Fehlt ein Eintrag, bleibt der deutsche Text stehen. Platzhalter: {n}, {name} …
export let LANG = 'de';
export function setLang(l) { LANG = l === 'en' ? 'en' : 'de'; }
export function T(de, vars) {
  const s = LANG === 'en' && Object.hasOwn(EN, de) ? EN[de] : de;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
}

export const EN = {
  // Laden und Start
  'Lade Fußball-Datenbank…': 'Loading football database…',
  'Lade Fußball-Datenbank… {mb} MB': 'Loading football database… {mb} MB',
  'Baue Index…': 'Building index…',
  'Daten konnten nicht geladen werden ({e}). Prüfe die Verbindung und lade neu.': 'Could not load data ({e}). Check your connection and reload.',
  'Name und Bild ändern': 'Change name and picture',
  'Spieler': 'Player',
  'Einstellungen und Regeln': 'Settings and rules',
  'So geht’s': 'How to play',
  'Beispiel mit dem Buchstaben K: Spieler Klose, Verein Köln, Trainer Klopp, Land Kroatien': 'Example with the letter K: player Klose, club Köln, manager Klopp, country Kenya',
  'Verein': 'Club',
  'Trainer': 'Manager',
  'Land': 'Country',
  'Stadion': 'Stadium',
  'Kroatien': 'Kenya',
  'Ein Buchstabe wird gezogen.': 'A letter is drawn.',
  'Füll jede Spalte, bevor die Zeit abläuft.': 'Fill every column before time runs out.',
  'Abpfiff! Seltene Antworten bringen mehr Punkte.': 'Full time! Rare answers score more.',
  'Mit Freunden spielen': 'Play with friends',
  'Elfmeterschießen': 'Penalty shootout',
  'Meine Liga': 'My league',
  'Rechtliches': 'Legal',
  'Impressum': 'Legal notice',
  'Datenschutz': 'Privacy',
  'Raumcode': 'Room code',
  'Rangliste': 'Leaderboard',
  'gespielt': 'played',
  '✓ {n} Tage': '✓ {n} days',
  'Serie: {n}': 'Streak: {n}',
  'Daily: heute schon gespielt, Ergebnis ansehen': 'Daily: already played today, view result',
  'Daily: heutige Runde, gleicher Buchstabe für alle': 'Daily: today’s round, same letter for everyone',

  // Elfmeterschießen
  'Elfmeterschießen beenden': 'Leave penalty shootout',
  'Elfmeter: tippe oder wische ins Tor': 'Penalty: tap or swipe into the goal',
  'Revanche!': 'Rematch!',
  'Du': 'You',
  'Gegner': 'Rival',
  'Gewonnen!': 'You win!',
  'Verloren!': 'You lose!',
  'Stechen: ': 'Sudden death: ',
  'Du schießt': 'You shoot',
  'Du bist im Tor': 'You’re in goal',
  'Siege {w} · Niederlagen {l}': 'Wins {w} · Losses {l}',
  'Tipp ins Tor oder wisch den Ball': 'Tap the goal or swipe the ball',
  'Er läuft an … tipp dahin, wo du hinspringen willst': 'Here he comes … tap where you want to dive',
  'Spring!': 'Dive!',
  'TOR!': 'GOAL!',
  'GEHALTEN!': 'SAVED!',
  'ALUMINIUM!': 'WOODWORK!',
  'DANEBEN!': 'WIDE!',

  // Kabine, Warten, Runde
  'Kabine': 'Locker room',
  'Kabine verlassen': 'Leave locker room',
  'Code kopieren': 'Copy code',
  'Anwesend': 'Present',
  'Zeit pro Runde': 'Time per round',
  'Freunde einladen': 'Invite friends',
  'Anpfiff!': 'Kick off!',
  'Runde': 'Round',
  'Runde {n}': 'Round {n}',
  'Abgegeben!': 'Handed in!',
  'Warte auf die anderen…': 'Waiting for the others…',
  'Eine Person schreibt noch…': 'One person is still writing…',
  '{n} Personen schreiben noch…': '{n} people are still writing…',
  'fertig': 'done',
  'schreibt noch': 'still writing',
  'du': 'you',
  'Runde abbrechen': 'Quit round',
  'Spalten dieser Runde': 'Columns this round',
  'Los geht’s': 'Let’s go',
  'ausgefüllte Felder': 'filled fields',
  '{f} von {n} Feldern ausgefüllt': '{f} of {n} fields filled',
  'Buchstabe': 'Letter',
  'Buchstabe {l}': 'Letter {l}',
  'Restzeit': 'Time left',
  'Restzeit {m} Minuten {s} Sekunden': '{m} minutes {s} seconds left',
  'Noch {s} Sekunden': '{s} seconds left',
  '{name} schreibt': '{name} is writing',
  'Alles mit {l}': 'Everything with {l}',
  'mit {l}': 'with {l}',
  'Abpfiff!': 'Full time!',
  'Gleich geht’s los. Alle schreiben gleichzeitig.': 'Get ready. Everyone writes at once.',
  '{name} ist dran. Die anderen schauen weg.': '{name} is up. Everyone else, look away.',
  'Daily vom {d}': 'Daily, {d}',
  'Neue Runde': 'New round',
  'Handy an {name} weitergeben. Nicht spicken!': 'Pass the phone to {name}. No peeking!',
  'Keine passende Runde gefunden.': 'No suitable round found.',
  'Nachname': 'surname',
  'ein Namenswort': 'one word of the name',
  'mit Nationalteam': 'with a national team',
  'Verlassen': 'Leave',
  'Raum verlassen?': 'Leave room?',
  'Du verlässt die Kabine. Die anderen spielen ohne dich weiter.': 'You’re leaving the locker room. The others play on without you.',
  'Runde verlassen?': 'Leave round?',
  'Du verlässt den Raum. Deine Antworten dieser Runde werden nicht abgegeben.': 'You’re leaving the room. Your answers for this round won’t be handed in.',
  'Raum verlassen': 'Leave room',
  'Runde abbrechen?': 'Quit round?',
  'Die Daily-Uhr läuft weiter. Du kannst nur mit der restlichen Zeit zurückkehren.': 'The Daily clock keeps running. You can only return with the time left.',
  'Die Runde endet ohne Wertung. Der Gesamtstand bleibt verloren.': 'The round ends without a score. The overall standing is lost.',
  'Abbrechen': 'Quit',
  'Weiterspielen': 'Keep playing',

  // Auswertung
  'Zum Menü': 'To the menu',
  'Rundenbericht': 'Match report',
  'Bogen von': 'Sheet of',
  'Ergebnis teilen': 'Share result',
  'Zur Rangliste': 'To the leaderboard',
  'gültig': 'valid',
  'VAR: gültig': 'VAR: valid',
  'falscher Buchstabe': 'wrong letter',
  'passt nicht zum Joker': 'doesn’t fit the joker',
  'nicht in der Datenbank': 'not in the database',
  'leer': 'empty',
  'schon in einer anderen Spalte genutzt': 'already used in another column',
  'VAR: ungültig': 'VAR: not valid',
  'von der Runde gestrichen': 'struck out by the group',
  'Nullnummer!': 'Blank sheet!',
  'Weltklasse!': 'World class!',
  'Starke Runde!': 'Great round!',
  'Remis!': 'Draw!',
  'Heimsieg!': 'Home win!',
  'Auswärtssieg!': 'Away win!',
  '{name} siegt!': '{name} wins!',
  'Gesamt {n}': 'Total {n}',
  'Tempo +{n}': 'Speed +{n}',
  'Platz {n}': 'Place {n}',
  'Runde +{n}': 'Round +{n}',
  'Tempo': 'Speed',
  'Punkte': 'Points',
  '{n} Punkte': '{n} points',
  'davon Tempo +{n}': 'incl. speed +{n}',
  'Bogen:': 'Sheet:',
  '(du)': '(you)',
  'Streichen': 'Strike',
  'Rote Karte streicht eine Antwort für die ganze Runde. Nochmal tippen nimmt es zurück.': 'A red card strikes an answer for the whole group. Tap again to undo.',
  'wie {names}': 'same as {names}',
  'VAR prüfen: {t}': 'VAR check: {t}',
  '{t} streichen': 'strike {t}',
  '{t} doch gelten lassen': 'let {t} count after all',
  'selten': 'rare',
  'Warte auf Host…': 'Waiting for host…',
  'Training: neue Runde': 'Practice: new round',
  'Nächste Runde': 'Next round',
  'Vorschau des geteilten Ergebnisses': 'Preview of the shared result',

  // Teilen
  '{title} · Daily {d}': '{title} · Daily {d}',
  '{n} Tage in Folge': '{n} days in a row',
  'Schlägst du das?': 'Can you beat that?',
  '(gesamt {n})': '(total {n})',
  'Revanche?': 'Rematch?',
  'Schaffst du mehr?': 'Can you do better?',
  'Zum Kopieren': 'Copy this',
  'Kopieren ist hier nicht erlaubt. Markiere den Text:': 'Copying isn’t allowed here. Select the text:',
  'Fertig': 'Done',
  'Ergebnis kopiert': 'Result copied',
  'Fußball-Stadt-Land-Fluss': 'The football word game',
  'DAILY': 'DAILY',
  'BUCHSTABE': 'LETTER',
  'PUNKTE': 'POINTS',
  'KOMM IN MEINE LIGA': 'JOIN MY LEAGUE',
  'Vorschau deines Bildes': 'Preview of your image',
  'Teilen': 'Share',
  'Text kopiert. Das Bild kannst du gedrückt halten und sichern.': 'Text copied. Press and hold the image to save it.',

  // VAR
  'VAR gerade nicht erreichbar. Versuch es später noch einmal.': 'VAR is unavailable right now. Try again later.',
  'Entscheidet selbst': 'You decide',
  '„{t}“ steht nicht in der Datenbank und der VAR ist nicht erreichbar. Gilt die Antwort für {c} mit {l}?': '“{t}” isn’t in the database and VAR is unavailable. Does it count for {c} with {l}?',
  'Gilt nicht': 'Doesn’t count',
  'Gilt': 'Counts',
  'von der Runde bestätigt': 'confirmed by the group',
  'von der Runde abgelehnt': 'rejected by the group',
  'VAR prüft…': 'VAR is checking…',
  '„{t}“ als {c} mit {l}': '“{t}” as {c} with {l}',

  // Regeln
  'Spielregeln': 'Rules',
  'Ablauf': 'How a round works',
  'Ein Buchstabe wird gezogen. Welche Spalten abgefragt werden, stellst du unter „Kategorien“ ein. Zu jeder Spalte schreibst du etwas, das mit diesem Buchstaben beginnt. Die Zeit läuft. Mit „Abpfiff!“ beendest du früher und bekommst 1 Punkt je 10 Sekunden Restzeit, wenn alle Felder ausgefüllt sind.': 'A letter is drawn. You choose the columns under “Categories”. For each column you write something starting with that letter. The clock is running. “Full time!” ends the round early and earns 1 point per 10 seconds left, if every field is filled.',
  'Welcher Buchstabe zählt': 'Which letter counts',
  'Spieler und Trainer: der Nachname oder Künstlername (Kaká, Pelé). Vereine und Stadien: jedes Namenswort außer Kürzeln wie FC, SV, AC und Wörtern wie Stadion oder Arena. FC Bayern München gilt für B und M, Allianz Arena für A. Länder: der Anfang des Namens. Es zählt der Name, den du hingeschrieben hast.': 'Players and managers: surname or stage name (Kaká, Neymar). Clubs and stadiums: any word of the name except abbreviations like FC, SV, AC and words like Stadium or Arena. FC Bayern München counts for B and M, Allianz Arena for A. Countries: the start of the name. What counts is the name you wrote.',
  'Joker': 'Joker',
  'Ein Spieler mit dem Buchstaben, der zusätzlich ein Kriterium erfüllt, z. B. „spielte für Ajax“. Dieselbe Person darf in einer Runde nicht zweimal punkten.': 'A player with the letter who also meets a condition, e.g. “played for Ajax”. The same person can’t score twice in one round.',
  'Allein: 10 je richtige Antwort. Zu mehreren: allein richtig 20, verschiedene richtige Antworten je 10, gleiche Antwort je 5. Dazu bis zu 10 Seltenheitspunkte: Je unbekannter (gemessen an Wikipedia-Sprachversionen), desto mehr.': 'Solo: 10 per correct answer. With others: 20 if you’re the only one correct, 10 each for different correct answers, 5 each for the same answer. Plus up to 10 rarity points: the less famous (measured by Wikipedia languages), the more.',
  'VAR und rote Karte': 'VAR and red card',
  'Steht eine Antwort nicht in der Datenbank, prüft der VAR sie auf Wunsch mit Websuche. Ist er nicht erreichbar, entscheidet ihr selbst. VAR-Antworten bekommen keinen Seltenheitsbonus. Zu mehreren kann die Runde jede Antwort mit der roten Karte streichen und das wieder zurücknehmen.': 'If an answer isn’t in the database, VAR can check it with a web search. If it’s unavailable, you decide. VAR answers get no rarity bonus. With several players, the group can strike any answer with the red card and undo it.',
  'Verstanden': 'Got it',

  // Zeiten
  'Zeit {t}': 'Time {t}',
  'Bestzeiten': 'Best times',
  'Ansehen': 'View',
  'Bestzeiten ansehen': 'See best times',
  'Bestzeiten zählen ohne leere Felder und ab {n} Treffern.': 'Best times count with no empty fields and at least {n} correct.',
  'Neue Bestzeit für {l}: {t} je Treffer': 'New best for {l}: {t} per correct answer',
  '{t} je Treffer. Bestzeit für {l}: {b}': '{t} per correct answer. Best for {l}: {b}',
  'Zeit je richtiger Antwort, pro Buchstabe deine schnellste Runde.': 'Time per correct answer, your fastest round for each letter.',
  'Gesamttempo (Buchstaben: {n})': 'Overall speed (letters: {n})',
  '{h} Treffer in {t}': '{h} correct in {t}',
  'Noch keine Bestzeit. Spiel eine Runde.': 'No best time yet. Play a round.',

  // Freunde, Online
  'Schließen': 'Close',
  'Spielart': 'Game mode',
  'Ein Handy': 'One phone',
  'Online-Raum': 'Online room',
  'Reihum an einem Handy. Wer etwas als Einziger richtig hat, bekommt 20 Punkte, gleiche Antworten nur 5.': 'Take turns on one phone. Being the only one correct earns 20 points, identical answers only 5.',
  'Personen': 'People',
  'Namen': 'Names',
  'Spieler {n}': 'Player {n}',
  'Name {n}': 'Name {n}',
  'Zeit pro Person': 'Time per person',
  'Jeder auf seinem eigenen Handy, gleichzeitig. Wer zuerst „Abpfiff!“ ruft, lässt allen noch 10 Sekunden. Mitspieler brauchen keine App, ein Browser reicht.': 'Everyone on their own phone at the same time. The first to call “Full time!” leaves 10 seconds for everyone. No app needed, a browser is enough.',
  'Dein Name': 'Your name',
  'Raum erstellen': 'Create room',
  'Ich habe einen Code': 'I have a code',
  'Raumcode eingeben': 'Enter room code',
  'Raumcode mit 4 Zeichen': '4-character room code',
  'Beitreten': 'Join',
  'Server noch nicht eingerichtet': 'server not set up yet',
  'zu viele Versuche, bitte kurz warten': 'too many attempts, please wait a moment',
  'Online-Modus ist hier nicht verfügbar': 'online mode isn’t available here',
  'Keine Verbindung: {e}': 'No connection: {e}',
  'Der Code hat 4 Zeichen.': 'The code has 4 characters.',
  'Raumcode {c}': 'Room code {c}',
  'anwesend': 'present',
  'Warte auf Mitspieler. Teile den Link oder nenne den Code.': 'Waiting for players. Share the link or tell them the code.',
  'Warte auf den Anpfiff des Hosts…': 'Waiting for the host to kick off…',
  'Bitte gib deinen Namen ein.': 'Please enter your name.',
  'Online geht nur in der Web-Version oder der App mit Verbindung.': 'Online only works in the web version or the app with a connection.',
  'Spiel mit mir {title}! Raumcode: {c}': 'Play {title} with me! Room code: {c}',
  'Einladung kopiert': 'Invite copied',
  'Code kopiert': 'Code copied',
  'Es fehlt noch jemand.': 'Someone is still missing.',
  'Runde läuft schon. Du bist ab der nächsten dabei.': 'Round already running. You’re in from the next one.',
  '{name} hat abgepfiffen': '{name} blew the whistle',
  'Abpfiff! Nur noch 1 Sekunde für alle': 'Full time! Only 1 second left for everyone',
  'Abpfiff! Nur noch {s} Sekunden für alle': 'Full time! Only {s} seconds left for everyone',
  'Online gegen Freunde geht in der Web-Version oder in der App mit Internet. Lokal kannst du trotzdem spielen.': 'Online play against friends works in the web version or the app with internet. You can still play locally.',

  // Liga
  'Diese Liga gibt es nicht.': 'This league doesn’t exist.',
  'Die Liga ist voll.': 'The league is full.',
  'Zu viele Versuche, bitte kurz warten.': 'Too many attempts, please wait a moment.',
  'Die Liga ist gerade nicht erreichbar.': 'The league is unavailable right now.',
  'Liga gründen und Freunde fordern': 'Start a league and challenge friends',
  'Liga: Platz {r} von {n}': 'League: place {r} of {n}',
  'Zur Liga': 'To the league',
  'Komm in meine NO LOOK Liga „{name}“. Jeden Tag ein Buchstabe, montags zählt alles neu.': 'Join my NO LOOK league “{name}”. A new letter every day, the table resets on Monday.',
  'diese Woche, nur Dailys': 'this week, Dailys only',
  'heute noch nicht gespielt': 'not played today',
  'heute {p}': 'today {p}',
  'Tag': 'day',
  'Tage': 'days',
  'Noch bist du allein. Lade jemanden ein.': 'You’re on your own so far. Invite someone.',
  'Liga verlassen': 'Leave league',
  'Liga verlassen?': 'Leave league?',
  'Deine Punkte verschwinden aus der Tabelle.': 'Your points disappear from the table.',
  'Lade Tabelle…': 'Loading table…',
  'Jeden Tag das Daily, die Punkte zählen für die Wochentabelle. Montags geht es von vorn los.': 'Play the Daily every day, points count towards the weekly table. It starts over on Monday.',
  'Neue Liga': 'New league',
  'z. B. Sonntagskicker': 'e.g. Sunday League',
  'Liga gründen': 'Start league',
  'Oder mit Code beitreten': 'Or join with a code',
  'Der Liga-Code hat 6 Zeichen.': 'The league code has 6 characters.',
  'Die Liga geht nur mit Verbindung zum Server.': 'The league needs a server connection.',
  'Du bist schon in einer Liga. Verlasse sie, um zu wechseln.': 'You’re already in a league. Leave it to switch.',
  'In der App öffnen': 'Open in the app',

  // Kategorien, Einstellungen, Installieren
  'Kategorien': 'Categories',
  'Kategorien: alle {n}': 'Categories: all {n}',
  'Kategorien: {n} von {all}': 'Categories: {n} of {all}',
  'Mindestens {n} Kategorien.': 'At least {n} categories.',
  'Tippe an, was abgefragt werden soll. Mindestens drei. Das Daily hat immer alle sechs, damit alle das Gleiche spielen.': 'Tap what you want to be asked. At least three. The Daily always has all six, so everyone plays the same.',
  'Einstellungen': 'Settings',
  'Dein Bild': 'Your picture',
  'Bild 1': 'Picture 1',
  'Bild 2': 'Picture 2',
  'Daily-Erinnerung um 18 Uhr': 'Daily reminder at 6 pm',
  'Aus': 'Off',
  'An': 'On',
  'Als App auf den Home-Bildschirm': 'Add as app to home screen',
  'Lesen': 'Read',
  'Melde dich in den iOS-Einstellungen bei Game Center an.': 'Sign in to Game Center in iOS Settings.',
  'Rangliste gerade nicht erreichbar.': 'Leaderboard unavailable right now.',
  'Mitteilungen sind in den iOS-Einstellungen aus.': 'Notifications are off in iOS Settings.',
  'Der neue Buchstabe ist da. Schaffst du heute alle sechs?': 'The new letter is here. Can you get all six today?',
  'Erinnerung konnte nicht gesetzt werden.': 'Could not set the reminder.',
  'Installieren': 'Install',
  'Als App speichern': 'Save as app',
  'So startet NO LOOK wie eine App: Vollbild, eigenes Icon, sofort da und auch ohne Netz spielbar (außer Online-Räume).': 'NO LOOK then starts like an app: full screen, its own icon, instant, and playable offline (except online rooms).',
  'iPhone und iPad (Safari)': 'iPhone and iPad (Safari)',
  '1. Unten auf das Teilen-Symbol tippen (Quadrat mit Pfeil nach oben).': '1. Tap the share icon at the bottom (square with an arrow).',
  '2. „Zum Home-Bildschirm“ wählen.': '2. Choose “Add to Home Screen”.',
  '3. Oben rechts „Hinzufügen“.': '3. Tap “Add” at the top right.',
  'Android (Chrome)': 'Android (Chrome)',
  'Menü ⋮ oben rechts, dann „App installieren“ oder „Zum Startbildschirm hinzufügen“.': 'Menu ⋮ at the top right, then “Install app” or “Add to Home screen”.',
  'Alles klar': 'OK',
  'NO LOOK als App auf den Home-Bildschirm': 'Add NO LOOK to your home screen',
  'Zeigen': 'Show',
  'Nicht mehr anzeigen': 'Don’t show again'
};

// Statische Texte im HTML übersetzen (Textknoten und Beschriftungen)
export function translateDom(root) {
  if (LANG !== 'en') return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const t = n.nodeValue.trim();
    if (t && Object.hasOwn(EN, t) && !n.parentElement.closest('script,style')) n.nodeValue = n.nodeValue.replace(t, () => EN[t]);
  }
  for (const a of ['aria-label', 'placeholder', 'alt']) for (const el of root.querySelectorAll(`[${a}]`)) { const v = el.getAttribute(a); if (Object.hasOwn(EN, v)) el.setAttribute(a, EN[v]); }
}

// Joker-Kriterium in der eingestellten Sprache (die Runde selbst trägt den deutschen Text, z. B. für den VAR)
export function jokerText(crit, D) {
  if (LANG !== 'en' || !crit) return crit?.label || '';
  const { kind, id } = crit;
  if (kind === 'club' && D.clubs[id]) return `played for ${D.clubs[id].name}`;
  if (kind === 'nation' && D.countries[id]) return `from ${D.countries[id].name}`;
  if (kind === 'playedIn' && D.countries[id]) return `played in ${D.countries[id].name}`;
  if (kind === 'pos') return { GK: 'goalkeeper', DF: 'defender', MF: 'midfielder', FW: 'forward' }[id] || crit.label;
  if (kind === 'decade') return `born in the ${id}s`;
  return crit.label;
}

// Ländernamen für Englisch: über die Ländercodes des Geräts, dazu die Fälle, die dort anders heißen.
// Der deutsche Name bleibt als Alias gültig und in c.de erhalten.
const COUNTRY_EN = { 'England': 'England', 'Schottland': 'Scotland', 'Wales': 'Wales', 'Nordirland': 'Northern Ireland', 'Türkei': 'Turkey', 'Elfenbeinküste': 'Ivory Coast', 'Demokratische Republik Kongo': 'DR Congo', 'Republik Kongo': 'Congo', 'Volksrepublik China': 'China', 'Republik Irland': 'Ireland', 'Tschechien': 'Czech Republic', 'Kap Verde': 'Cape Verde', 'Hongkong': 'Hong Kong', 'Palästina': 'Palestine', 'Bosnien und Herzegowina': 'Bosnia and Herzegovina', 'Myanmar': 'Myanmar', 'Belarus': 'Belarus', 'Vereinigtes Königreich': 'United Kingdom', 'Moldau': 'Moldova', 'Osttimor': 'East Timor', 'Naoero': 'Nauru' };
export function englishCountries(list) {
  const map = new Map(Object.entries(COUNTRY_EN));
  try {
    const de = new Intl.DisplayNames(['de'], { type: 'region', fallback: 'none' }), en = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
    for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b), x = de.of(code), y = en.of(code);
      if (x && y && !map.has(x)) map.set(x, y.replace(/ & /g, ' and '));
    }
  } catch (e) { /* alte Browser: deutsche Namen */ }
  for (const c of list) {
    const en = map.get(c.name);
    if (!en || en === c.name) continue;
    c.de = c.name; c.aliases = [c.name, ...(c.aliases || []).filter(x => x !== en)]; c.name = en;
  }
}
