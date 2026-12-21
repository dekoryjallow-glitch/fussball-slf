// VAR für die App: prüft eine Antwort, die nicht in der Datenbank steht, per KI mit Websuche über OpenRouter.
// Der OpenRouter-Schlüssel liegt nur hier als Secret, nie in der App.
//
// Einrichten (einmalig, auf dem Mac im Repo-Ordner):
//   supabase functions deploy var
//   supabase secrets set OPENROUTER_API_KEY=... OPENROUTER_MODEL=<Modell von openrouter.ai/models, mit :online für Websuche>
// Danach in app/slf.config.json: { "varUrl": "https://<projekt>.supabase.co/functions/v1/var", "varKey": "<anon key>" }

const RULES: Record<string, string> = {
  player: 'ein Fußballspieler (aktiv oder ehemalig), dessen Nachname oder Künstlername mit dem Buchstaben beginnt',
  club: 'ein Fußballverein, bei dem ein Namenswort (nicht FC, SV, AC usw.) mit dem Buchstaben beginnt',
  stadium: 'ein Fußballstadion, bei dem ein Namenswort (nicht Stadion, Arena, Park usw.) mit dem Buchstaben beginnt',
  coach: 'ein Fußballtrainer (aktiv oder ehemalig), dessen Nachname mit dem Buchstaben beginnt',
  country: 'ein Land mit eigener Fußballnationalmannschaft, dessen Name mit dem Buchstaben beginnt',
  joker: 'ein Fußballspieler, dessen Nachname mit dem Buchstaben beginnt und der dieses Kriterium erfüllt: '
};

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  let body: { letter?: string; column?: string; joker?: string; answer?: string };
  try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
  const letter = String(body.letter || '').toUpperCase().slice(0, 1);
  const column = String(body.column || '');
  const answer = String(body.answer || '').slice(0, 80).trim();
  const joker = String(body.joker || '').slice(0, 80);
  if (!/^[A-Z]$/.test(letter) || !RULES[column] || !answer) return json({ error: 'invalid input' }, 400);

  const key = Deno.env.get('OPENROUTER_API_KEY');
  const model = Deno.env.get('OPENROUTER_MODEL');
  if (!key || !model) return json({ error: 'not configured' }, 503);

  const rule = RULES[column] + (column === 'joker' ? joker : '');
  const prompt = `Du bist der Videoschiedsrichter in einem Stadt-Land-Fluss-Spiel über Fußball. Prüfe genau eine Antwort und sei streng, aber fair bei Tippfehlern.
Buchstabe: ${letter}
Gesucht: ${rule}
Antwort des Spielers: "${answer.replace(/"/g, "'")}"
Antworte nur mit JSON: {"valid": true|false, "recognized": "korrekter vollständiger Name oder leer", "reason": "ein kurzer deutscher Satz"}`;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'X-Title': 'Stadt Land Fussball VAR' },
    body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 300, temperature: 0 })
  });
  if (!res.ok) return json({ error: 'upstream ' + res.status }, 502);
  const data = await res.json();
  const text: string = data?.choices?.[0]?.message?.content || '';
  const match = text.match(/\{[\s\S]*\}/);
  try {
    const out = JSON.parse(match ? match[0] : text);
    return json({ valid: !!out.valid, recognized: String(out.recognized || '').slice(0, 80), reason: String(out.reason || '').slice(0, 160) });
  } catch {
    return json({ error: 'unparseable' }, 502);
  }
});
