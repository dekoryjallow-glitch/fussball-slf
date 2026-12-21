// Das Aufwärmquiz hat eigene Fragen. Für die vollständigen Partien gilt die Spiellogik der App.
const questions = [
  ['Ein Stadion mit M?', ['Camp Nou', 'Mestalla', 'Anfield'], 1, 'Mestalla ist das gesuchte Stadion. Bei Stadien zählt ein Namenswort.'],
  ['FC Bayern München bei F?', ['Zählt', 'Zählt nicht'], 1, 'FC ist ein Kürzel. Du kannst den Verein bei B oder M eintragen.'],
  ['Pelé bei P?', ['Zählt', 'Zählt nicht'], 0, 'Ein Künstlername wie Pelé zählt genauso wie ein Nachname.'],
  ['Ein Trainer mit G?', ['Gareth Southgate', 'Carlo Ancelotti', 'Pep Guardiola'], 2, 'Guardiola zählt. Der Vorname Gareth bringt dir bei G keinen Punkt.'],
  ['Beide tippen Messi. Wie viele Punkte vor dem Bonus?', ['Je 5', 'Je 10', 'Je 20'], 0, 'Bei derselben richtigen Antwort gibt es jeweils fünf Grundpunkte.']
];
const find = id => document.getElementById(id);
let index = 0, hits = 0, locked = false;
function showQuestion(focus = false) {
  const [title, options] = questions[index];
  locked = false;
  find('warmTitle').textContent = title;
  find('tally').textContent = 'Zum Aufwärmen';
  find('qno').textContent = 'Frage ' + (index + 1) + ' von ' + questions.length;
  find('points').textContent = hits + ' Treffer';
  find('verdict').textContent = '';
  find('next').hidden = true;
  find('options').replaceChildren(...options.map((label, i) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.addEventListener('click', () => answer(i));
    return button;
  }));
  if (focus) find('options').firstElementChild.focus({preventScroll:true});
}
function answer(choice) {
  if (locked) return;
  locked = true;
  const [,options,correct,note] = questions[index];
  const hit = choice === correct;
  if (hit) hits++;
  const last = index === questions.length - 1;
  Array.from(find('options').children).forEach((btn, i) => {
    btn.setAttribute('aria-disabled','true');
    btn.tabIndex = -1;
    if (i === correct) btn.className = 'right';
    else if (choice === i) btn.className = 'wrong';
  });
  find('points').textContent = hits + ' Treffer';
  find('tally').textContent = last ? hits + ' von 5 richtig!' : hit ? 'Treffer!' : 'Knapp daneben!';
  find('verdict').textContent = (hit ? 'Richtig! ' : 'Richtig ist „' + options[correct] + '“. ') + note;
  find('next').textContent = last ? 'Noch mal testen' : 'Nächste Frage';
  find('next').hidden = false;
  if (last) {
    const game = document.createElement('a');
    game.className = 'cta'; game.href = '../'; game.textContent = 'Jetzt spielen';
    find('verdict').append(game);
  }
  if (document.activeElement?.matches('#options button:focus-visible')) find('next').focus({preventScroll:true});
}
find('next').onclick = () => {
  index = (index + 1) % questions.length;
  if (!index) hits = 0;
  showQuestion(true);
};
showQuestion();
