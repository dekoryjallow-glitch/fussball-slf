// Elfmeterschießen: du schießt und stehst abwechselnd im Tor. Läuft in Node (Tests, nur die Regeln) und im Browser.
// Koordinaten im Tor: x von -1 (linker Pfosten) bis 1 (rechter Pfosten), y von 0 (Rasen) bis 1 (Latte).

// Reichweite des Torwarts um seinen Sprungpunkt: breiter als hoch
function inReach(p, dive) {
  const dx = (p.x - dive.x) / 0.36, dy = (p.y - dive.y) / 0.42;
  return dx * dx + dy * dy <= 1;
}

// Wohin der Ball geht und was passiert. Schüsse nah ans Aluminium streuen: die Ecken sind stark, aber riskant.
export function judgeShot(aim, dive, rng) {
  const edge = Math.max(0, Math.abs(aim.x) - 0.6, aim.y - 0.55);
  const spread = 0.03 + edge * 0.35;
  const x = aim.x + (rng() - 0.5) * 2 * spread, y = Math.max(0, aim.y + (rng() - 0.5) * 2 * spread);
  const hit = { x, y };
  if (Math.abs(x) > 1.06 || y > 1.08) return { ...hit, result: 'wide' };
  if (Math.abs(x) > 0.97 || y > 0.96) return { ...hit, result: 'post' };
  return { ...hit, result: inReach(hit, dive) ? 'save' : 'goal' };
}

// Der Torwart rät eine Ecke und merkt sich ein wenig, wohin zuletzt geschossen wurde.
export function pickDive(history, rng) {
  if (history.length && rng() < 0.3) {
    const last = history[Math.floor(rng() * history.length)];
    return { x: Math.max(-0.8, Math.min(0.8, last.x * 0.85)), y: Math.min(0.75, last.y) };
  }
  const side = [-0.65, 0, 0.65][Math.floor(rng() * 3)];
  return { x: side, y: rng() < 0.6 ? 0.25 : 0.65 };
}

// Wohin der Gegner zielt: meist in eine Ecke, selten in die Mitte
export function pickShot(rng) {
  const x = rng() < 0.12 ? (rng() - 0.5) * 0.4 : (rng() < 0.5 ? -1 : 1) * (0.35 + rng() * 0.55);
  return { x, y: 0.12 + rng() * 0.68 };
}

// Stand im Elfmeterschießen. you/cpu: je Schuss true (Tor) oder false. Fünf Schüsse, danach einer nach dem anderen.
export function shootout(you, cpu) {
  const a = you.filter(Boolean).length, b = cpu.filter(Boolean).length;
  const extra = you.length > 5 || cpu.length > 5;
  const sudden = extra || (you.length === 5 && cpu.length === 5 && a === b);
  const over = extra ? you.length === cpu.length && a !== b : a > b + (5 - cpu.length) || b > a + (5 - you.length);
  return { you: a, cpu: b, over, won: over && a > b, sudden, next: over ? 'over' : you.length > cpu.length ? 'keep' : 'shoot' };
}

const GREEN = '#063820', RED = '#be2918', LINE = '#d6c8a9', CREAM = '#f8ecd0', SKIN = '#efcfa6';
// Der Torwart in zwei Haltungen (Höhe 100, Mitte bei 0): bereit und gestreckt. Dazwischen wird übergeblendet.
const READY = { head: [0, -36], sl: [-13, -22], sr: [13, -22], el: [-28, -12], er: [28, -12], hl: [-37, -27], hr: [37, -27], pl: [-8, 8], pr: [8, 8], kl: [-18, 26], kr: [18, 26], fl: [-18, 46], fr: [18, 46] };
const STRETCH = { head: [0, -27], sl: [-11, -17], sr: [11, -17], el: [-15, -34], er: [15, -34], hl: [-9, -51], hr: [9, -51], pl: [-7, 13], pr: [7, 13], kl: [-9, 31], kr: [16, 26], fl: [-13, 49], fr: [7, 40] };
// Beim Sprung nach links ist die Haltung gespiegelt
const MIRRORED = Object.fromEntries(Object.entries(STRETCH).map(([k, [x, y]]) => [k.replace(/(l|r)$/, m => m === 'l' ? 'r' : 'l'), [-x, y]]));

