/* =====================================================================
   4c. PERFECT DODGE AND STAGGER
   Later fights and Oaths hook in through ON, breakPoise and takePoise,
   and any foe given poise with givePoise can be staggered.
   ===================================================================== */
const DODGE_WIN = 0.15, KEEN_FOR = 2, KEEN_DMG = 1.6, STAGGER_FOR = 4, STAGGER_DMG = 1.4, POISE_REST = 5, BOSS_POISE = 100, ELITE_POISE = 30;
const POISE_HIT = { basic: 1, skill: 5, heavy: 12, stun: 10 };   // stun is per second held
const HEAVY = new Set(['lance', 'sand', 'crash', 'bulwark', 'fire', 'raise', 'peal', 'cresc', 'snuff', 'wick', 'strike', 'final', 'stitch', 'unravel']);
/** Things to run on a perfect dodge, fn(attacker or null), and when a foe is staggered, fn(foe). */
const ON = { dodge: [], stagger: [] };
let bullet = 0;                     // real seconds of slowed time left after a perfect dodge

/* ---------- Perfect dodge ---------- */
/** A dash has begun: remember where the hero stood, so a blow that would have landed there counts. */
function markDash() { P.left = P.hitInv > 0 ? null : { x: P.castAt.x, y: P.castAt.y, t: gameT }; }
const dodging = () => !!P.left && gameT - P.left.t < DODGE_WIN + 0.008 + bindWin() + baseWin() && !P.dead;
/** Would this attack have struck the spot the hero just dashed from? */
function dodgedAt(test, src) { if (dodging() && test(P.left)) perfectDodge(src); }
/** A dash that hits pass through, which is every dash but the one that leaves a real gate behind. */
const cleanDash = () => !!P.dash && !P.dash.bare, veiled = () => cleanDash() || P.inv > 0;
/** An attack met the hero mid-dash and passed through. */
function slipped(src) { if (dodging() && veiled()) perfectDodge(src); }
function perfectDodge(src) {
  if (src && src.plain) return; const q = P.left; P.left = null; if (P.dodgeCd > gameT || hushed()) return; P.dodgeCd = gameT + (P.cdm[4] > 0.25 ? 1 : 3);
  P.keen = gameT + KEEN_FOR; P.keenFrom = gameT; P.keenHit = -1; bullet = 0.6; run.dodges = (run.dodges || 0) + 1;
  Snd.play('perfect'); ringFx(q.x, q.y, 74, '#fff2c4', 0.45, 6); flash(P.x, P.y, 190, '#ffe9a8', 0.35); ghosts.push({ x: q.x, y: q.y, t: 0.6, m: 0.6, face: P.aim, col: '#ffe9a8' }); burst(P.x, P.y - 10, '#ffe9a8', 16, 260, 3, 0.5);
  num(P.x, P.y - 18, 'PERFECT', '#ffe9a8', 21); gainSk('agility', 18 * (1 + run.floor * 0.2 + run.tier * 0.3)); teach('keen'); for (const f of ON.dodge) f(src || null);
}
/** Is this hit the empowered one? It has to come from something cast after the dodge. Everyone struck in the same instant shares it. */
function keenHit(o) {
  if (o.dot || o.proc || !(srcAb >= 0 && srcAb !== 4) || !P.castT0 || !(P.castT0[srcAb] >= P.keenFrom)) return false;
  if (P.keenHit === gameT) return true; if (!(P.keen > gameT)) return false;
  P.keen = 0; P.keenHit = gameT; Snd.play('keen'); stop(0.06); shake(5); return true;
}

