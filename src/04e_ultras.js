/* =====================================================================
   4e. ULTRA UNIQUES: how they drop, and the rules each one changes
   P.ult is the one the hero wears. Words and odds are in 02j.
   ===================================================================== */
const CUP_FOR = 20, CUP_MAX = 3, CUP_DEPTH = 5, CLAP_FOR = 10, CLAP_LEAST = 6, SHELL_REST = 4, SHELL_DAZE = 1.5, WAY_COST = 0.06, WAY_OWED = 2, WAY_SHARE = 0.6, SLY = 4;
/** Is the hero wearing this one? */
const ul = id => !!P && P.ult === id;

/* ---------- Finding them ---------- */
/** Which one this keeper can drop here, or null. */
function ultraOf(e) { if (run.mode !== 'map' || run.map.t < SWAY_FROM) return null; const i = BOSSES.indexOf(e.boss); return Object.keys(ULTRAS).find(k => ULTRAS[k].lord ? ULTRAS[k].lord === e.lord && !!ULTRAS[k].uber === !!e.uber : ULTRAS[k].guard ? ULTRAS[k].guard === e.guard : ULTRAS[k].boss === i) || null; }
const ultraRate = k => ultraOdds(ULTRAS[k], run.map.t) * (atl('trophy') ? 1.25 : 1);
function rollUltra(e) {
  const k = ultraOf(e); if (!k) return; const luck = Save.d.luck, p = ultraRate(k), x = luck[k] || 0;
  if (Math.random() >= ultraNow(p, x)) { luck[k] = Math.min(1, x + p / 3); if (luck[k] > 0.999) luck[k] = 1; return; }
  luck[k] = 0; Save.d.ultras[k] = 1; const it = makeUltra(k); items.push({ it, x: e.x, y: e.y + 24, vx: 0, vy: 90, z: 0, vz: 320, seed: rand(9) });
  Snd.play('mythic'); shake(16); flash(e.x, e.y, 700, ULTRA_COL, 1); ringFx(e.x, e.y, 320, ULTRA_COL, 1.1, 12); toast(it.name, ULTRA_COL, 5); teach('ultra');
}
/** It is marked as a favourite from the start, so nobody breaks one by mistake. */
function makeUltra(id) { const U = ULTRAS[id], it = makeItem(3, U.slot); delete it.uniq; delete it.uniq2; delete it.cls; dropBase(it); it.ult = id; it.name = U.n; it.fav = 1; return recalc(it); }
/** Another one is already worn somewhere else. */
const ultraClash = it => (!!it.ult && SLOTS.some(s => s !== it.slot && hero().gear[s] && hero().gear[s].ult)) || wordClash(it) || handsFull(it);
/** Which rule that breaks. */
const clashSay = it => handsFull(it) ? 'your weapon needs both hands' : it.word ? 'one True Word at a time' : 'one Ultra at a time';

/* ---------- The Drunk Cup ---------- */
function cupFill(e) {
  if (!ul('cup') || !e.elite) return; const C = P.cup || (P.cup = {});
  for (const k of e.born || e.elite) { if (!(C[k] > gameT) && cupHeld().length >= CUP_MAX) delete C[cupHeld().reduce((a, b) => C[b] < C[a] ? b : a)]; C[k] = gameT + CUP_FOR; num(P.x, P.y - 24, ELITE[k].n, ELITE[k].col, 17); } Snd.play('ward', 0.2);
}
const cupHeld = () => ul('cup') && P.cup ? Object.keys(P.cup).filter(k => P.cup[k] > gameT) : [];
const cupHas = k => ul('cup') && !!P.cup && P.cup[k] > gameT;

/* ---------- The Silent Clapper ---------- */
const clapFull = () => Math.max(CLAP_LEAST, CLAP_FOR * P.st.cdr);
/** Skills share one clock, started by the first one used. */
function clapCd(i) { const m = clapFull(); if (!(P.clap > 0)) P.clap = m; P.cd[i] = P.clap; P.cdm[i] = m; }
ON.dodge.push(() => { if (!ul('clapper') || phantom) return; P.clap = 0; for (let i = 1; i < 4; i++) P.cd[i] = 0; Snd.play('gong', 0.2); ringFx(P.x, P.y, 130, '#e8dcc0', 0.5, 5); });

/* ---------- Heart of the Vein ---------- */
/** What the shell leaves of a blow. The one that breaks it goes no further. */
function shellTakes(d) {
  if (!ul('vein')) return d; P.shellT = gameT + SHELL_REST; if (!(P.shell > 0) || !(d > 0)) return d;
  P.shell -= d; if (P.shell > 0) { if (d > 2) Snd.play('clank', 0.1); return 0; }
  P.shell = 0; P.daze = SHELL_DAZE; P.dash = P.zip = null; P.vx = P.vy = 0; Snd.play('stagger'); shake(12); ringFx(P.x, P.y, 120, '#ff8420', 0.5, 9); burst(P.x, P.y - 10, '#ff8420', 34, 360, 4, 0.6, 200); num(P.x, P.y - 24, 'BROKEN', '#ffb45a', 22); return 0;
}
const dazed = () => P.daze > 0;

/* ---------- The Sword That Knows the Way ---------- */
/** After any dash with it: the price is paid, and what was paid cannot be healed for a while. */
function wayPaid() { const v = P.st.maxHp * WAY_COST; P.hp = Math.max(1, P.hp - v); P.cd[4] = 0; P.cdm[4] = 0.15; (P.owed || (P.owed = [])).push([gameT + WAY_OWED, v]); }
/** The most health a hero can be healed to right now. */
function healCap() { if (!P.owed || !P.owed.length) return P.st.maxHp; P.owed = P.owed.filter(q => q[0] > gameT); return Math.max(1, P.st.maxHp - P.owed.reduce((s, q) => s + q[1], 0)); }
/** Where the dash ends: the second worn skill, for nothing, at part of its strength. hitFoe reads P.lesser. */
function wayCast() {
  const i = 2, id = P.kit[i]; if (!ul('sword') || !id || P.dead || cutOff(i) || P.zip) return; const c = P.cd.slice(), m = P.cdm.slice(), r = P.res;
  P.k = 1; P.lesser = true; P.castAt = { x: P.x, y: P.y }; P.castN[i]++; P.castT0[i] = gameT; srcAb = i; CAST[id](ABIL[id]); srcAb = -1; P.cd = c; P.cdm = m; P.res = Math.max(P.res, r);
}

/* ---------- Struck From the Record ---------- */
/** The first blow on a foe that has noticed nothing. Everyone caught by the same blow counts. Ask before the foe is roused. */
function slyHit(e, o) { if (!ul('record') || o.dot || e.sly || firm(e) || !(e.calm || e.woke === gameT)) return 1; e.sly = 1; num(e.x, e.y - 20, 'STRUCK', ULTRA_COL, 16); return SLY; }
/** Healing draughts the hero can still drink. */
const draughts = () => ul('record') || frozen() ? 0 : P.potions;

function tickUltra(dt) {
  tickLordUltras(dt); tickUnerased(dt); tickStoryUltras(dt); tickWords(dt);
  if (P.daze > 0) P.daze -= dt; if (P.clap > 0) P.clap -= dt;
  if (ul('vein')) { const m = P.st.maxHp; if (P.shell === undefined) P.shell = m; if (P.shell > m) P.shell = m; if (P.shell < m && !(P.shellT > gameT)) { P.shell = m; Snd.play('ward', 0.3); ringFx(P.x, P.y, 60, '#ffb45a'); } } else P.shell = undefined;
}
