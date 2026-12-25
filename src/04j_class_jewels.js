/* =====================================================================
   4j. CLASS-TWISTED JEWELS: one piece of another class, set in the passive tree
   A tree jewel of its own kind: { c: 'twist', k: the class }. A hero can wear one. P.ct is the class of the one worn. Words are in 02p.
   ===================================================================== */
const TWISTED = { echo: 0.3, late: 0.35, foe: 0.02, foes: 5, near: 170, acid: 36, beat: 1.25, kills: 6, lamp: 10, burst: 26, r: 95 };
const wornTwist = (h = hero()) => Object.values(h.inset || {}).find(j => j.c === 'twist') || null;
/** Riftwarden: armour for each foe standing close. */
const crowdArmor = () => P.ct === 'warden' ? TWISTED.foe * Math.min(TWISTED.foes, near(P.x, P.y, TWISTED.near).length) : 0;
/** The hero has used the ability in slot i. */
function jewelCast(id, i, aim) {
  if (P.ct === 'chrono' && !i) { const at = { x: P.x, y: P.y, aim, far: hypot(P.ax - P.x, P.ay - P.y) }; after(TWISTED.late, () => { ghosts.push({ x: at.x, y: at.y, t: 0.25, m: 0.25, face: aim, col: '#6fe0ff' }); castAgain(id, 0, at, TWISTED.echo); }); }
  if (P.ct === 'blight' && isWorn(i)) { const s = spot(300); puddle('acid', s.x, s.y, TWISTED.acid); }
}
/** Scrivener: critical hits write, and a full name bursts. */
function jewelHit(e, crit) {
  if (P.ct !== 'scriv' || !crit || e.dead) return; write(e, 1); if (!(e.let >= 5)) return; cash(e); ringFx(e.x, e.y, TWISTED.r, '#c9adff', 0.35, 7); burst(e.x, e.y, '#b18cff', 24, 320, 3.5); Snd.play('shatter', 0.1); blast(e.x, e.y, TWISTED.r, TWISTED.burst, { proc: true, col: '#c9adff' });
}
/** Lamplighter: every sixth foe leaves a light behind. */
function jewelKill(e) { if (P.ct !== 'lamp' || e.minion || (P.wicks = (P.wicks || 0) + 1) % TWISTED.kills) return; plantZone({ type: 'lamp', x: e.x, y: e.y, r: 15, t: TWISTED.lamp }, lampMax()); Snd.play('light'); flash(e.x, e.y, 120, '#5fe8b0', 0.3); }
