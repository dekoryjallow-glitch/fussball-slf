// Handverlesene Rätsel für „Wer war’s?“. Daraus baut pipeline/raten-build.mjs die Datei data/raten.json.
// Foto-Rätsel: [Stufe, Name wie in Wikidata, Verein als erster Hinweis, gesuchter Name (nur wenn nicht der Nachname)]
export const FOTO = [
  // Stufe 1: bekannt
  [1,'Franz Beckenbauer','FC Bayern München'],[1,'Gerd Müller','FC Bayern München'],[1,'Pelé','FC Santos'],[1,'Diego Maradona','SSC Neapel'],
  [1,'Johan Cruyff','Ajax Amsterdam'],[1,'Zinédine Zidane','Real Madrid'],[1,'Ronaldinho','FC Barcelona'],[1,'Oliver Kahn','FC Bayern München'],
  [1,'David Beckham','Manchester United'],[1,'Thierry Henry','FC Arsenal'],[1,'Lothar Matthäus','Inter Mailand'],[1,'Jürgen Klinsmann','VfB Stuttgart'],
  [1,'Rudi Völler','AS Rom'],[1,'Michael Ballack','FC Chelsea'],[1,'Uwe Seeler','Hamburger SV'],[1,'Eusébio','Benfica Lissabon'],
  [1,'Lew Jaschin','Dynamo Moskau'],[1,'Michel Platini','Juventus Turin'],[1,'Ruud Gullit','AC Mailand'],[1,'Marco van Basten','AC Mailand','van Basten'],
  [1,'Paolo Maldini','AC Mailand'],[1,'Roberto Baggio','Juventus Turin'],[1,'George Best','Manchester United'],[1,'Alfredo Di Stéfano','Real Madrid','Di Stéfano'],
  [1,'Ferenc Puskás','Real Madrid'],[1,'Bobby Charlton','Manchester United'],[1,'Karl-Heinz Rummenigge','FC Bayern München'],[1,'Miroslav Klose','Werder Bremen'],
  // Stufe 2: für Kenner
  [2,'Günter Netzer','Borussia Mönchengladbach'],[2,'Paul Breitner','FC Bayern München'],[2,'Sepp Maier','FC Bayern München'],[2,'Wolfgang Overath','1. FC Köln'],
  [2,'Berti Vogts','Borussia Mönchengladbach'],[2,'Fritz Walter','1. FC Kaiserslautern'],[2,'Helmut Rahn','Rot-Weiss Essen'],[2,'Felix Magath','Hamburger SV'],
  [2,'Horst Hrubesch','Hamburger SV'],[2,'Manfred Kaltz','Hamburger SV'],[2,'Kevin Keegan','FC Liverpool'],[2,'Kenny Dalglish','FC Liverpool'],
  [2,'Gordon Banks','Stoke City'],[2,'Bobby Moore','West Ham United'],[2,'Dino Zoff','Juventus Turin'],[2,'Paolo Rossi','Juventus Turin'],
  [2,'Johan Neeskens','Ajax Amsterdam'],[2,'Ruud Krol','Ajax Amsterdam'],[2,'Just Fontaine','Stade Reims'],[2,'Raymond Kopa','Stade Reims'],
  [2,'Garrincha','Botafogo FR'],[2,'Sócrates','Corinthians São Paulo'],[2,'Zico','Flamengo Rio de Janeiro'],[2,'Mario Kempes','FC Valencia'],
  [2,'Hugo Sánchez','Real Madrid'],[2,'Allan Simonsen','Borussia Mönchengladbach'],[2,'Jean-Marie Pfaff','FC Bayern München'],[2,'Andreas Brehme','Inter Mailand'],
  // Stufe 3: fast vergessen
  [3,'Stan Libuda','FC Schalke 04'],[3,'Siegfried Held','Borussia Dortmund'],[3,'Lothar Emmerich','Borussia Dortmund'],[3,'Hans Tilkowski','Borussia Dortmund'],
  [3,'Wolfgang Weber','1. FC Köln'],[3,'Willi Schulz','Hamburger SV'],[3,'Jürgen Grabowski','Eintracht Frankfurt'],[3,'Bernd Hölzenbein','Eintracht Frankfurt'],
  [3,'Rainer Bonhof','Borussia Mönchengladbach'],[3,'Herbert Wimmer','Borussia Mönchengladbach'],[3,'Georg Schwarzenbeck','FC Bayern München'],[3,'Klaus Fischer','FC Schalke 04'],
  [3,'Jürgen Sparwasser','1. FC Magdeburg'],[3,'Joachim Streich','1. FC Magdeburg'],[3,'Peter Ducke','FC Carl Zeiss Jena'],[3,'Jürgen Croy','BSG Sachsenring Zwickau'],
  [3,'Horst Eckel','1. FC Kaiserslautern'],[3,'Toni Turek','Fortuna Düsseldorf'],[3,'Rob Rensenbrink','RSC Anderlecht'],[3,'Wim van Hanegem','Feyenoord Rotterdam','van Hanegem'],
  [3,'Coen Moulijn','Feyenoord Rotterdam'],[3,'Piet Keizer','Ajax Amsterdam'],[3,'Faas Wilkes','Inter Mailand'],[3,'Abe Lenstra','SC Heerenveen'],
  [3,'Gunnar Nordahl','AC Mailand'],[3,'Nils Liedholm','AC Mailand'],[3,'Josef Masopust','Dukla Prag'],[3,'Florian Albert','Ferencváros Budapest'],
];
// Vier Spuren: Flagge, Trikot (Farben, Muster, Nummer), Stadion, ein Moment.
// [Stufe, Name, Flagge, [Farbe, Zweitfarbe, Muster], Nummer, Stadion (Name in Wikidata), Jahr, Moment DE, Moment EN, gesuchter Name]
const W='#ffffff',R='#c8102e',B='#1f4ba5',K='#141414',Y='#f7d417',G='#0a7a3d',S='#7ab6e6';
export const SPUREN = [
  [1,'Gerd Müller','🇩🇪',[W,K,'plain'],13,'Olympiastadion München',1974,'Siegtor im WM-Finale','Winning goal in the World Cup final'],
  [1,'Diego Maradona','🇦🇷',[S,W,'stripes'],10,'Aztekenstadion',1986,'Die „Hand Gottes“','The “Hand of God”'],
  [1,'Pelé','🇧🇷',[Y,G,'plain'],10,'Maracanã',1970,'Dritter WM-Titel','Third World Cup title'],
  [1,'Johan Cruyff','🇳🇱',['#f36c21',W,'plain'],14,'Camp Nou',1974,'Eine Drehung wird berühmt','A turn becomes famous'],
  [1,'Zinédine Zidane','🇫🇷',[B,W,'plain'],10,'Stade de France',2006,'Kopfstoß im Finale','Headbutt in the final'],
  [1,'David Beckham','🏴󠁧󠁢󠁥󠁮󠁧󠁿',[R,W,'plain'],7,'Old Trafford',1999,'Zwei Ecken, ein Triple','Two corners, one treble'],
  [1,'Andreas Brehme','🇩🇪',[W,K,'plain'],3,'Olympiastadion Rom',1990,'Elfmeter zum WM-Titel','Penalty that won the World Cup'],
  [1,'Mario Götze','🇩🇪',[W,R,'plain'],19,'Maracanã',2014,'Tor in der 113. Minute','Goal in minute 113'],
  [1,'Ronaldo','🇧🇷',[Y,G,'plain'],9,'Nissan-Stadion',2002,'Zwei Tore im WM-Finale','Two goals in the World Cup final'],
  [1,'Franz Beckenbauer','🇩🇪',[R,W,'plain'],5,'Olympiastadion München',1974,'Libero und Kapitän hebt den Pokal','Sweeper and captain lifts the cup'],
  [2,'Marco van Basten','🇳🇱',['#f36c21',W,'plain'],12,'Olympiastadion München',1988,'Volley aus spitzem Winkel','Volley from an impossible angle','van Basten'],
  [2,'Geoff Hurst','🏴󠁧󠁢󠁥󠁮󠁧󠁿',[R,W,'plain'],10,'Wembley-Stadion',1966,'Drei Tore im WM-Finale','Hat-trick in the World Cup final'],
  [2,'Paolo Rossi','🇮🇹',[B,W,'plain'],20,'Bernabéu',1982,'WM-Torschützenkönig nach Sperre','Top scorer right after a ban'],
  [2,'Helmut Rahn','🇩🇪',[W,K,'plain'],12,'Stadion Wankdorf',1954,'Er müsste schießen …','The winning shot in the “Miracle of Bern”'],
  [2,'Oliver Bierhoff','🇩🇪',[W,K,'plain'],20,'Wembley-Stadion',1996,'Golden Goal','Golden goal'],
  [2,'Günter Netzer','🇩🇪',[W,G,'plain'],10,'Wembley-Stadion',1972,'Aus der Tiefe des Raumes','Out of the depth of space'],
  [2,'Roberto Baggio','🇮🇹',[B,W,'plain'],10,'Rose Bowl',1994,'Elfmeter übers Tor','Penalty over the bar'],
  [2,'Dennis Bergkamp','🇳🇱',['#f36c21',W,'plain'],8,'Stade Vélodrome',1998,'Annahme, Haken, Tor gegen Argentinien','Touch, turn, goal against Argentina'],
  [2,'Fabio Grosso','🇮🇹',[B,W,'plain'],3,'Olympiastadion Berlin',2006,'Der letzte Elfmeter im Finale','The last penalty of the final'],
  [2,'Angelos Charisteas','🇬🇷',[W,B,'plain'],9,'Estádio da Luz',2004,'Kopfball zur Sensation','A header for the upset'],
  [3,'Jürgen Sparwasser','🇩🇪',[B,W,'plain'],14,'Volksparkstadion',1974,'Deutschland gegen Deutschland','Germany against Germany'],
  [3,'Norbert Nigbur','🇩🇪',[B,W,'plain'],1,'Parkstadion',1972,'Pokalsieger im Tor von Schalke','Cup winner in goal for Schalke'],
  [3,'Lars Ricken','🇩🇪',[Y,K,'plain'],18,'Olympiastadion München',1997,'Lupfer mit dem ersten Ballkontakt','A lob with his first touch'],
  [3,'Alcides Ghiggia','🇺🇾',[S,K,'plain'],7,'Maracanã',1950,'Ein Tor lässt ein Land verstummen','A goal that silenced a country'],
  [3,'Antonín Panenka','🇨🇿',[R,W,'plain'],7,'Stadion Roter Stern',1976,'Ein frecher Elfmeter','A cheeky penalty'],
  [3,'Archie Gemmill','🏴󠁧󠁢󠁳󠁣󠁴󠁿',['#14284b',W,'plain'],15,'Estadio Malvinas Argentinas',1978,'Solo gegen die Niederlande','Solo run against the Netherlands'],
  [3,'Said al-Uwairan','🇸🇦',[W,G,'plain'],10,'RFK Stadium',1994,'70 Meter allein gegen Belgien','70 metres solo against Belgium'],
  [3,'Roger Milla','🇨🇲',[G,R,'plain'],9,'Stadio San Paolo',1990,'Tanz an der Eckfahne mit 38','Dancing at the corner flag at 38'],
  [3,'David Odonkor','🇩🇪',[W,K,'plain'],22,'Signal Iduna Park',2006,'Flanke in der Nachspielzeit','A cross in stoppage time'],
];
