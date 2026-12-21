// Speicher für Online-Räume: Upstash Redis (über den Vercel Marketplace) oder, nur lokal zum Testen, im Arbeitsspeicher.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TTL = 6 * 3600; // Räume verschwinden nach 6 Stunden ohne Aktivität
const KEEP = 300;      // pro Raum nur die letzten Ereignisse behalten

async function pipeline(cmds) {
  const res = await fetch(`${URL_}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds)
  });
  if (!res.ok) throw new Error('redis ' + res.status);
  const out = await res.json();
  const err = out.find(x => x.error);
  if (err) throw new Error(err.error);
  return out.map(x => x.result);
}

const upstash = {
  async append(room, make) {
    const [seq] = await pipeline([['INCR', `slf:${room}:seq`]]);
    await pipeline([
      ['ZADD', `slf:${room}`, seq, JSON.stringify(make(seq))],
      ['ZREMRANGEBYRANK', `slf:${room}`, 0, -(KEEP + 1)],
      ['EXPIRE', `slf:${room}`, TTL],
      ['EXPIRE', `slf:${room}:seq`, TTL]
    ]);
    return seq;
  },
  async since(room, after) {
    if (after < 0) {
      const [seq] = await pipeline([['GET', `slf:${room}:seq`]]);
      return { seq: Number(seq) || 0, events: [] };
    }
    const [items] = await pipeline([['ZRANGEBYSCORE', `slf:${room}`, `(${after}`, '+inf', 'LIMIT', 0, 100]]);
    return { events: (items || []).map(s => JSON.parse(s)) };
  }
};

const mem = new Map();
const memory = {
  async append(room, make) {
    const r = mem.get(room) || { seq: 0, list: [] };
    r.seq++; r.list.push(make(r.seq)); if (r.list.length > KEEP) r.list.shift();
    mem.set(room, r);
    return r.seq;
  },
  async since(room, after) {
    const r = mem.get(room) || { seq: 0, list: [] };
    if (after < 0) return { seq: r.seq, events: [] };
    return { events: r.list.filter(e => e.s > after).slice(0, 100) };
  }
};

export const store = URL_ && TOKEN ? upstash : process.env.SLF_DEV ? memory : null;
