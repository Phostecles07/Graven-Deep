/* =====================================================================
   8j. EVENTS ART: the shrine and its ring, pilgrims, their cache, and what is written over them
   ===================================================================== */
{
  const wraps = '#b8b0a0', wraps2 = '#8f887a', face = '#d0b096';
  const pilgrim = head => human({
    dim: { sw: 6.4, hx: 2 }, noLegs: true, scale: 0.96,
    body: [robe([[11.4, -25], [9, -13], [6, -1], [5.8, 7], [6.6, 14], [5, 18], [2.4, 21]], wraps, 0, 8, 0.2), tatter(10, -21, 6, wraps2, 10), robe([[6.6, 0], [6.9, 1.6], [6.5, 3]], '#5a4a3a', 0, 1, 0), robe([[9, 13], [7.6, 17], [3.8, 20.6]], wraps2, 0, 6, 0.16)],
    head, arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.7, 2.6, wraps)], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 2.5, 3.8, wraps), ball([0, -l - 0.4, 0], 1.7, face)],
    right: [limb([0, -30, 0], [0, 16, 0], 1.1, 0.9, WOOD), ball([0, 17, 0], 1.7, WOOD)]
  });
  MODEL.npc_pilgrim = () => pilgrim([hood(5.2, wraps2, 6), ball([2.6, 4.4, 0], [3.4, 5, 4.1], '#e6e0d2')]);
  MODEL.npc_named = () => pilgrim([hood(5.2, wraps2, 6), ball([2.2, 4.2, 0], [3.4, 4.8, 3.9], face), ball([5.3, 5, 1.5], 0.7, '#1a1a22'), ball([5.3, 5, -1.5], 0.7, '#1a1a22'), ball([5.7, 3.4, 0], [0.8, 1, 0.8], '#c09c82'), slab([5.2, 1.7, 0], [0.6, 0.6, 2.2], '#8a5a4a')]);
  // A namestone somebody never finished scraping, inside a ring of its own chips
  const ring = lit => prop(limb([0, 0, 0], [0, 5, 0], 23, 21, '#5a5e66', 0, 7), slab([0, 24, 0], [9, 40, 22], '#565b64', 0.1), slab([1, 46, -5], [8, 8, 11], '#565b64', 0.1, Q(0.35, 0, 0.1)), Array.from({ length: 7 }, (_, i) => slab([4.8, 38 - i * 4.6, (i % 2) * 2 - 1], [0.8, 1.5, 15 - (i * 5) % 9], lit ? '#ff9a6a' : '#3f434b', lit ? 1.9 : 0)), Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return rock([Math.cos(a) * 28, 3, Math.sin(a) * 28], [3.4, 3 + i % 3, 3.4], '#6a6f78'); }));
  MODEL.ringstone = () => ring(true); MODEL.ringdone = () => ring(false);
  MODEL.cache = () => prop(slab([0, 7, 0], [18, 14, 26], '#6b4a30'), slab([0, 15, 0], [20, 3, 28], '#7d5a3c'), [-9, 9].map(z => slab([0, 8, z], [19, 16.6, 2], GOLD, 0.8)), slab([9.4, 9, 0], [1.2, 6, 6], '#ffe9c0', 1.9), [-6, 0, 6].map((z, i) => slate([-1 + i, 20, z], [2, 8, 5], '#8d8f94', Q(0, 0, 0.12 - i * 0.1))));
}
FACE_OF.pilgrim = 'npc_pilgrim'; PEOPLE.pilgrim = 'The pilgrims';

