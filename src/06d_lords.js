/* =====================================================================
   6d. THE FOUR ERASED LORDS: how each one fights
   They are keepers with e.lord set. Who they are is in 02n, how they look in 8g and 8r, and how their doors open in 7m.
   LORD_TICK runs every step, also while a Lord is staggered. LORD_MOVE runs when they may act, and returns true when nothing else should.
   ===================================================================== */
const lordHere = k => foes.find(e => e.lord && (!k || e.lord === k) && !e.dead && !e.wait) || null;
/** A hit worth this share of a normal hero's health, before armour. */
const lordHit = share => share * normalHp() / (1.25 * Math.pow(1.36, run.tier));
function lordBorn(e) { e.lord = e.boss.lord; e.dmg = lordHit(e.boss.bite); e.age = 0; if (e.lord === 'merrow') lightFires(e); if (e.lord === 'unwritten') pageBorn(e); }
function lordTick(e, dt) { e.age += dt; LORD_TICK[e.lord](e, dt * e.tm, dt); }
const lordMoves = (e, dt, d) => LORD_MOVE[e.lord](e, dt * e.tm, d);
/** What is left of a hit on a Lord. */
const lordTakes = (e, d) => e.lord === 'corvane' ? clockTakes(e, d) : d;
/** Take back everything a Lord has put in the hall. */
function lordClean(e) { zones = zones.filter(z => z.by !== e); if (e.walls) wallsDown(e); e.cells = {}; e.wet = 0; if (e.st === 'ride') rest(e, 0.4); if (e.lord === 'unwritten') pageClean(e); }
/** A new part begins. Bars, floors and held blows of the last one go. */
function lordPhase(e) { if (e.owed > 0) payOwed(e); lordClean(e); toast(e.boss.words[e.phase - 1], '#ff8a7a', 3.2); if (e.lord === 'corvane') { e.hour = 0; e.rung = false; e.hand2 = e.hand + Math.PI; } }
const hallSpan = e => { const r = e.room; return { x: r.x0 * T, y: r.y0 * T, w: (r.x1 - r.x0 + 1) * T, h: (r.y1 - r.y0 + 1) * T }; };