/* ---------- Poise ---------- */
function givePoise(e, n) { e.poise = e.poiseMax = e.poiseBase = n; e.breaks = 0; }
/** Story keepers start with less, because their heroes have fewer skills to break it with. */
const bossPoise = () => run.mode === 'story' ? 60 + 4 * run.area : BOSS_POISE;
/** Seconds before the same attack or skill can wear down the same foe again, so speed alone cannot keep one staggered. */
const POISE_GAP = { basic: 0.5, skill: 2.5 };
/** Poise lost to one hit. Each cast counts once against each foe, however many times it strikes. */
function hitPoise(e, o, keen) {
  if (srcAb < 0 || srcAb > 3 || !P.castN || (o.proc && !o.dot) || (o.dot && !srcAb)) return; if (P.ties && P.ties.length) tiePoise(e, blowPoise(keen)); impPoise(e, blowPoise(keen)); if (!e.poiseMax) return;
  const by = e.poiseBy || (e.poiseBy = []), n = P.castN[srcAb]; if (by[srcAb] === n) return;
  const at = e.poiseAt || (e.poiseAt = [0, 0, 0, 0]); if (at[srcAb] > gameT) return; at[srcAb] = gameT + (srcAb ? POISE_GAP.skill : POISE_GAP.basic); by[srcAb] = n;
  takePoise(e, blowPoise(keen));
}
/** What the blow being struck takes from poise. */
const blowPoise = keen => (!srcAb && maskOn() === 'brute' ? MASK.slam : POISE_HIT[!srcAb ? 'basic' : HEAVY.has(P.kit[srcAb]) ? 'heavy' : 'skill']) * (keen ? 2 : 1) * oathPoise() * bindPoise() * basePoise();
function takePoise(e, n) {
  if (!e.poiseMax || e.dead || e.stagger > 0 || e.inv > 0 || e.spawn > 0) return;
  e.poise -= n; e.poiseT = POISE_REST; if (n >= 5) e.poiseFx = 0.2; if (e.poise <= 0) breakPoise(e);
}
/** Stagger a foe: whatever it was doing stops, and it takes more damage until it recovers. */
function breakPoise(e, t = STAGGER_FOR) {
  if (e.dead || e.stagger > 0) return; if (bound('knees')) t += BIND.down; e.stagger = e.staggerMax = t; e.breaks = (e.breaks || 0) + 1; e.poise = 0; e.st = 'reel'; e.t = 1e9; e.kx = e.ky = 0;
  for (const q of teles) if (q.owner === e) q.dead = true; sched = sched.filter(s => s.owner !== e); beams = beams.filter(b => b.owner !== e);
  Snd.play('stagger'); stop(0.16); shake(14); flash(e.x, e.y, 380, '#ffe2a0', 0.45); ringFx(e.x, e.y, 170, '#ffd66b', 0.55, 10); burst(e.x, e.y - 20, '#ffe2a0', 44, 420, 4, 0.7);
  num(e.x, e.y - 34, 'STAGGERED', '#ffd66b', 25); for (const f of ON.stagger) f(e);
}
/** Runs down a stagger, or lets poise return when the foe is left alone. */
function tickPoise(e, dt) {
  if (e.poiseFx > 0) e.poiseFx -= dt;
  if (e.stagger > 0) { if ((e.stagger -= dt) <= 0) { e.stagger = 0; if (e.poiseMax) e.poise = e.poiseMax = e.poiseBase * Math.min(2, 1 + 0.25 * e.breaks); rest(e, 0.6); } return; }
  if (e.poise < e.poiseMax && (e.poiseT -= dt) <= 0) e.poise = Math.min(e.poiseMax, e.poise + e.poiseMax * dt);
}
/** Hold a foe still. Anyone with poise loses some for each second, then shrugs off more holds for two seconds after. A keeper cannot be held, so poise is all it loses. */
/** Keepers and Remnants shrug off what would stop or finish anyone else. */
const firm = e => e.boss || e.past || e.duel;
function holdFoe(e, t, how) {
  if (!firm(e)) e[how] = Math.max(e[how], t); if (P.ties && P.ties.length) tieHold(e, t); if (!e.poiseMax) return;
  if (gameT < (e.holdAt || 0)) return; e.holdAt = gameT + t + 2; takePoise(e, t * POISE_HIT.stun * bindPoise() * basePoise());
}
const stunFoe = (e, t) => holdFoe(e, t, 'stun'), freezeFoe = (e, t) => holdFoe(e, t, 'freeze');

/* ---------- Drawing ---------- */
/** Under a keeper's health: its poise, or how long it stays staggered. */
function poiseBar(e, x, y, w) {
  if (!e.poiseMax) return; const down = e.stagger > 0, k = clamp(down ? e.stagger / e.staggerMax : e.poise / e.poiseMax, 0, 1), W = Math.round(w * 0.62), X = x + (w - W) / 2;
  g.fillStyle = '#0a0908'; g.fillRect(X - 3, y - 2, W + 6, 9); g.fillStyle = down ? (Math.floor(gameT * 8) % 2 ? '#fff2c4' : '#ffd66b') : e.poiseFx > 0 ? '#ffffff' : '#c9a35a'; g.fillRect(X, y, W * k, 5);
  if (down) label('Staggered', x + w / 2, y + 24, 14, '#ffd66b', 'center', SERIF);
}
/** Sparks circling the head of anyone staggered, and the gleam on a hero with a blow stored up. */
function poiseOver() {
  for (const e of foes) if (e.stagger > 0 && inView(e.x, e.y)) { const X = IX(e.x, e.y), Y = IY(e.x, e.y, e.boss ? 118 : 74); for (let i = 0; i < 5; i++) { const a = gameT * 4 + i / 5 * TAU, x = X + Math.cos(a) * 30, y = Y + Math.sin(a) * 11; glow(x, y, 13, '#ffd66b', 0.7); poly([x, y - 5, x + 3.5, y, x, y + 5, x - 3.5, y], '#fff2c4', 0); } }
  if (!P.dead && P.keen > gameT) { const X = IX(P.x, P.y), Y = IY(P.x, P.y, 32), k = (P.keen - gameT) / KEEN_FOR; glow(X, Y, 46, '#ffe9a8', 0.45); g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, 31, 40, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); }
}
Object.assign(SOUNDS, {
  perfect: s => { s.tone(1320, 1310, 0.5, 'sine', 0.12); s.tone(1980, 1970, 0.6, 'sine', 0.08, 0.05); s.tone(420, 90, 0.55, 'triangle', 0.12); s.noise(0.4, 5200, 500, 0.09, 'bandpass', 2); },
  keen: (s, p) => { s.tone(1760 * p, 700, 0.18, 'triangle', 0.12); s.noise(0.16, 6000, 900, 0.2, 'bandpass', 1.2); s.tone(110, 40, 0.25, 'sine', 0.3); },
  stagger: s => { s.noise(0.5, 3200, 120, 0.4); s.tone(160, 30, 0.7, 'sine', 0.5); for (const [f, d] of [[660, 0], [495, 0.07], [330, 0.15]]) s.tone(f, f * 0.96, 0.6, 'triangle', 0.12, d); }
});