/** Pilgrims on the road, and those already waiting at the hall. */
function syncWalkers(dt) {
  for (const p of (L.walk || []).concat(L.home || [])) { const b = bodyOf(p); if (!b || !inView(b.x, b.y)) continue; const r = rigFor(b, p.face ? 'npc_named' : 'npc_pilgrim'); r.material(b.hurt > 0.4 ? Mat.flash : Mat.std); r.place(b.x, b.y, 0, motion(r, b.x, b.y, b.face, dt)); r.pose({ walk: gameT * (p.face ? 9 : 5), move: b.vel, wind: 0, strike: 0, t: gameT + p.n, hold: 0.3 }); }
}
function lightEvents() { lightPit(); { const e = remnantHere(); if (e) light(e.x, e.y, 150, '#ff7a86', 0.75); } if (L.duel) { light(L.duel.x, L.duel.y, 420, '#e8dcc0', 0.7); light(L.duel.e.x, L.duel.e.y, 150, '#ffe9c0', 0.5); } for (const b of walkers()) light(b.x, b.y, 120, '#ffe9c0', 0.6); for (const p of L.props) if (p.kind === 'ringstone') light(p.x, p.y, 210, '#ff9a6a', 0.75); else if (p.kind === 'waterstone') light(p.x, p.y, 200, '#9fc4e8', 0.8); else if (p.go === 'duel') light(p.x, p.y, 210, '#e8dcc0', 0.75); else if (p.kind === 'facemirror') light(p.x, p.y, 190, '#e0b070', p.use || (maskEv() || {}).on ? 0.85 : 0.3); else if (p.kind === 'husharch') light(p.x, p.y, 170, '#a9bcf0', 0.6); else if (p.kind === 'cache') light(p.x, p.y, 190, '#ffe9c0', 0.85); }
/** The ring on the floor, burning down as the time runs out. */
function paintRing() {
  const R = L.ring; if (!R) return; g.lineCap = 'butt'; for (const [c, w] of [['rgba(10,8,7,.8)', 13], ['rgba(255,90,50,.45)', 9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(R.x, R.y, R.r, 0, TAU); g.stroke(); }
  g.strokeStyle = '#ffd0a0'; g.lineWidth = 4; g.beginPath(); g.arc(R.x, R.y, R.r, -Math.PI * 0.75, -Math.PI * 0.75 + TAU * clamp(R.t / RING_T, 0, 1)); g.stroke();
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + gameT * 0.12; g.save(); g.translate(R.x + Math.cos(a) * R.r, R.y + Math.sin(a) * R.r); g.rotate(a); g.strokeStyle = i % 3 ? 'rgba(255,190,140,.7)' : '#ffe9d0'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -4); g.lineTo(9, i % 2 ? 5 : -1); g.stroke(); g.restore(); }
}
/** Health, letters and words over each pilgrim. */
function walkerOver() {
  if (!L.walk) return; for (const p of L.walk) {
    const b = bodyOf(p); if (!inView(b.x, b.y)) continue; const X = IX(b.x, b.y), Y = IY(b.x, b.y, 74), w = 34; g.fillStyle = '#080506'; g.fillRect(X - w / 2 - 1.5, Y - 1.5, w + 3, 6.5); g.fillStyle = '#8fc47a'; g.fillRect(X - w / 2, Y, w * clamp(p.hp / pilgrimMax(p), 0, 1), 3.5);
    if (p.face) label(PILGRIMS[p.n][0], X, Y - 7, 13, '#ffe9c0', 'center', SERIF); else for (let i = 0; i < LETTERS; i++) { g.fillStyle = INK; g.fillRect(X - 9 + i * 10, Y + 7, 8, 8); g.fillStyle = i < p.let ? '#ffe9c0' : '#4a443a'; g.fillRect(X - 8 + i * 10, Y + 8, 6, 6); }
    if (b.sayT > 0 && b.say) { const words = b.say[1].split(' '), l = ['']; for (const q of words) if ((l[l.length - 1] + ' ' + q).length > 34) l.push(q); else l[l.length - 1] = (l[l.length - 1] + ' ' + q).trim(); g.globalAlpha = Math.min(1, b.sayT * 2); l.forEach((t, i) => label(t, X, Y - 24 - (l.length - 1 - i) * 16, 14, '#f2ead8', 'center', SERIF)); g.globalAlpha = 1; }
  }
}
/** Time left in the ring, and how much of the lesson has been earned. */
function eventHud(cx, y, w) {
  if (L.duel) return duelHud(cx, y, w); y = clockHud(cx, y, w); maskHud(cx, y, w); const R = L.ring; if (!R) return; const x = cx - w / 2, f = clamp(R.worth / RING_FULL, 0, 1); label(`${Math.max(0, Math.ceil(R.t))} ${Math.ceil(R.t) === 1 ? 'second' : 'seconds'}`, cx, y - 8, 16, '#ffd0a0', 'center', SERIF);
  g.fillStyle = '#0a0908'; g.fillRect(x - 3, y - 3, w + 6, 14); g.fillStyle = '#1d1a14'; g.fillRect(x, y, w, 8); g.fillStyle = f >= 1 ? '#ffd66b' : '#ff9a6a'; g.fillRect(x, y, w * f, 8); label(f >= 1 ? 'The stone has nothing left to teach' : `Lesson ${Math.round(f * 100)}%`, cx, y + 25, 13, '#e6d8c4', 'center');
}
/** Marks on the small map: the shrine, the pilgrims and their cache. */
function eventMap(mp) {
  storyMap(mp);
  for (const p of L.props) if ((p.kind === 'ringstone' || p.kind === 'cache' || p.kind === 'waterstone' || p.kind === 'facemirror' || p.kind === 'husharch' || p.go === 'duel') && L.seen[Math.floor(p.y / T) * MW + Math.floor(p.x / T)]) { const [x, y] = mp(p.x / T, p.y / T); oval(x, y, 4, 4, p.kind === 'cache' ? '#ffe9c0' : p.kind === 'facemirror' ? '#e0a050' : p.kind === 'husharch' ? '#a9bcf0' : p.go === 'duel' ? '#cfc8b8' : p.kind === 'waterstone' ? '#9fc4e8' : '#ff9a6a', 1.5, '#ffffff'); }
  for (const b of walkers()) { const [x, y] = mp(b.x / T, b.y / T); g.fillStyle = INK; g.fillRect(x - 2.6, y - 2.6, 5.2, 5.2); g.fillStyle = '#ffe9c0'; g.fillRect(x - 1.6, y - 1.6, 3.2, 3.2); }
}