/* ---------- Hale, the Unhorsed: dodging ---------- */
const RIDE = { speed: 900, wait: 0.85, chain: 0.5, gap: 60, walls: 3, last: 6 };
/** Across the whole hall, through where the hero stands. */
ATK.ride = e => {
  const a = angTo(e, P), len = Math.max(60, rayDist(e.x, e.y, a, 1500) - 40); e.face = a; e.la = a; Snd.play('warn', 0.1);
  tele('line', { x: e.x, y: e.y, a, len, w: e.r + 4 }, e.phase > 1 ? RIDE.chain : RIDE.wait, () => { e.st = 'ride'; e.left = len; e.from = { x: e.x, y: e.y }; Snd.play('dash'); shake(5); }, e);
};
/** The rain he leaves: a wall across the hall with one gap in it. */
function rainWall(e) {
  const a = e.from, len = hypot(e.x - a.x, e.y - a.y); if (len < 170) return; const k = rand(0.3, 0.7), all = zones.filter(z => z.type === 'rain' && z.by === e && z.t > 0.4), t = e.phase > 1 ? 3.6 : RIDE.last; if (all.length >= (e.phase > 1 ? 2 : RIDE.walls)) all[0].t = 0.4;
  zones.push({ type: 'rain', by: e, x1: a.x, y1: a.y, x2: e.x, y2: e.y, x: (a.x + e.x) / 2, y: (a.y + e.y) / 2, gx: lerp(a.x, e.x, k), gy: lerp(a.y, e.y, k), r: len / 2, t, m: t, age: 0, seed: rand(99), dmg: e.dmg * 0.55 }); Snd.play('steam', 0.2);
}
ZONE.rain = z => { if (z.age > 0.45 && z.t > 0.2 && !P.dead && !cleanDash() && !P.zip && segDist(P.x, P.y, z.x1, z.y1, z.x2, z.y2) < 13 + edge() && hypot(P.x - z.gx, P.y - z.gy) > RIDE.gap) hurt(z.dmg, null, { by: z.by }); };
/** The company that is still riding, from two sides at once. Every other lane comes from the other wall, and there is room to stand between lanes. */
function castRiders(e, times) {
  const s = hallSpan(e); for (let k = 0; k < times; k++) after(k * 1.5, () => {
    const flat = chance(0.5), n = flat ? 6 : 7, len = flat ? s.w : s.h, wide = (flat ? s.h : s.w) / n; Snd.play('gong', 0.2);
    for (let i = 0; i < n; i++) { const back = i % 2, at = (i + 0.5) * wide, x = flat ? s.x + (back ? s.w : 0) : s.x + at, y = flat ? s.y + at : s.y + (back ? s.h : 0), a = (flat ? 0 : Math.PI / 2) + (back ? Math.PI : 0); tele('line', { x, y, a, len, w: 27 }, 1.05, () => zones.push({ type: 'rider', by: e, x, y, a, left: len, r: 26, t: 4, age: 0, dmg: e.dmg * 0.95 }), e); }
  }, e);
}
ATK.riders = e => { castRiders(e, e.phase > 1 ? 1 : 2); done(e, 3.6); };
ZONE.rider = (z, dt) => { const v = Math.min(z.left, 660 * dt * (z.by.stagger > 0 ? 1 : z.by.tm || 1)); z.x += Math.cos(z.a) * v; z.y += Math.sin(z.a) * v; if ((z.left -= v) <= 0) z.t = 0; dodgedAt(q => dist(q, z) < z.r + torsoNear(), z.by); if (!z.struck && dist(P, z) < z.r + edge()) z.struck = hurt(z.dmg, null, { by: z.by }); if (chance(dt * 20)) burst(z.x, z.y, '#8fc4ee', 2, 90, 3, 0.4); };
/** In the last part only this stops him. */
ON.dodge.push(src => { const e = src && src.lord === 'hale' ? src : null; if (e && e.phase > 1 && e.st === 'ride' && !e.dead) { num(e.x, e.y - 60, 'UNHORSED', '#8fc4ee', 24); breakPoise(e); } });

/* ---------- Lady Corvane, the Late Hour: timing ---------- */
const CLOCK = { turn: TAU / 9, half: 0.85, shut: 0.3, hour: 6, warn: 1.15, first: 0.75, second: -0.35, both: 0.55, len: 440, ring: 235 };
const clockAng = e => Math.atan2(e.y - e.room.py, e.x - e.room.px);
/** Does the clock point at her? While she reels it does not matter. */
const clockOpen = e => e.stagger > 0 || e.phase === 1 || (e.phase ? Math.abs(angDiff(e.hand, clockAng(e))) < CLOCK.both && Math.abs(angDiff(e.hand2, clockAng(e))) < CLOCK.both : Math.abs(angDiff(e.hand, clockAng(e))) < CLOCK.half);
function clockTakes(e, d) {
  if (e.phase !== 1 || e.stagger > 0) return d * (clockOpen(e) ? 1 : CLOCK.shut);
  e.owed = (e.owed || 0) + d; if (d >= 1) { e.owedN = (e.owedN || 0) + d; if (!(e.owedT > gameT)) { e.owedT = gameT + 0.3; num(e.x, e.y + 8, Math.round(e.owedN), '#a8a0b4', 13); e.owedN = 0; } } return 0;
}
/** The hour strikes, and everything that waited for it happens. */
function payOwed(e) { const d = e.owed || 0; e.owed = 0; if (!(d > 0) || e.dead) return; e.hp -= d; e.flash = 0.12; num(e.x, e.y - 30, Math.round(d), '#ffd84a', 27); burst(e.x, e.y - 20, '#ff9ab0', 40, 420, 4, 0.6); if (e.hp <= 0) killFoe(e); }
/** What she does on the hour: a ring round herself, one where the hero stands and one where they are going. */
function hourWarn(e) {
  const hit = (x, y, r, k) => tele('circle', { x, y, r }, CLOCK.warn, t => { ringFx(x, y, r, '#ff5a6e'); burst(x, y, '#ff9ab0', 16, 340, 4, 0.5); strike(t, e.dmg * k, e); }, e);
  Snd.play('ding'); hit(e.x, e.y, 170, 1.2); hit(P.x, P.y, 118, 1.3); hit(P.x + clamp(P.vx, -190, 190), P.y + clamp(P.vy, -190, 190), 92, 1.1); const a = angTo(e, P) + 0.5; for (let i = 0; i < 2; i++) { const p = roomPoint(e.room, 100); hit(p.x, p.y, 105, 1.1); } if (chance(0.5)) tele('line', { x: e.x, y: e.y, a, len: rayDist(e.x, e.y, a, 900), w: 22 }, CLOCK.warn, t => strike(t, e.dmg, e), e);
}
/** Where the two hands next meet, and how soon. */
function handsMeet(e) { const gap = ((e.hand2 - e.hand) % TAU + TAU) % TAU, t = gap / (CLOCK.first - CLOCK.second); return { t, a: e.hand + CLOCK.first * t }; }

