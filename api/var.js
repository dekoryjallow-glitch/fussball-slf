// VAR: prüft Antworten, die nicht in der Datenbank stehen, per KI über das Vercel AI Gateway.
// Auf Vercel braucht es keinen eigenen Schlüssel (OIDC). Optional: AI_GATEWAY_API_KEY, VAR_MODEL.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const RULES = {
  player: 'ein Fußballspieler (aktiv oder ehemalig), dessen Nachname oder Künstlername mit dem Buchstaben beginnt',
  club: 'ein Fußballverein, bei dem ein Namenswort (nicht FC, SV, AC usw.) mit dem Buchstaben beginnt',
  stadium: 'ein Fußballstadion, bei dem ein Namenswort (nicht Stadion, Arena, Park usw.) mit dem Buchstaben beginnt',
  coach: 'ein Fußballtrainer (aktiv oder ehemalig), dessen Nachname mit dem Buchstaben beginnt',
  country: 'ein Land mit eigener Fußballnationalmannschaft, dessen Name mit dem Buchstaben beginnt',
  joker: 'ein Fußballspieler, dessen Nachname mit dem Buchstaben beginnt und der dieses Kriterium erfüllt: '
};

export function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

export async function POST(request) {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
  const letter = String(b.letter || '').toUpperCase().slice(0, 1);
  const column = String(b.column || '');
  const answer = String(b.answer || '').slice(0, 80).trim();
  const joker = String(b.joker || '').slice(0, 80);
  if (!/^[A-Z]$/.test(letter) || !RULES[column] || !answer) return json({ error: 'invalid input' }, 400);

  const token = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || request.headers.get('x-vercel-oidc-token');
  if (!token) return json({ error: 'not configured' }, 503);
  const prompt = `Du bist der Videoschiedsrichter in einem Stadt-Land-Fluss-Spiel über Fußball. Prüfe genau eine Antwort und sei streng, aber fair bei Tippfehlern.
Buchstabe: ${letter}
Gesucht: ${RULES[column]}${column === 'joker' ? joker : ''}
Antwort des Spielers: "${answer.replace(/"/g, "'")}"
Antworte nur mit JSON: {"valid": true|false, "recognized": "korrekter vollständiger Name oder leer", "reason": "ein kurzer deutscher Satz"}`;

  const res = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.VAR_MODEL || 'anthropic/claude-haiku-5.5', messages: [{ role: 'user', content: prompt }], max_tokens: 300, temperature: 0 })
  });
  if (!res.ok) return json({ error: 'gateway ' + res.status }, 502);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || '';
  const m = text.match(/\{[\s\S]*\}/);
  try {
    const out = JSON.parse(m ? m[0] : text);
    return json({ valid: !!out.valid, recognized: String(out.recognized || '').slice(0, 80), reason: String(out.reason || '').slice(0, 160) });
  } catch { return json({ error: 'unparseable' }, 502); }
}
