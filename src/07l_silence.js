/* =====================================================================
   7l. SILENCE ZONES: one or two rooms on the way to the guardian where nothing is heard and no outline is drawn
   ev: { n: Resonance, 0 to HUSH.full, t: seconds it will still wait outside }
   Which rooms they are comes from the map's seed. Keepers' halls are never among them.
   ===================================================================== */
EVENTS.hush = {
  from: 5, odds: () => 0.1, words: 'a Silence Zone',
  build(lv, ev, from, boss) {
    const way = wayTo(from, boss), fit = eventRooms(lv, from, boss).filter(r => way.includes(r)); if (!fit.length) return; const a = pick(fit), b = way[way.indexOf(a) + 1]; lv.hush = chance(0.5) && fit.includes(b) ? [a, b] : [a];
    for (const r of lv.hush) { r.claimed = 1; lv.traps = lv.traps.filter(t => !inRoom(r, t.x, t.y, t.kind === 'vent' ? -160 : 0)); for (const s of doorways(r)) lv.props.push({ kind: 'husharch', x: s.x, y: s.y, r: -90, hp: 1e9, room: r, seed: 0, rot: s.rot, sealed: false, use: null }); }
  },
  tick(dt, ev) {
    if (P.dead || !L.hush) return; if (hushed()) { ev.t = HUSH.keep; return; }
    if (!(gameT < (this.at || 0)) && run.state === 'play') { this.at = gameT + 0.5; if (!inFight() && L.props.some(p => p.kind === 'husharch' && dist(p, P) < 260)) teach('hush'); }
    // Outside, it waits for somebody with poise to break, and lets go by itself when its time is up
    if (ev.n > 0 && ev.n < HUSH.least) ev.n = Math.max(0, ev.n - dt * 2);
    if (ev.n >= HUSH.least && ((ev.t -= dt) <= 0 || foes.some(e => e.poiseMax && !e.dead && !e.calm && !e.wait && !(e.spawn > 0) && !(e.inv > 0) && !(e.stagger > 0) && dist(e, P) < HUSH.r * 0.8 && canSee(e, P)))) loosen(ev);
  }
};
/** The openings of a room: where they are and which way one walks through. */
function doorways(r) {
  const l = []; for (const [flat, side] of [[true, r.y0 - 1], [true, r.y1 + 1], [false, r.x0 - 1], [false, r.x1 + 1]]) {
    const at = r.doors.filter(d => flat ? d[1] === side : d[0] === side).map(d => flat ? d[0] : d[1]).sort((a, b) => a - b); let run = [];
    for (const v of [...at, 1e9]) { if (run.length && v !== run[run.length - 1] + 1) { const m = ((run[0] + run[run.length - 1]) / 2 + 0.5) * T, s = (side + 0.5) * T; l.push(flat ? { x: m, y: s, rot: Math.PI / 2 } : { x: s, y: m, rot: 0 }); run = []; } run.push(v); }
  } return l;
}
/** Is the hero standing in the silence? */
const hushed = () => !!L && !!L.hush && !!P && !P.dead && L.hush.some(r => inRoom(r, P.x, P.y));
/** How to draw a foe's warning: 1 as always, 2 as a thin line, 0 not at all. Keepers are never silent. */
const warnShown = t => !L.hush || (t.owner && t.owner.boss) || !hushed() ? 1 : Save.d.opt.faint ? 2 : 0;
/** Damage dealt in the silence. Each foe gives its share once, however it is worn down. */
function hushHit(e, real) {
  if (!L.hush || e.minion || e.bare || !hushed()) return; const ev = eventHere('hush'); if (!ev) return; const add = Math.min(1 - (e.rung || 0), real / e.max); if (add <= 0) return;
  e.rung = (e.rung || 0) + add; ev.n = Math.min(HUSH.full, (ev.n || 0) + add * (e.elite ? HUSH.elite : HUSH.each) * (Save.d.opt.faint ? HUSH.faint : 1) * (1 + famN('linen') * BASE.linen.hush));
}
function hushStruck() { if (!hushed()) return; const ev = eventHere('hush'); if (ev && ev.n) ev.n = Math.max(0, ev.n - HUSH.struck); }
/** All that was held breaks out at once. */
function loosen(ev) {
  const k = ev.n / HUSH.full; ev.n = 0; Snd.quiet(false); Snd.play('gong'); Snd.play('boom'); shake(8 + 14 * k); stop(0.08); flash(P.x, P.y, 460, '#c4d4ff', 0.5); for (const [m, t] of [[1, 0.5], [0.75, 0.65], [0.5, 0.8]]) ringFx(P.x, P.y, HUSH.r * m, '#c4d4ff', t, 10 * m);
  num(P.x, P.y - 30, 'RESONANCE', '#c4d4ff', 22); blast(P.x, P.y, HUSH.r, HUSH.dmg * k, { proc: true, kb: 380 * k, col: '#c4d4ff', fn: e => takePoise(e, HUSH.blow * k) });
}
/** Falling ends whatever was held or worn. */
function eventsFall() { breakMask(true); const ev = eventHere('hush'); if (ev) ev.n = 0; }