function paintKeeper(c, stretch, lean) {
  const J = {}, to = lean < 0 ? MIRRORED : STRETCH;
  for (const k in READY) J[k] = [READY[k][0] + (to[k][0] - READY[k][0]) * stretch, READY[k][1] + (to[k][1] - READY[k][1]) * stretch];
  c.lineCap = 'round'; c.lineJoin = 'round';
  const path = (pts, w, color) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.stroke(); };
  const limb = (pts, w, color, edge = CREAM) => { path(pts, w + 2.6, edge); path(pts, w, color); };
  const dot = (p, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill(); };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (const [hip, knee, foot, side] of [[J.pl, J.kl, J.fl, -1], [J.pr, J.kr, J.fr, 1]]) {
    limb([hip, knee], 8.5, SKIN, RED);
    limb([knee, foot], 7.5, RED);
    path([mix(knee, foot, 0.16), mix(knee, foot, 0.24)], 7.5, CREAM);
    limb([foot, [foot[0] + side * 4, foot[1] + 1]], 7, GREEN);
    limb([hip, mix(hip, knee, 0.55)], 11.5, GREEN);
  }
  limb([J.pl, J.pr], 12, GREEN);
  // Trikot
  const torso = () => { c.beginPath(); c.moveTo(...J.sl); c.lineTo(...J.sr); c.lineTo(J.pr[0] + 1, J.pr[1] - 3); c.lineTo(J.pl[0] - 1, J.pl[1] - 3); c.closePath(); };
  torso(); c.strokeStyle = CREAM; c.lineWidth = 11; c.stroke();
  torso(); c.strokeStyle = RED; c.lineWidth = 8; c.stroke(); c.fillStyle = RED; c.fill();
  c.fillStyle = CREAM; c.font = '700 17px NLTitle, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('1', 0, (J.sl[1] + J.pl[1]) / 2);
  // Kopf mit Locken
  const h = J.head;
  path([h, [0, J.sl[1] - 2]], 6, SKIN);
  dot(h, 10, RED); dot(h, 8.8, SKIN);
  for (const [x, y, r] of [[-8, -2, 4], [-6.5, -7, 4.6], [-1.5, -9.5, 5], [4, -8.5, 4.8], [7.5, -4.5, 4.2], [8.5, 1, 3], [-9, 3, 3]]) dot([h[0] + x, h[1] + y], r, GREEN);
  dot([h[0] - 3, h[1] + 0.5], 1.2, GREEN); dot([h[0] + 3, h[1] + 0.5], 1.2, GREEN);
  path([[h[0] - 2.5, h[1] + 4.6], [h[0] + 2.5, h[1] + 4.6]], 1.3, RED);
  // Arme und Handschuhe
  for (const [sh, el, hand] of [[J.sl, J.el, J.hl], [J.sr, J.er, J.hr]]) {
    limb([sh, el, hand], 8, RED);
    const len = Math.hypot(hand[0] - el[0], hand[1] - el[1]) || 1, ux = (hand[0] - el[0]) / len, uy = (hand[1] - el[1]) / len;
    const palm = [hand[0] + ux * 3.5, hand[1] + uy * 3.5];
    const fingers = [-0.55, -0.18, 0.18, 0.55].map(a => [palm[0] + (ux * Math.cos(a) - uy * Math.sin(a)) * 9, palm[1] + (ux * Math.sin(a) + uy * Math.cos(a)) * 9]);
    for (const f of fingers) path([palm, f], 5.4, RED);
    dot(palm, 6.4, RED);
    for (const f of fingers) path([palm, f], 2.8, CREAM);
    dot(palm, 5.1, CREAM);
    c.lineCap = 'butt'; path([mix(el, hand, 0.82), mix(el, hand, 1.02)], 8.4, GREEN); c.lineCap = 'round';
  }
}

