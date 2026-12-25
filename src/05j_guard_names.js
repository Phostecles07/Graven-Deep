/* =====================================================================
   5j. WHAT THE GUARDIANS' NAMES DO. Words and numbers are in 02q_wax.js
   ===================================================================== */
/** Which name a keeper gives up, or undefined. */
const nameFrom = e => { if (e.lord || e.guard) return NAMES[e.lord || e.guard] && (e.lord || e.guard); const i = BOSSES.indexOf(e.boss); return Object.keys(NAMES).find(k => NAMES[k].boss === i); };
/** Files from before these names: a Guardian that has already fallen gives its name up once. Its Ultra Unique was found, or has been missed at least once. */
function mendNames() { const d = Save.d, l = Object.keys(GUARDS).filter(k => d.ultras[GUARDS[k].ult] || d.luck[GUARDS[k].ult] > 0); if (l.length) { const b = nameBook(); for (const k of l) if (!b[k]) b[k] = 1; } }

/** ink: every third worn skill. It waits on the brink while nobody is near. */
function inkSpit() {
  if (!has('ink') || (P.inkN = (P.inkN || 0) + 1) < 3) return; P.inkN = 0; if (!foes.some(e => awake(e) && !e.calm && dist(e, P) < 520)) { P.inkN = 2; return; }
  Snd.play('eshot', 0.1); for (let i = 0; i < 4; i++) seeker(P.x, P.y, 18 * nameK('ink'), { col: '#a193f0', kind: 'shard', r: 10 });
}
/** ringer: the bell of a Perfect Dodge. */
ON.dodge.push(() => {
  if (!has('ringer')) return; const r = 240, keep = srcAb; srcAb = -1; Snd.play('gong'); shake(6); ringFx(P.x, P.y, r, '#e8dcc0', 0.5, 9); ringFx(P.x, P.y, r * 0.6, '#e8dcc0', 0.35, 5);
  blast(P.x, P.y, r, 36 * nameK('ringer'), { proc: true, kb: 120, col: '#e8dcc0', fn: e => { stunFoe(e, 1); e.rung = gameT + 5; } }); srcAb = keep;
});
const nameRung = e => e.rung > gameT && has('ringer') ? 1 + nameBell(nameD('ringer')) * nameShare('ringer') : 1;
/** ore: plates that grow back one at a time. */
const platesTake = () => P.plates > 0 && has('ore') ? 1 - P.plates * namePlate(nameD('ore')) * nameShare('ore') : 1;
function growPlates(dt) { if (!has('ore')) { P.plates = 0; P.plateT = 0; return; } if ((P.plates || 0) >= PLATE_MOST) return; P.plateT = (P.plateT || 0) + dt; if (P.plateT < PLATE_REST) return; P.plateT = 0; P.plates = (P.plates || 0) + 1; Snd.play('clank', 0.2); }
function breakPlate() {
  if (!(P.plates > 0)) return; P.plates--; P.plateT = 0; const keep = srcAb; srcAb = -1; Snd.play('shatter', 0.1); burst(P.x, P.y - 10, '#ffb45a', 18, 340, 4, 0.5, 300); ringFx(P.x, P.y, 150, '#ffb45a', 0.3, 6); blast(P.x, P.y, 150, 34 * nameK('ore'), { proc: true, kb: 200, col: '#ffb45a' }); srcAb = keep;
}
/** Where a plate hangs, for the picture. */
const plateAt = i => { const a = gameT * 1.1 + i * TAU / PLATE_MOST; return { x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 30 }; };