/* ---------- Lord Isham, Who Drew the Map: positioning ---------- */
const DRAW = { every: 4.6, warn: 1.25, gone: 14, most: 9, ninth: 5, left: 3, walls: 7, long: 5, bounce: 2, dot: 0.22 };
/** The hall as squares: five by four at first, nine at the end. */
const cellGrid = e => e.phase > 1 ? [3, 3] : [5, 4];
const cellBox = (e, i) => { const s = hallSpan(e), [n, m] = cellGrid(e), w = s.w / n, h = s.h / m; return { x: s.x + i % n * w, y: s.y + Math.floor(i / n) * h, w, h }; };
const cellAt = (e, x, y) => { const s = hallSpan(e), [n, m] = cellGrid(e); return clamp(Math.floor((x - s.x) / s.w * n), 0, n - 1) + n * clamp(Math.floor((y - s.y) / s.h * m), 0, m - 1); };
const cellGone = (e, i) => { const c = e.cells && e.cells[i]; return !!c && c.warn <= 0; };
function rubOut(e, l) { for (const i of l) e.cells[i] = { warn: DRAW.warn, left: DRAW.gone, at: gameT }; if (l.length) Snd.play('scratch'); }
function newLit(e) { const l = Array.from({ length: 9 }, (_, i) => i).filter(i => !e.cells[i] && i !== cellAt(e, P.x, P.y)); e.lit9 = l.length ? pick(l) : -1; e.litT = 0; }
/** Lines of his that come back off walls. Returns the pieces of the way a line takes. */
function bounceWay(x, y, a, reach, times) {
  const l = []; for (let n = 0; n <= times && reach > 20; n++) { const d = rayDist(x, y, a, reach); l.push({ x, y, a, len: d }); reach -= d; if (reach <= 20) break; const q = turnOff(x + Math.cos(a) * d, y + Math.sin(a) * d, a); x = q.x; y = q.y; a = q.a; } return l;
}
/** Which way something flies on after it has met a wall at x, y. */
function turnOff(x, y, a) { const bx = x - Math.cos(a) * 12, by = y - Math.sin(a) * 12, sx = solidAt(bx + Math.sign(Math.cos(a)) * 24, by), sy = solidAt(bx, by + Math.sign(Math.sin(a)) * 24); return { x: bx, y: by, a: sx && !sy ? Math.PI - a : sy && !sx ? -a : a + Math.PI }; }
/** Lines that come back off the walls. */
function castDrawn(e) {
  const n = 2 + e.phase, a0 = angTo(e, P); Snd.play('scratch'); for (let i = 0; i < n; i++) { const way = bounceWay(e.x, e.y, a0 + (i - (n - 1) / 2) * 0.42, 1500, DRAW.bounce); way.forEach((q, j) => tele('line', Object.assign({ w: 15 }, q), 1.05, t => { beams.push({ fx: true, x: t.x, y: t.y, x2: t.x + Math.cos(t.a) * t.len, y2: t.y + Math.sin(t.a) * t.len, w: 15, col: '#8fe0a0', t: 0.28, m: 0.28 }); if (!i && !j) { Snd.play('lance'); shake(6); } strike(t, e.dmg * 1.1, e); }, e)); }
}
ATK.drawn = e => { castDrawn(e); after(1.1, () => done(e, 1.5), e); };
/** New walls: shown first, then there. They stop feet and turn shots. */
function drawWalls(e) {
  wallsDown(e); const r = e.room, l = []; for (let n = 0; n < 3; n++) for (let tries = 0; tries < 12; tries++) {
    const flat = chance(0.5), x = randi(r.x0 + 3, r.x1 - 3 - (flat ? DRAW.long : 0)), y = randi(r.y0 + 3, r.y1 - 3 - (flat ? 0 : DRAW.long)), seg = Array.from({ length: DRAW.long }, (_, i) => [x + (flat ? i : 0), y + (flat ? 0 : i)]);
    if (seg.some(([a, b]) => L.tile[b * MW + a] !== 1 || l.some(q => Math.abs(q[0] - a) < 3 && Math.abs(q[1] - b) < 3))) continue; l.push(...seg); break; }
  e.walls = { l, wait: 1.1, props: [] }; Snd.play('scratch');
}
function wallsUp(e) {
  const W = e.walls; W.up = 1; for (const [x, y] of W.l) { const cx = (x + .5) * T, cy = (y + .5) * T; if ([P, e].some(q => Math.abs(q.x - cx) < T * 0.5 + 34 && Math.abs(q.y - cy) < T * 0.5 + 34)) continue; L.bar[y * MW + x] = 1; const p = { kind: 'inkwall', x: cx, y: cy, r: -90, hp: 1e9, room: e.room, seed: 0, rot: 0 }; W.props.push([p, y * MW + x]); L.props.push(p); }
  updateFlow(); Snd.play('clank'); shake(5);
}
function wallsDown(e) { const W = e.walls; e.walls = null; if (!W) return; for (const [p, k] of W.props) { L.bar[k] = 0; L.props = L.props.filter(q => q !== p); burst(p.x, p.y, '#dcd2b8', 5, 140, 3, 0.4); } updateFlow(); }
/** A shot of the hero's has met a wall while he is drawing: it comes back off it, twice at most. */
function shotBack(s) {
  const e = L.locked && s.kind !== 'anchor' && !(s.backs >= DRAW.bounce) && !(s.life <= 0) ? lordHere('isham') : null; if (!e || e.phase !== 1) return false;
  const a = Math.atan2(s.vy, s.vx), q = turnOff(s.x, s.y + 6, a), v = hypot(s.vx, s.vy); s.backs = (s.backs || 0) + 1; Object.assign(s, { x: q.x, y: q.y - 6, vx: Math.cos(q.a) * v, vy: Math.sin(q.a) * v, a: q.a }); s.life = Math.max(s.life, 0.45); if (s.hit) s.hit.clear(); return true;
}

