// Elfmeterschießen zum Zeitvertreib auf der Startseite. Läuft in Node (Tests, nur judgeShot) und im Browser.
// Koordinaten im Tor: x von -1 (linker Pfosten) bis 1 (rechter Pfosten), y von 0 (Rasen) bis 1 (Latte).

// Wohin der Ball geht und was passiert. Schüsse nah ans Aluminium streuen: die Ecken sind stark, aber riskant.
export function judgeShot(aim, dive, rng) {
  const edge = Math.max(0, Math.abs(aim.x) - 0.6, aim.y - 0.55);
  const spread = 0.03 + edge * 0.35;
  const x = aim.x + (rng() - 0.5) * 2 * spread, y = Math.max(0, aim.y + (rng() - 0.5) * 2 * spread);
  const hit = { x, y };
  if (Math.abs(x) > 1.06 || y > 1.08) return { ...hit, result: 'wide' };
  if (Math.abs(x) > 0.97 || y > 0.96) return { ...hit, result: 'post' };
  // Reichweite des Torwarts um seinen Sprungpunkt: breiter als hoch
  const dx = (x - dive.x) / 0.36, dy = (y - dive.y) / 0.42;
  return { ...hit, result: dx * dx + dy * dy <= 1 ? 'save' : 'goal' };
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

// Spielfeld auf einem Canvas. onShot(result) meldet jedes Ergebnis. Gibt { stop } zurück.
export function startPenalty(canvas, { keeper, ball, onShot, reduced = false, rng = Math.random }) {
  const ctx = canvas.getContext('2d');
  const GREEN = '#063820', RED = '#be2918', LINE = '#d6c8a9';
  const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const goal = { w: Math.min(W * 0.9, H * 1.25), h: 0, x: 0, y: H * 0.16 };
  goal.h = Math.min(goal.w * 0.5, H * 0.48); goal.x = (W - goal.w) / 2;
  const ground = goal.y + goal.h, spot = { x: W / 2, y: H * 0.83 }, R = Math.max(12, goal.w * 0.06);
  const px = p => ({ x: W / 2 + p.x * goal.w / 2, y: ground - p.y * goal.h });
  const history = [];
  let shot = null, down = null, frame = 0, alive = true;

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
  // Der Druck-Torwart fliegt schräg nach rechts oben; gedreht steht er, gespiegelt fliegt er nach links
  function drawKeeper(x, y, angle, mirror) {
    const h = goal.h * 0.92, w = h * (keeper.width / keeper.height);
    ctx.save(); ctx.translate(x, y); if (mirror) ctx.scale(-1, 1); ctx.rotate(angle);
    ctx.drawImage(keeper, -w / 2, -h / 2, w, h); ctx.restore();
  }
  function drawBall(x, y, r, spin) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.drawImage(ball, -r, -r, r * 2, r * 2); ctx.restore();
  }
  function word(t, color) {
    ctx.save(); ctx.translate(W / 2, ground + (spot.y - ground) * 0.3); ctx.rotate(-0.06);
    ctx.font = `700 ${Math.min(58, W * 0.15)}px NLTitle, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.strokeStyle = '#f8ecd0'; ctx.strokeText(t, 0, 0); ctx.fillStyle = color; ctx.fillText(t, 0, 0); ctx.restore();
  }

  function draw(now) {
    if (!alive) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const flight = reduced ? 1 : 420;
    const t = shot ? Math.min(1, (now - shot.at) / flight) : 0, ease = 1 - (1 - t) * (1 - t);
    const done = shot && t === 1, after = done ? now - shot.at - flight : 0;
    drawGoal(done && shot.result === 'goal' ? px(shot) : null);
    const rest = { x: W / 2 + (shot || reduced ? 0 : Math.sin(now / 520) * goal.w * 0.05), y: ground - goal.h * 0.45 };
    let k = rest, angle = -0.7, mirror = false;
    if (shot) {
      const to = px(shot.dive), side = Math.sign(shot.dive.x);
      k = { x: rest.x + (to.x - rest.x) * ease, y: rest.y + (to.y - rest.y) * ease };
      mirror = side < 0;
      angle = side === 0 ? -0.7 : -0.7 + ease * (shot.dive.y > 0.5 ? 0.6 : 1.1);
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
    drawKeeper(k.x, k.y, angle, mirror);
    drawBall(b.x, b.y, b.r, b.spin);
    if (done) {
      if (!shot.told) { shot.told = true; onShot(shot.result); }
      word({ goal: 'TOR!', save: 'GEHALTEN!', post: 'ALUMINIUM!', wide: 'DANEBEN!' }[shot.result], shot.result === 'goal' ? GREEN : RED);
      if (after > 1100) shot = null;
    }
    frame = requestAnimationFrame(draw);
  }

  function shoot(aim) {
    if (shot) return;
    const dive = pickDive(history, rng);
    shot = { ...judgeShot(aim, dive, rng), dive, at: performance.now() };
    history.push(aim); if (history.length > 4) history.shift();
  }
  const point = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const toAim = p => ({ x: (p.x - W / 2) / (goal.w / 2), y: Math.max(0, (ground - p.y) / goal.h) });
  // Tippen: genau dorthin. Wischen: in Wischrichtung, die Länge bestimmt die Höhe.
  const onDown = e => { down = point(e); canvas.setPointerCapture?.(e.pointerId); };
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
  frame = requestAnimationFrame(draw);
  return {
    shoot,
    stop() { alive = false; cancelAnimationFrame(frame); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); }
  };
}
