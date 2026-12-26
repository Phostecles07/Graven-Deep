/* =====================================================================
   4k. DAMAGE TALLIES: blows add up into one number instead of one each
   ===================================================================== */
/** hold: seconds without a blow before a number leaves. long: the most one number may run. near: how close foes share one. most: numbers for ordinary foes at once. */
const TALLY = { hold: 0.7, fade: 0.35, long: 3, near: 95, most: 5 };
let tallies = [];
const tallyWord = v => { const n = Math.round(v); return n < 10000 ? String(n) : n < 999500 ? (n / 1000).toFixed(n < 99950 ? 1 : 0) + 'k' : n < 999.5e6 ? (n / 1e6).toFixed(n < 99.95e6 ? 1 : 0) + 'M' : n < 999.5e9 ? (n / 1e9).toFixed(n < 99.95e9 ? 2 : 0) + 'B' : (n / 1e12).toFixed(2) + 'T'; };
/** The number a blow on this foe belongs to. Bosses and elites keep their own. Ordinary foes standing together share one. */
function tallyOf(e) {
  const own = !!(e.elite || firm(e)), open = tallies.filter(t => !t.off && t.own === own);
  const mine = open.find(t => t.e === e); if (mine || own) return mine;
  let b = null, bd = open.length >= TALLY.most ? Infinity : TALLY.near;
  for (const t of open) { const d = hypot(t.x - e.x, t.y - e.y); if (d < bd) { bd = d; b = t; } }
  return b;
}
function tally(e, d, crit, dotCol) {
  if (!Save.d.opt.numbers) return;
  let t = tallyOf(e); if (!t) tallies.push(t = { e, own: !!(e.elite || firm(e)), x: e.x, y: e.y, sum: 0, seen: 0, crit: 0, age: 0, idle: 0, off: 0, bump: 0, col: dotCol });
  if (t.e.dead && !e.dead && !t.own) t.e = e; // the pack's number passes to one still standing
  t.sum += d; t.idle = 0; if (crit) t.crit += d;
  if (!dotCol) { t.hit = true; t.bump = 1; }
}
function stepTallies(dt) {
  for (const t of tallies) {
    if (!t.e.dead) { const k = 1 - Math.exp(-dt * 12); t.x = lerp(t.x, t.e.x, k); t.y = lerp(t.y, t.e.y, k); }
    t.age += dt; t.idle += dt; t.bump = Math.max(0, t.bump - dt * 7); t.seen = lerp(t.seen, t.sum, 1 - Math.exp(-dt * 22));
    if (t.off || t.idle > TALLY.hold || t.age > TALLY.long) t.off += dt;
  }
  tallies = tallies.filter(t => t.off < TALLY.fade);
}