// Spielfeld auf einem Canvas. onShot(rolle, ergebnis) beim Einschlag; onNext() liefert danach die nächste Rolle
// ('shoot', 'keep' oder 'over'); onState(text) für die Hinweiszeile. Gibt { resize, setRole, stop } zurück.
export function startPenalty(canvas, { ball, onShot, onNext, onState, reduced = false, rng = Math.random }) {
  const ctx = canvas.getContext('2d'), sprite = document.createElement('canvas'), sctx = sprite.getContext('2d');
  const FLIGHT = 420, CPU_FLIGHT = 850, DIVE = 220;
  let W, H, dpr, goal, ground, spot, R;
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    goal = { w: Math.min(W * 0.9, H * 1.25), h: 0, x: 0, y: H * 0.16 };
    goal.h = Math.min(goal.w * 0.5, H * 0.48); goal.x = (W - goal.w) / 2;
    ground = goal.y + goal.h; spot = { x: W / 2, y: H * 0.83 }; R = Math.max(12, goal.w * 0.06);
  }
  resize();
  const px = p => ({ x: W / 2 + p.x * goal.w / 2, y: ground - p.y * goal.h });
  const history = [];
  let role = 'shoot', shot = null, kickAt = 0, down = null, frame = 0, last = 0, alive = true;

  function setRole(next) {
    role = next; shot = null; down = null;
    kickAt = next === 'keep' ? performance.now() + 1300 + rng() * 900 : 0;
    onState(next === 'shoot' ? T('Tipp ins Tor oder wisch den Ball') : next === 'keep' ? T('Er läuft an … tipp dahin, wo du hinspringen willst') : '');
  }

  function drawGoal(bulge) {
    ctx.strokeStyle = LINE; ctx.lineWidth = 1;
    const step = goal.w / 14;
    for (let x = goal.x; x <= goal.x + goal.w + 1; x += step) { ctx.beginPath(); ctx.moveTo(x, goal.y); ctx.lineTo(x + (bulge && Math.abs(x - bulge.x) < step * 2 ? (bulge.x - x) * 0.25 : 0), ground); ctx.stroke(); }
    for (let y = goal.y; y <= ground + 1; y += step) { ctx.beginPath(); ctx.moveTo(goal.x, y); ctx.lineTo(goal.x + goal.w, y); ctx.stroke(); }
    ctx.strokeStyle = GREEN; ctx.lineWidth = 7; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(goal.x, ground); ctx.lineTo(goal.x, goal.y); ctx.lineTo(goal.x + goal.w, goal.y); ctx.lineTo(goal.x + goal.w, ground); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(W, ground); ctx.stroke();
    ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(spot.x, spot.y + R * 0.9, R * 0.9, R * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  function drawKeeper(x, y, stretch, angle, lean) {
    const h = goal.h * 0.78, box = h * 1.4, size = Math.round(box * dpr);
    if (sprite.width !== size) sprite.width = sprite.height = size;
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, size, size);
    sctx.setTransform(dpr * h / 100, 0, 0, dpr * h / 100, size / 2, size / 2);
    paintKeeper(sctx, stretch, lean);
    // Druckraster wie bei den anderen Motiven
    sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = 'rgba(248,236,208,.3)';
    for (let j = -70; j < 70; j += 2.6) for (let i = -70 + (Math.round(j / 2.6) % 2) * 1.3; i < 70; i += 2.6) sctx.fillRect(i, j, 0.9, 0.9);
    sctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.drawImage(sprite, -box / 2, -box / 2, box, box); ctx.restore();
  }
  function drawBall(x, y, r, spin) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.drawImage(ball, -r, -r, r * 2, r * 2); ctx.restore();
  }
  function word(t, color) {
    ctx.save(); ctx.translate(W / 2, ground + (spot.y - ground) * 0.3); ctx.rotate(-0.06);
    ctx.font = `700 ${Math.min(58, W * 0.15)}px NLTitle, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.strokeStyle = CREAM; ctx.strokeText(t, 0, 0); ctx.fillStyle = color; ctx.fillText(t, 0, 0); ctx.restore();
  }

  // Wo der eigene Torwart beim Eintreffen des Balls ist: zu spät getippt heißt nur halb da
  const progress = (s, now) => Math.max(0, Math.min(1, (Math.min(now, s.at + CPU_FLIGHT) - s.jump.at) / DIVE));
  const reached = s => {
    const home = { x: 0, y: 0.35 };
    if (!s.jump) return home;
    const p = progress(s, Infinity);
    return { x: home.x + (s.jump.x - home.x) * p, y: home.y + (s.jump.y - home.y) * p };
  };

  function draw(now) {
    if (!alive) return;
    // War die App im Hintergrund, läuft die Zeit nicht weiter
    if (last && now - last > 500) { const gap = now - last; if (kickAt) kickAt += gap; if (shot) { shot.at += gap; if (shot.jump) shot.jump.at += gap; } }
    last = now;
    if (role === 'keep' && !shot && now >= kickAt) {
      // Wo der Ball landet, steht beim Schuss fest; ob er gehalten wird, erst beim Eintreffen
      shot = { ...judgeShot(pickShot(rng), { x: 9, y: 9 }, rng), at: now, jump: null };
      kickAt = 0; onState(T('Spring!'));
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const keeping = role === 'keep';
    const flight = keeping ? CPU_FLIGHT : reduced ? 1 : FLIGHT;
    const t = shot ? Math.max(0, Math.min(1, (now - shot.at) / flight)) : 0, ease = keeping ? t : 1 - (1 - t) * (1 - t);
    const done = !!shot && t === 1, after = done ? now - shot.at - flight : 0;
    if (done && !shot.told) {
      if (keeping && shot.result === 'goal' && inReach(shot, reached(shot))) shot.result = 'save';
      shot.told = true; onShot(role, shot.result);
    }
    drawGoal(done && shot.result === 'goal' ? px(shot) : null);

    // Torwart: wartet leicht wippend, beim Sprung streckt er sich zum Ziel
    const h = goal.h * 0.78;
    const rest = { x: W / 2 + (shot || reduced ? 0 : Math.sin(now / 520) * goal.w * 0.05), y: ground - h * 0.49 };
    let k = rest, stretch = 0, angle = 0, lean = 0;
    const dive = !shot ? null : keeping ? shot.jump : shot.dive;
    if (dive) {
      const p = keeping ? progress(shot, now) : ease;
      const to = px(dive), side = Math.abs(dive.x) < 0.2 ? 0 : Math.sign(dive.x), high = dive.y > 0.5;
      k = { x: rest.x + (to.x - rest.x) * p, y: rest.y + (Math.min(to.y, ground - h * (side ? 0.2 : 0.49)) - rest.y) * p };
      stretch = side || high ? p : 0; lean = side; angle = side * p * (high ? 0.75 : 1.3);
    }

    let b = { x: spot.x, y: spot.y, r: R * 1.25, spin: 0 };
    if (shot) {
      const to = px(shot);
      b = { x: spot.x + (to.x - spot.x) * ease, y: spot.y + (to.y - spot.y) * ease, r: R * (1.25 - 0.4 * ease), spin: ease * 9 };
      if (done && shot.result !== 'goal' && !reduced) {
        const f = Math.min(1, after / 500), away = shot.result === 'wide' ? 0 : -Math.sign(shot.x || 1) * goal.w * 0.18;
        b.x += away * f; b.y = shot.result === 'wide' ? b.y - 30 * f : b.y + (ground + R - b.y) * f * f;
      }
    }
    drawKeeper(k.x, k.y, stretch, angle, lean);
    drawBall(b.x, b.y, b.r, b.spin);
    if (keeping && shot?.jump && !done) { const m = px(shot.jump); ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y, 12, 0, Math.PI * 2); ctx.stroke(); }
    if (done) {
      const mine = keeping ? shot.result !== 'goal' : shot.result === 'goal';
      word(T({ goal: 'TOR!', save: 'GEHALTEN!', post: 'ALUMINIUM!', wide: 'DANEBEN!' }[shot.result]), mine ? GREEN : RED);
      if (after > 1100) setRole(onNext());
    }
    frame = requestAnimationFrame(draw);
  }

  const point = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const toAim = p => ({ x: (p.x - W / 2) / (goal.w / 2), y: Math.max(0, (ground - p.y) / goal.h) });
  function shoot(aim) {
    if (role !== 'shoot' || shot) return;
    const dive = pickDive(history, rng);
    shot = { ...judgeShot(aim, dive, rng), dive, at: performance.now() };
    history.push(aim); if (history.length > 4) history.shift();
  }
  // Im Tor zählt der erste Tipp nach dem Schuss
  function jump(p) {
    if (role !== 'keep' || !shot || shot.jump || shot.told) return;
    const a = toAim(p);
    shot.jump = { x: Math.max(-1, Math.min(1, a.x)), y: Math.min(0.9, a.y), at: performance.now() };
  }
  // Schießen: Tippen geht genau dorthin. Wischen: in Wischrichtung, die Länge bestimmt die Höhe.
  const onDown = e => { if (role === 'keep') return jump(point(e)); down = point(e); canvas.setPointerCapture?.(e.pointerId); };
  const onUp = e => {
    if (!down) return;
    const up = point(e), dx = up.x - down.x, dy = up.y - down.y;
    if (Math.hypot(dx, dy) < 24) { if (up.y < spot.y - R * 2) shoot(toAim(up)); }
    else if (dy < -20) {
      const reach = Math.min(1.35, -dy / (H * 0.4));
      const y = spot.y - (spot.y - goal.y) * reach;
      shoot(toAim({ x: spot.x + dx / -dy * (spot.y - y), y }));
    }
    down = null;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  setRole('shoot');
  frame = requestAnimationFrame(draw);
  return {
    resize, setRole,
    stop() { alive = false; cancelAnimationFrame(frame); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); }
  };
}