/* ---------- Lady Merrow, the Long Winter: attrition ---------- */
const WINTER = { warm: 175, burn: 40, again: 12, cold: 0.01, tick: 0.5, late: 360, every: 30, feed: 25, share: 0.05, brood: 12, back: 0.25 };
function lightFires(e) {
  const r = e.room; e.fires = [[-7, -5], [7, -5], [-7, 5], [7, 5]].map(([x, y]) => { const p = { kind: 'lordfire', x: r.px + x * T, y: r.py + y * T, r: 14, hp: 1e9, room: r, seed: 0, rot: 0, use: null }; L.props = L.props.filter(q => q.use || hypot(q.x - p.x, q.y - p.y) > 70); L.props.push(p); return p; });
  for (const p of e.fires) p.lit = p.used = 0;
}
const fireOut = p => p.used && !(p.lit > 0);
const warmHere = e => e.fires.some(p => p.lit > 0 && hypot(P.x - p.x, P.y - p.y) < WINTER.warm);
/** How hard the cold bites: twice as hard for every half minute past the sixth. */
const coldNow = e => WINTER.cold * (e.age > WINTER.late ? Math.pow(2, Math.ceil((e.age - WINTER.late) / WINTER.every)) : 1);
/** In her last part nothing heals the hero but bringing her down. */
const frozen = () => { const e = L && L.locked && lordHere('merrow'); return !!e && e.phase > 1 && !e.giving; };
ON.stagger.push(e => { if (e.lord !== 'merrow' || e.phase < 2) return; e.giving = 1; heal(P.st.maxHp * WINTER.back); e.giving = 0; Snd.play('heal'); });
/** Something she called has fallen: its warmth goes to a dead fire near the hero. */
function thaw(e) { const M = e.chilly && lordHere('merrow'); if (!M) return; const p = M.fires.filter(fireOut).sort((a, b) => dist(a, P) - dist(b, P))[0]; if (!p) return; p.lit = WINTER.again; bolt(e.x, e.y - 10, p.x, p.y - 20, '#ffb45a'); Snd.play('light'); }

