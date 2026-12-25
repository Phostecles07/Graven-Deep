/* =====================================================================
   8q. MASKS AND SILENCE ART: the mirror, a face on the hero, the arch, and what the display says about both
   ===================================================================== */
MODEL.facemirror = () => prop(limb([0, 0, 0], [0, 5, 0], 17, 15, '#4a4540', 0, 8), mirror(s => limb([0, 4, s * 17], [0, 58, s * 13], 2.4, 1.8, '#8a5f34', 0.8)), limb([0, 58, -14], [0, 62, 14], 2.2, 2.2, '#8a5f34', 0.8), ball([0, 36, 0], [2.6, 23, 13.6], '#a8743e', 0.9), ball([0.9, 36, 0], [2.4, 20.6, 11.4], '#c9a878', 1.5),
  chainOf([[3.4, 54, -3], [3.6, 44, 2], [3.7, 37, -2], [3.6, 27, 3], [3.2, 18, 0]], 0.7, 0.5, '#1c1410'), limb([3.6, 40, 0], [3.2, 46, 8], 0.5, 0.3, '#1c1410', 0, 4), limb([3.6, 33, 0], [3.2, 25, -7], 0.5, 0.3, '#1c1410', 0, 4), mirror(s => ball([2, 10, s * 12], [3, 2.4, 3], '#e6e0d2', 0.1)));
// Two posts of bare slate leaning together over the way in, and a stone tongue that does not move
MODEL.husharch = () => prop(mirror(s => [slab([0, 5, s * 84], [26, 10, 26], '#3b3f4c', 0.1), slab([0, 44, s * 82], [15, 74, 15], '#4d5262', 0.1, Q(s * -0.05, 0, 0)), slab([0, 90, s * 60], [14, 16, 42], '#4d5262', 0.1, Q(s * 0.62, 0, 0)), [0, 1, 2, 3].map(i => slab([7.8, 26 + i * 13, s * 82], [0.8, 1.6, 9 - (i % 2) * 3], '#a9bcf0', 1.7))]), slab([0, 104, 0], [16, 13, 62], '#5a6074', 0.1), limb([0, 98, 0], [0, 84, 0], 6, 9, '#6c7388', 0.3, 8), ball([0, 82, 0], [2, 3, 2], '#a9bcf0', 1.7));
/* The eight faces, worn in front of the hero's own */
{
  const face = (col, eye, ...more) => () => prop(ball([5, 1, 0], [3, 6.6, 5.4], col, 0.15), ball([7, 1.4, 0], [1.8, 5, 4], col, 0.15), eye ? mirror(s => ball([8.6, 2.6, s * 2], [0.7, 1, 1], eye, 2)) : [], ...more), slit = (y, w, col) => slab([8.8, y, 0], [0.6, 1, w], col, 2);
  Object.assign(MODEL, {
    face_ghoul: face('#ddd2bd', null, limb([8.6, 4.6, -1.8], [8.9, -1.4, 1.8], 0.6, 0.4, LAMP, 2, 4)),
    face_archer: face('#aeb58a', '#e8ff9a', limb([4, 7, 0], [1, 13, 0], 2.2, 0.3, '#565c50'), slab([6, 7, 0], [4, 1.4, 11], '#3f443b')),
    face_brute: face('#6a6f78', LAMP, slab([4, 9, 0], [6, 8, 13], '#565b64', 0.1), slab([7.4, 9, 0], [0.6, 1.2, 8], '#c9c4b8')),
    face_cultist: face('#e8dcc4', '#ff6a7a', [0, 1, 2].map(i => slab([8.8, -0.6 - i * 1.6, 0], [0.5, 0.7, 5 - i], '#2a2228')), limb([3, 8, 0], [3, 12, 0], 1.8, 1.6, BONE, 0, 7), ball([3, 13.4, 0], [0.9, 1.7, 0.9], LAMP, 2)),
    face_bloat: face('#c9c0a4', '#e8ff9a', [[6, 6, 3], [6, -3, -3.4], [4, 1, 5.4], [6, 7, -2]].map(p => ball(p, 1.9, '#f0ffb8', 1.7))),
    face_shield: face('#6a4c32', null, slit(2.6, 7, '#ffb04a'), [-3, 0, 3].map(z => slab([8.4, 1, z], [0.7, 11, 0.6], '#33261a')), slab([8.6, 6, 0], [1, 1.6, 10], IRON2, 0.8)),
    face_wraith: face('#a3a49e', null, slit(3, 6, '#bfe8f4'), ball([6.6, 1, 0], [2.6, 4, 3.4], '#0b0c10'), limb([4, 6, 0], [-5, 11, 0], 4, 0.3, '#8c8e8a')),
    face_necro: face('#26242c', '#6dffa6', limb([8.6, 0.6, -2], [8.6, -6, -2.4], 0.6, 0.4, '#6dffa6', 2, 4), limb([8.6, 0.6, 2], [8.6, -6, 2.4], 0.6, 0.4, '#6dffa6', 2, 4), robe([[7.6, -4], [6.8, 4], [3, 10]], '#1c1b21', 0, 7, 0.14))
  });
}
const FACE_AT = {}, FACE_V = new THREE.Vector3();
/** Hang the Mask on the head of the hero's figure r. */
function syncFace(r) {
  const k = maskOn(); if (!k || P.dead) return; r.root.updateMatrixWorld(true); r.j.head.getWorldPosition(FACE_V); const q = rigFor(FACE_AT, 'face_' + k); q.material(r.mat === Mat.flash ? Mat.flash : Mat.std); q.root.position.copy(FACE_V); q.root.position.y += 3; q.root.rotation.y = r.root.rotation.y; q.root.scale.setScalar(1.22); q.root.visible = r.root.visible;
}
/** The Mask's own sign in place of an ability's. False when there is none to draw. */
function maskIcon(i) {
  const k = (i === 0 || i === 4) && maskOn(); if (!k) return false; const c = MASKS[k].col, X = i ? 4 : 0;
  if (i) { line([-13, -6, -7, 0, -13, 6], c, 3); } poly([X - 8, -10, X + 8, -10, X + 9, 1, X + 4, 11, X - 4, 11, X - 9, 1], c, 1.5); g.fillStyle = INK;
  if (k === 'ghoul') line([X + 4, -7, X - 4, 6], INK, 2.4); else if (k === 'shield' || k === 'wraith') g.fillRect(X - 6, -4, 12, 3); else { g.fillRect(X - 5, -4, 3, 4); g.fillRect(X + 2, -4, 3, 4); }
  if (k === 'brute') g.fillRect(X - 8, -9, 16, 2); if (k === 'cultist') for (let j = 0; j < 3; j++) g.fillRect(X - 4 + j, 2 + j * 2.4, 8 - j * 2, 1.2); if (k === 'necro') { g.fillRect(X - 4, 1, 1.6, 7); g.fillRect(X + 3, 1, 1.6, 7); } if (k === 'bloat') { oval(X - 4, 5, 2, 2, INK, 0); oval(X + 4, 4, 1.6, 1.6, INK, 0); } if (k === 'archer') line([X, -10, X, -15], c, 2.5);
  return true;
}
ZDRAW.spill = (z, a, inn) => { blob(z.x, z.y, z.r * inn, z.seed, 30, 0.3); g.fillStyle = rgba('#1c1430', 0.75 * a); g.fill(); g.strokeStyle = rgba('#d58bff', 0.8 * a); g.lineWidth = 2.5; g.stroke(); };
/** The Wall Archer's long arrows. */
function longShot(s) { if (s.kind !== 'long') return false; const X = IX(s.x, s.y), Y = IY(s.x, s.y, 24), a = Math.atan2((Math.cos(s.a) + Math.sin(s.a)) * 0.5, Math.cos(s.a) - Math.sin(s.a)); glow(X, Y, 18, s.col, 0.5); g.save(); g.translate(X, Y); g.rotate(a); line([-26, 0, 14, 0], INK, 5); line([-26, 0, 14, 0], s.col, 2.4); poly([22, 0, 12, -4.5, 12, 4.5], '#ffffff', 1); line([-26, 0, -32, -4], s.col, 2); line([-26, 0, -32, 4], s.col, 2); g.restore(); return true; }
/** Over the foes: whose face can be taken now, and how far the hero has got with pulling a Mask off. */
function faceOver() {
  const ev = maskEv(); if (ev && ev.on && !ev.m && !ev.done) for (const e of foes) if (faced(e) && !e.calm && e.hp < e.max * MASK.at && inView(e.x, e.y)) { const X = IX(e.x, e.y), Y = IY(e.x, e.y, 62), q = 26 + Math.sin(gameT * 8) * 4, c = MASKS[e.type].col; glow(X, Y, 40, c, 0.6); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, q * 0.72, q, 0, 0, TAU); g.stroke(); label('Basic attack', X, Y + 48, 14, '#ffffff', 'center', SERIF); }
  if (ev && ev.m && P.unmask > 0.15) { const X = IX(P.x, P.y), Y = IY(P.x, P.y, 74); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(X, Y, 13, 0, TAU); g.stroke(); g.strokeStyle = MASKS[ev.m].col; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, 13, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(P.unmask / MASK.hold, 0, 1)); g.stroke(); }
}
/** Only the edge of a warning, for those who asked for it. */
function faintTele(t) {
  g.strokeStyle = 'rgba(196,212,255,.5)'; g.lineWidth = 1.5; g.beginPath(); if (t.type === 'circle') g.arc(t.x, t.y, t.r, 0, TAU); else if (t.type === 'cone') { g.moveTo(t.x, t.y); g.arc(t.x, t.y, t.r, t.a - t.half, t.a + t.half); g.closePath(); }
  else { const c = Math.cos(t.a), s = Math.sin(t.a), p = (l, w) => [t.x + c * l - s * w, t.y + s * l + c * w]; g.moveTo(...p(0, -t.w)); g.lineTo(...p(t.len, -t.w)); g.lineTo(...p(t.len, t.w)); g.lineTo(...p(0, t.w)); g.closePath(); } g.stroke();
}
/** Bars at the top: the Mask and its cracks, Resonance and how long it waits. Returns true when it drew one. */
function maskHud(cx, y, w) {
  const bar = (f, col, over, under) => { const x = cx - w / 2; label(over, cx, y - 8, 15, col, 'center', SERIF); g.fillStyle = '#0a0908'; g.fillRect(x - 3, y - 3, w + 6, 14); g.fillStyle = '#1d1a14'; g.fillRect(x, y, w, 8); g.fillStyle = col; g.fillRect(x, y, w * clamp(f, 0, 1), 8); label(under, cx, y + 25, 13, '#e6d8c4', 'center'); };
  const m = maskEv(), h = eventHere('hush'), inn = hushed(); if (inn) { g.fillStyle = 'rgba(96,110,160,.13)'; g.fillRect(-4000, -4000, 9000, 9000); }
  if (h && (inn || h.n >= 1)) { bar((h.n || 0) / HUSH.full, '#a9bcf0', inn ? 'Silence Zone' : 'It is still ringing', inn ? `Resonance ${Math.floor(h.n || 0)}` : `Resonance ${Math.floor(h.n)}, ${Math.ceil(h.t)} seconds left`); y += 52; }
  if (m && m.m) bar(m.c / MASK.cracks, MASKS[m.m].col, MASKS[m.m].n, `${m.n || 0} ${m.n === 1 ? 'kill' : 'kills'} banked, ${Math.round((m.n || 0) * MASK.shard * 100)}% more shards`);
}