/* ---------- Every step ---------- */
const LORD_TICK = {
  hale() {},
  corvane(e, t, dt) {
    if (e.hand === undefined) { e.hand = clockAng(e) + 2; e.hand2 = e.hand; } if (e.spawn > 0) return;
    if (!e.phase) { e.hand += CLOCK.turn * t; return; }
    if (e.phase === 1) { e.hour = (e.hour || 0) + t; e.hand += TAU / CLOCK.hour * t; if (!e.rung && e.hour > CLOCK.hour - CLOCK.warn) { e.rung = true; if (!(e.stagger > 0)) hourWarn(e); } if (e.hour >= CLOCK.hour) { e.hour = 0; e.rung = false; Snd.play('gong'); shake(8); payOwed(e); } return; }
    e.hand += CLOCK.first * t; e.hand2 += CLOCK.second * t; if (e.stagger > 0) return; const m = handsMeet(e);
    if (m.t > 1.5) e.stepped = false; else if (m.t < 0.9 && !e.stepped) { e.stepped = true; burst(e.x, e.y, '#ff9ab0', 30, 300); e.x = e.room.px + Math.cos(m.a) * CLOCK.ring; e.y = e.room.py + Math.sin(m.a) * CLOCK.ring; collideTiles(e, 30); burst(e.x, e.y, '#ff9ab0', 30, 300); Snd.play('dash'); }
    for (const a of [e.hand, e.hand2]) if (!cleanDash() && segDist(P.x, P.y, e.room.px, e.room.py, e.room.px + Math.cos(a) * CLOCK.len, e.room.py + Math.sin(a) * CLOCK.len) < 7 + edge()) hurt(e.dmg * 0.4, null, { by: e });
  },
  isham(e, t, dt) {
    if (!e.cells) e.cells = {}; for (const i in e.cells) { const c = e.cells[i]; if (c.warn > 0) { if ((c.warn -= t) <= 0) { Snd.play('spike', 0.1); shake(3); } } else if (e.phase < 2 && (c.left -= dt) <= 0) delete e.cells[i]; }
    if (cellGone(e, cellAt(e, P.x, P.y)) && !cleanDash() && !P.zip && !P.dead && (e.dotT = (e.dotT || 0) - dt) <= 0) { e.dotT = 0.35; hurt(e.dmg * DRAW.dot, e, { dot: true }); }
    if (e.phase === 2 && e.lit9 >= 0 && !P.dead) { if (cellAt(e, P.x, P.y) === e.lit9) { if ((e.litT += dt) > 0.45) { const l = Object.keys(e.cells).sort((a, b) => e.cells[a].at - e.cells[b].at); if (l.length) { delete e.cells[l[0]]; Snd.play('clear', 0.2); const b = cellBox(e, +l[0]); ringFx(b.x + b.w / 2, b.y + b.h / 2, 160, '#8fe0a0', 0.5, 6); } newLit(e); } } else e.litT = 0; }
    if (e.walls && !e.walls.up && (e.walls.wait -= t) <= 0) wallsUp(e);
    if (e.stagger > 0) return; const every = [DRAW.every, DRAW.walls, DRAW.ninth][e.phase]; if ((e.wet = (e.wet || 0) + t) < every) return; e.wet = 0;
    if (!e.phase) { const free = Array.from({ length: 20 }, (_, i) => i).filter(i => !e.cells[i]).map(i => { const b = cellBox(e, i); return [i, hypot(b.x + b.w / 2 - e.x, b.y + b.h / 2 - e.y)]; }).sort((a, b) => b[1] - a[1]); if (20 - free.length < DRAW.most) rubOut(e, free.slice(0, 2).map(q => q[0])); }
    else if (e.phase === 1) drawWalls(e);
    else { const free = shuffle(Array.from({ length: 9 }, (_, i) => i).filter(i => !e.cells[i] && i !== e.lit9)); rubOut(e, free.slice(0, Math.max(0, Math.min(3, 9 - Object.keys(e.cells).length - DRAW.left)))); if (!(e.lit9 >= 0) || e.cells[e.lit9]) newLit(e); }
  },
  merrow(e, t, dt) {
    if (P.dead) return; for (const p of e.fires) { if (p.lit > 0) p.lit -= dt; if (!p.used && hypot(P.x - p.x, P.y - p.y) < 62) { p.used = 1; p.lit = WINTER.burn; Snd.play('light'); flash(p.x, p.y, 260, '#ffb45a', 0.5); burst(p.x, p.y - 20, '#ffb45a', 24, 200, 3, 0.8, -120); } }
    e.warm = warmHere(e); if (!e.warm && !(P.inv > 0.5) && (e.coldT = (e.coldT || 0) - dt) <= 0) { e.coldT = WINTER.tick; hurt(P.st.maxHp * coldNow(e) * WINTER.tick, e, { flat: true, dot: true }); }
    if (e.stagger > 0 || !e.phase) return; const out = e.fires.filter(fireOut).length;
    if ((e.fed = (e.fed || 0) + t) > WINTER.feed) { e.fed = 0; const top = e.max * (e.phase > 1 ? 0.33 : 0.66), v = Math.min(top - e.hp, e.max * WINTER.share * out); if (v > 0) { e.hp += v; num(e.x, e.y - 40, '+' + Math.round(v), '#7dff9a', 20); ringFx(e.x, e.y, 150, '#d3f0fa', 0.6, 8); Snd.play('heal', 0.2); for (const p of e.fires) if (fireOut(p)) bolt(p.x, p.y - 20, e.x, e.y - 30, '#d3f0fa'); } }
    if ((e.called = (e.called || 6) - t) <= 0) { e.called = WINTER.brood; if (foes.filter(q => q.chilly && !q.dead).length < 6) { Snd.play('raise'); for (let i = 0; i < 3; i++) { const p = roomPoint(e.room, 150), m = spawnFoe('mite', p.x, p.y); Object.assign(m, { minion: true, room: e.room, chilly: 1 }); m.hp = m.max *= 0.5; } } }
  }
};
const LORD_MOVE = {
  hale(e, t) {
    if (e.st !== 'ride') return false; const v = Math.min(e.left, RIDE.speed * t), x = e.x, y = e.y; moveBody(e, Math.cos(e.la) * v, Math.sin(e.la) * v, 30); e.left -= v; e.face = e.la; burst(e.x, e.y + 16, '#8fc4ee', 2, 130, 3, 0.4); runsInto(e, e.dmg * 1.15);
    if (e.left > 1 && hypot(e.x - x, e.y - y) > v * 0.3) return true; rainWall(e); shake(7); Snd.play('slam', 0.1); if (e.phase > 1) { e.st = 'wind'; e.t = 14; e.ran = false; after(0.2, () => ATK.ride(e), e); } else done(e, 1.2); return true;
  },
  /** She keeps to a ring round the middle, so the clock can point at her. While it does, she starts nothing new: that is the opening. */
  corvane(e, t) { if (e.st !== 'chase') return false; const a = clockAng(e), x = e.room.px + Math.cos(a) * CLOCK.ring, y = e.room.py + Math.sin(a) * CLOCK.ring; if (hypot(x - e.x, y - e.y) > 12) { const q = Math.atan2(y - e.y, x - e.x); moveBody(e, Math.cos(q) * e.spd * t, Math.sin(q) * e.spd * t, 30); e.wob += t * 4; } return e.phase !== 1 && clockOpen(e); },
  isham: () => false, merrow: () => false
};
