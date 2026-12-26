/* =====================================================================
   4. COMBAT: world state, stats, damage, effects, loot
   ===================================================================== */
let P = null;                       // player
let run = null;                     // current run
let foes = [], shots = [], teles = [], zones = [], rings = [], beams = [], parts = [], nums = [], items = [], orbs = [], corpses = [], pets = [], ghosts = [], echoes = [], sched = [], flashes = [];
const Cam = { x: 0, y: 0, shake: 0, sx: 0, sy: 0, zoom: 1 };
let acting = null;                  // foe whose code is running, credited for its projectiles
let castShare = 1;                       // share of its strength that what is happening now has. Less than 1 for a repeated cast
let spotNow = null;                 // where a repeated cast is happening, when that is not where the hero stands
let echoTag = null;                 // the Chronomancer cast behind this blow, for the Oath of the Sundial
let hitstop = 0, hitstopCd = 0, gameT = 0, slowmo = 0, redFlash = 0;

const bn = id => (run && !ul('cup') && run.boons[id]) || 0;
const uq = id => P.uniq[id] || 0;

function clearWorld() { foes = []; shots = []; teles = []; zones = []; rings = []; beams = []; parts = []; nums = []; items = []; orbs = []; corpses = []; pets = []; ghosts = []; echoes = []; sched = []; flashes = []; tallies = []; bullet = 0; }

/* ---------- Derived stats from class, Sanctuary, items and boons ---------- */
function computeStats() {
  const C = CLASSES[P.cls], s = { dmg: 0, aspd: 0, crit: 5, critDmg: 60, hp: 0, armor: 0, move: 0, cdr: 0, area: 0, res: 0, regen: 0, luck: 0, hpP: 0, dmgM: 0, dot: 0, thorns: 0, leech: 0, boss: 0, shard: 0, xp: 0, own: 0, bor: 0 };
  P.uniq = {}; P.ult = null; P.un = null; P.epi = {}; P.bind = {}; P.syl = {}; P.word = null; P.imp = {};
  for (const k of SLOTS) { const it = P.gear[k]; if (!it) continue; for (const a of itemStats(it)) s[a[0]] += a[1]; for (const u of powersOf(it)) P.uniq[u] = (P.uniq[u] || 0) + 1; if (it.ult) P.ult = it.ult; if (it.une) (P.un || (P.un = {}))[it.une] = 1; if (it.epi) P.epi[it.epi] = Math.max(P.epi[it.epi] || 0, isBase(it, 'wire') ? 2 : 1); if (it.bind) P.bind[it.bind] = 1; for (const k of it.syl || []) P.syl[k] = 1; if (it.word) P.word = it.word; if (it.imp && !it.mute) P.imp[it.imp] = 1; }
  readBases(s); readBrands(); deepBag(s); s.luck += Save.up('luck') * 12; s.crit += Save.up('prec') * 3 + (bn('dark') ? 25 : 0);
  const st = P.st = {};
  st.dmg = (1 + s.dmg / 100) * (1 + Save.up('might') * 0.05) * Math.pow(1.5, bn('glass')) * C.dmg;
  st.aspd = 1 + s.aspd / 100; st.crit = s.crit / 100; st.critDmg = 1 + s.critDmg / 100;
  st.maxHp = Math.round((C.hp + s.hp) * (1 + Save.up('vit') * 0.08) * Math.pow(0.7, bn('glass')) * (bn('titan') ? 1.25 : 1));
  st.armor = Math.min(0.6, s.armor / 100); st.move = C.move * (1 + s.move / 100 + Save.up('swift') * 0.03) * (bn('lead') ? 0.88 : 1);
  st.cdr = Math.max(0.35, (1 - Math.min(0.5, s.cdr / 100)) * Math.pow(0.7, bn('rush')));
  st.area = (1 + s.area / 100) * (bn('titan') ? 1.35 : 1); st.res = 1 + s.res / 100; st.regen = s.regen / 5; st.luck = s.luck / 100;
  st.maxCharge = 4 + Save.up('warden1'); st.r = 14 * (bn('titan') ? 1.3 : 1);
  deepStats(st, s); st.raw = s; countFlasks();
  if (P.hp > st.maxHp) P.hp = st.maxHp;
}
const frenzy = () => bn('frenzy') && P.frenzyT > 0 ? P.frenzy * 0.04 : 0;

/* ---------- Feedback ---------- */
function shake(v) { Cam.shake = Math.min(26, Cam.shake + v * Save.d.opt.shake); }
function stop(t) { if (hitstopCd > 0) return; hitstop = Math.max(hitstop, t); hitstopCd = 0.12; }
/** One particle. There are thousands a minute, so spent ones are used again instead of being thrown away. */
const oldMotes = [];
function mote(x, y, vx, vy, col, size, t, m, grav) { const p = oldMotes.pop() || {}; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.col = col; p.size = size; p.t = t; p.m = m; p.grav = grav; parts.push(p); }
/** Drop what is over from a list without making a new one. Only for the end of a step, when nobody is still walking through it. */
function weed(l, keep) { let n = 0; for (let i = 0; i < l.length; i++) if (keep(l[i])) l[n++] = l[i]; l.length = n; return l; }
function burst(x, y, col, n, spd = 200, size = 3, life = 0.5, grav = 0) {
  if (parts.length > 900) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) { const a = rand(TAU), v = spd * rand(0.25, 1); mote(x, y, Math.cos(a) * v, Math.sin(a) * v, col, size * rand(0.5, 1.3), life * rand(0.5, 1), life, grav); }
}
function spray(x, y, ang, spread, col, n, spd = 300, size = 3, life = 0.4) {
  if (parts.length > 900) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) { const a = ang + rand(-spread, spread), v = spd * rand(0.3, 1); mote(x, y, Math.cos(a) * v, Math.sin(a) * v, col, size * rand(0.5, 1.3), life * rand(0.5, 1), life, 0); }
}
function flash(x, y, r, col, t = 0.18) { flashes.push({ x, y, r, col, t, m: t }); }
/** A word or a number that floats off. The same word is not said twice in one place. Damage to foes goes through tally() instead. */
function num(x, y, txt, col, size = 15) { if (!Save.d.opt.numbers || nums.length > 40 || nums.some(n => n.txt === txt && n.t > 0.25 && hypot(n.x - x, n.y - y) < 170)) return; nums.push({ x: x + rand(-10, 10), y: y - 26, txt, col, size, t: 0.8, vx: rand(-30, 30), vy: -95 }); }
function ringFx(x, y, r, col, t = 0.35, w = 5) { rings.push({ fx: true, x, y, r: 6, max: r, col, t, m: t, w }); }
function bolt(x1, y1, x2, y2, col) { flashes.push({ line: true, x: x1, y: y1, x2, y2, col, t: 0.16, m: 0.16, seed: rand(99) }); }
/** Run something later. The ability that scheduled it stays credited when it lands. */
function after(t, fn, owner) { sched.push({ t, fn, owner, ab: srcAb, part: castShare, at: spotNow }); }

/* ---------- Damaging foes ---------- */
function hitFoe(e, dmg, o = {}) {
  if (L.duel && !e.duel) return 0;   // whoever waits outside the circle is left out of it
  if (e.glass && !glassHit(e, o)) return 0;
  const sly = slyHit(e, o); if (e.calm) rouse(e); e.spite = gameT + 4; if (e.dead || e.spawn > 0 || e.inv > 0) { if (e.inv > 0 && !o.dot) num(e.x, e.y, 'immune', '#9fb3d9', 12); return 0; }
  let d = dmg * P.st.dmg * sly; if (P.lesser && srcAb === 2) d *= WAY_SHARE; if (!o.proc || o.dot) d *= deepMult(e, o);
  if (e.vuln > 0) d *= 1.35; if (P.cls === 'bell') d *= 1 + P.res * 0.03;
  if (e.inStasis) d *= 1.2; if (e.stagger > 0) d *= STAGGER_DMG; const keen = keenHit(o); if (keen) d *= KEEN_DMG;
  d *= nameMult(e) * oathMore(e, o) * baseMult(e, o) * castShare * bindDmg() * impDmg(); if (uq('lastStand') && P.hp < P.st.maxHp * 0.35) d *= 1.45;
  if (uq('giant') && (e.elite || firm(e))) d *= 1.35;
  if (o.proj && bn('split')) d *= 0.8;
  const crit = !o.dot && (o.crit || chance(P.st.crit + gem('keen') / 100 + oathCrit(e, o)));
  if (ks('doom') && !o.dot) d *= crit ? 1.4 : 0.7;
  if (crit) d *= P.st.critDmg; else if (bn('wounds') && !o.dot) d *= 0.85;
  const brand = brandMult(e, o, crit); d *= brand;   // whatever a blow sets off is worked out without it, and gets its own
  // Oathguards block from the front unless vulnerable
  if (e.type === 'shield' && !o.dot && !(e.vuln > 0) && !(e.stun > 0) && o.ang !== undefined && Math.abs(angDiff(o.ang + Math.PI, e.face)) < 1) { d *= 0.3; Snd.play('clank', .08); spray(e.x + Math.cos(e.face) * 18, e.y + Math.sin(e.face) * 18, e.face, 0.6, '#ffe9b0', 4, 260, 2); }
  if (e.wardHp > 0) { const a = Math.min(e.wardHp, d); e.wardHp -= a; d -= a * 0.75; if (e.wardHp <= 0) { ringFx(e.x, e.y, 60, '#7fc6ff'); Snd.play('shatter'); } }
  if (e.linked) d *= 0.6; if (e.guard) d *= guardTakes(e); if (e.lord) d = lordTakes(e, d); if (e.past) d *= pastTakes(e); if (e.borne && e.borne.takes) d *= e.borne.takes; if (e.duel) d = 0;
  d *= rand(0.93, 1.07); d = faceGuard(e, o, d); const lost = run.tor && e.boss && !e.minion ? torTakes(e, d) : d, real = Math.min(lost, Math.max(0, e.hp)); e.hp -= lost; run.dealt += d; const own = d / brand; deepHit(e, real, crit, o, brand); hushHit(e, real); if (e.hp > 0) hitPoise(e, o, keen); if (P.oath) oathHit(e, own, crit, o);
  if (bn('blood')) heal(own * 0.03, true);
  if (!o.dot) {
    e.flash = 0.09; e.aggro = true;
    const a = o.ang === undefined ? angTo(P, e) : o.ang;
    if (o.kb && !e.heavy && !e.boss) { e.kx += Math.cos(a) * o.kb; e.ky += Math.sin(a) * o.kb; }
    spray(e.x, e.y - 8, a, 0.7, crit ? '#fff3c0' : (o.col || '#ffffff'), crit ? 9 : 4, crit ? 420 : 260, crit ? 3.4 : 2.4, 0.32);
    if (!e.duel && !(e.lord && !d)) tally(e, d, crit);
    Snd.play(crit ? 'crit' : 'hit', crit ? 0.06 : 0.04);
    if (crit) { stop(0.035); shake(2); }
    if (!o.proc) { procs(e, own, crit, o); kitHit(e, own); nameHit(e, own, crit); wordHit(e, own, crit); jewelHit(e, crit); if (P.un) unHit(e); baseHit(e, dmg, o); if (crit) impCrit(); if (e.borne) borneStruck(e); }
  } else if (d > 0) tally(e, d, false, o.col || '#b5ef5c');
  if (uq('execute') && !firm(e) && e.hp > 0 && e.hp < e.max * 0.15) { e.hp = 0; num(e.x, e.y - 14, 'EXECUTED', '#ff9d6b', 13); }
  if (e.hp <= 0 && !e.dead) killFoe(e, o);
  return d;
}
/** On-hit item and boon effects. Procs carry proc:true so they can never recurse. */
function procs(e, d, crit, o) {
  const raw = d / P.st.dmg;
  if (crit && uq('critRes')) gainRes(0.05);
  if (crit && bn('wounds')) after(0.35, () => { if (!e.dead) { hitFoe(e, raw * 0.6, { proc: true, col: '#ff9ad0' }); } });
  if (uq('ignite') && chance(0.2)) e.burn = Math.max(e.burn, 3);
  if (uq('bounce')) {
    let from = e; const done = [e];
    for (let i = 0; i < uq('bounce'); i++) {
      const n = nearFoe(from.x, from.y, 210, done); if (!n) break;
      bolt(from.x, from.y - 10, n.x, n.y - 10, '#bfe9ff'); hitFoe(n, raw * 0.4, { proc: true, col: '#bfe9ff' }); done.push(n); from = n;
    }
  }
  if (uq('lance') && ++P.hitCount % 10 === 0) after(0.12, () => { if (!e.dead) { bolt(e.x + 30, e.y - 420, e.x, e.y, '#ffd66b'); flash(e.x, e.y, 90, '#ffd66b'); Snd.play('zap'); hitFoe(e, 27, { proc: true, crit: true }); } });
}
function nearFoe(x, y, r, not = []) { let b = null, bd = r; for (const e of foes) { if (e.dead || e.spawn > 0 || not.includes(e)) continue; const d = hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; }
/** Damage every foe in a circle. Returns how many were struck. */
function blast(x, y, r, dmg, o = {}) {
  let n = 0;
  for (const e of foes.slice()) if (!e.dead && !(e.spawn > 0) && hypot(e.x - x, e.y - y) < r + e.r) { n++; hitFoe(e, dmg, Object.assign({ ang: Math.atan2(e.y - y, e.x - x) }, o)); if (o.fn) o.fn(e); }
  for (const p of L.props.slice()) if (hypot(p.x - x, p.y - y) < r + p.r) hitProp(p, dmg);
  return n;
}
function killFoe(e, o = {}) {
  if (e.duel) { e.hp = e.max; return; } if (e.dead || (e.past && pastClimbs(e))) return; e.dead = true; run.kills++; Save.d.kills++; P.killT = 0;
  const F = e.boss ? null : FOES[e.type];
  burst(e.x, e.y - 6, e.boss ? '#ffcf7a' : e.elite ? ELITE[e.elite[0]].col : L.biome.torch, e.boss ? 120 : e.elite ? 40 : 14, e.boss ? 620 : 300, 4, 0.7);
  burst(e.x, e.y - 6, '#b3203a', e.boss ? 60 : 12, 240, 4, 0.6, 500);
  Snd.play(e.boss ? 'boom' : 'kill', 0.05); stop(e.boss ? 0.3 : e.elite ? 0.11 : 0.04); shake(e.boss ? 24 : e.elite ? 9 : 3);
  if (e.ring && L.ring) L.ring.worth += F.cost;
  if (e.boss) { slowmo = 1.3; flash(e.x, e.y, 520, '#ffe2b0', 0.6); }
  corpses.push({ x: e.x, y: e.y, r: e.r, t: 22, rot: rand(TAU), type: e.boss ? 'boss_' + e.boss.art : e.body || e.type, elite: !!e.elite }); if (corpses.length > 40) corpses.shift();
  // class and item hooks
  baseKill(e); deepKill(e); brandKill(e); unKill(e); fuseKill(e); twistKill(e); oathKill(e); dropNames(e); atlasKill(e); chaseKill(e); sealKill(e); impKill(e); wordKill(e); cupFill(e); graveKill(e); listKill(e); jewelKill(e); tieKill(e);
  if (P.over > 0) { P.overKills++; P.over = Math.min(P.over + 0.35, 8); }
  if (uq('leech')) heal(P.st.maxHp * 0.02);
  if (uq('dashKill')) P.cd[4] = Math.max(0, P.cd[4] - 0.6);
  if (bn('frenzy')) { P.frenzy = Math.min(10, P.frenzy + 1); P.frenzyT = 5; }
  if (bn('volatile') && !e.boss) { const x = e.x, y = e.y; flash(x, y, 90, '#ff9b52', 0.3); after(0.22, () => { ringFx(x, y, 95, '#ffb35c'); burst(x, y, '#ff9b52', 14, 300); Snd.play('boom', 0.09); shake(3); blast(x, y, 90, 14 * bn('volatile') * (1 + run.floor * 0.12), { proc: true, col: '#ffb35c' }); }); }
  if (e.elite && e.elite.includes('splitting') && !e.mini) for (let i = 0; i < 3; i++) { const c = spawnFoe('mite', e.x + rand(-20, 20), e.y + rand(-20, 20), { quick: true }); c.room = e.room; }
  if (e.boss) return bossDown(e); if (e.past) return pastDown(e);
  if (e.chilly) thaw(e); if (e.minion) return; eventKill(e); if (e.bare) return;
  if (mm('burst')) zones.push({ type: 'hot', x: e.x, y: e.y, r: 46, t: 2.6, age: -0.25, seed: rand(99), dmg: 6 * dmgScale() });
  if (e.elite && run.mode === 'map' && chance(0.12 * (1 + bounty()))) dropMap(e.x, e.y, run.map.t + (chance(0.2) ? 1 : 0));
  dropShards(e.x, e.y, F.sh * (e.elite ? 4 : 1), foeShards());
  if (!bn('blood') && chance(e.elite ? 0.6 : 0.055)) orbs.push({ kind: 'hp', x: e.x, y: e.y, vx: rand(-60, 60), vy: rand(-60, 60), t: 20, v: 0.12 });
  if (e.elite && listShut()) return; if (e.elite) for (let i = (poured('loud') ? 2 : 1) + (run.tor && chance(TOR.more * run.tor) ? 1 : 0); i > 0; i--) dropItem(e.x, e.y, bn('elite') ? 2 : 1); else if (chance(0.055 * (1 + 0.7 * bn('swarm')) * (1 + bounty()))) dropItem(e.x, e.y);
}
/** more: a bonus of its own, added to the others. */
function dropShards(x, y, n, more = 0) {
  n *= shardRate(more);
  scatter(x, y, Math.floor(n) + (chance(n % 1) ? 1 : 0));
}
function scatter(x, y, left) {
  while (left > 0) { const v = left > 12 ? 5 : left > 5 ? 2 : 1; left -= v; const a = rand(TAU), s = rand(60, 190); orbs.push({ kind: 'shard', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 60, v }); }
}

/* ---------- Damaging the player ---------- */
function hurt(amt, src, o = {}) {
  if (!o.dot && !o.env) slipped(src || o.by);
  if (P.dead || P.inv > 0 || P.grave || run.state !== 'play') return false; if (P.door && doorStops(src || o.by, o)) return false;
  if (!o.dot && P.hitInv > 0) return false;
  if (L.duel) return duelHurt(src || o.by, o.dot || o.env);
  if (lateHurt(amt, src, o)) return true;
  if (!o.dot && uq('ward') && P.wardT <= 0) { P.wardT = 8; P.hitInv = 0.4; ringFx(P.x, P.y, 60, '#d9f3ff'); Snd.play('ward'); num(P.x, P.y, 'warded', '#d9f3ff', 15); return false; }
  if (P.oath && oathWards(src || o.by, o, amt)) return false;
  // flat: the harm is already worked out, so only what the hero does about it can change it
  let d = o.flat ? amt : amt * borneDmg(src || o.by) * 1.25 * Math.pow(1.36, run.tier) * (run.tor ? o.dot || o.env ? Math.sqrt(torHurt()) : torHurt() : 1) * (ks('paradox') ? 1.15 : 1) * (mm('cruel') ? 1.25 : 1) * Math.pow(1.2, bn('rush'));
  if (o.env) d *= (bn('vault') ? 2 : 1) * (mm('jagged') ? 1.6 : 1); const whole = d;
  if (!o.flat) { d *= 1 - Math.min(0.75, P.st.armor + oathArmor() + epiArmor() + crowdArmor() + impArmor()); if (bn('lead')) d *= 0.65; if (ks('stone')) d *= 0.8; } if (P.bulwark > 0) { P.absorbed += d * 0.5; d *= 0.5; }
  if (P.cls === 'warden') {
    const crowd = P.crowd || 0; d *= 1 - Math.min(0.5, crowd * 0.08);
    if (src && !src.dead && src.hp && !o.dot) { const back = (6 + amt * 0.5) * (1 + crowd * 0.15) * (Save.up('warden3') ? 2 : 1); bolt(P.x, P.y - 10, src.x, src.y - 10, '#ffb06b'); hitFoe(src, back, { proc: true, col: '#ffb06b' }); }
  }
  if (P.stand > 0) d *= 0.6; d = epiTakes(d, o.dot); d = shellTakes(wardTakes(twistTakes(d * nameTough() * oathTough() * bindTakes(src || o.by) * impTakes() * (P.un ? unTakes(src || o.by) : 1)))); d = buckleTakes(sylBlow(d, o.dot), src || o.by, o.dot); if (impStops(d, o.dot) || (P.un && unStops(d, o.dot))) return false; if (P.oath) oathStore(whole - d);
  P.hp -= d; wordHurt(o.dot); run.taken += d; deepHurt(d, src || o.by, o.dot); fuseHurt(d, src || o.by, o.dot); { const by = src || o.by; if (by && o.flat) mStruck(by, o.dot); }
  if (!o.dot) {
    run.struck = (run.struck || 0) + 1; guardStruck(); oathStruck(); maskStruck(); hushStruck(); P.hitInv = 0.45; P.flash = 0.12; redFlash = Math.min(1, 0.35 + d / P.st.maxHp * 2); shake(5 + d * 0.25); stop(0.05); Snd.play('hurt', 0.1);
    burst(P.x, P.y - 10, '#e0304a', 12, 260, 3.5, 0.5, 300); num(P.x, P.y, '-' + Math.round(d), '#ff5a6e', 20);
    if (bn('frenzy')) P.frenzy = 0;
    if (uq('nova')) { ringFx(P.x, P.y, 150, CLASSES[P.cls].col); blast(P.x, P.y, 150, 22, { proc: true, kb: 260 }); }
  } else { P.dotN = (P.dotN || 0) + d; redFlash = Math.max(redFlash, 0.22); if (!(P.dotT > gameT)) { num(P.x, P.y, '-' + Math.max(1, Math.round(P.dotN)), '#ff5a6e', 14); P.dotN = 0; P.dotT = gameT + 0.4; } }
  if (P.hp <= 0) {
    if (lastWord()) playerDies(src || o.by); else if (ul('second')) { if (!graveOpens(src || o.by)) playerDies(src || o.by); } else if (oathDeath() || twistDeath() || nameDeath() || unDeath()) { /* back on their feet */ } else if (Save.up('wind') && !run.winded) { run.winded = true; P.hp = P.st.maxHp * 0.5; P.inv = 2; flash(P.x, P.y, 420, '#fff', 0.5); ringFx(P.x, P.y, 320, '#fff', 0.6); blast(P.x, P.y, 260, 40, { kb: 500 }); shots = shots.filter(s => s.mine); toast('Second Breath'); Snd.play('mythic'); }
    else playerDies(src || o.by);
  }
  return true;
}
/** drink: from a draught, the only healing that Heart of the Vein lets through. */
function heal(v, quiet, drink) { if (P.dead || P.grave || frozen() || (ul('vein') && !drink)) return; v *= (mm('dry') ? 0.6 : 1) * impHeal(); const b = P.hp; P.hp = Math.max(b, Math.min(healCap(), P.hp + v)); wordOver(v - (P.hp - b)); if (!quiet && P.hp - b >= 1) num(P.x, P.y, '+' + Math.round(P.hp - b), '#7dff9a', 17); }
/** How much of its resource a hero can hold. */
const resMax = () => P.cls === 'warden' ? P.st.maxCharge : P.cls === 'bell' ? 8 : 100;
/** What a skill costs this hero. Borrowed skills are paid for in the hero's own resource, as a share of the whole. */
function costOf(id) { if (word('marrow') || impFree()) return 0; const A = ABIL[id], k = (id === 'lamp' && P.night > 0) || (id === 'well' && P.wells) ? 0 : A.cost || 0; return !k || A.cls === P.cls ? k : resMax() * (A.cls === 'warden' ? 0.25 : k / 100); }
/** Grant a fraction of the class resource. */
function gainRes(f) {
  if (P.cls === 'warden') P.res = Math.min(P.st.maxCharge, P.res + f * P.st.maxCharge * P.st.res);
  else if (P.cls === 'chrono') addEntropy(f * 100);
  else P.res = Math.min(resMax(), P.res + f * resMax() * P.st.res);
}

/* ---------- Props, chests, shrines ---------- */
function hitProp(p, dmg) {
  if (p.dead || p.use || (p.hp -= dmg) > 0) return; p.dead = true; L.props.splice(L.props.indexOf(p), 1); impSmash();
  gainSk('delving', 4); if (p.kind === 'barrel') {
    const x = p.x, y = p.y; flash(x, y, 60, '#ffb35c', 0.25);
    after(0.12, () => { Snd.play('boom', 0.08); shake(8); stop(0.05); ringFx(x, y, 125, '#ffb35c'); flash(x, y, 190, '#ff8a3d', 0.3); burst(x, y, '#ff9b52', 40, 460, 4); blast(x, y, 120, 34 * (1 + run.floor * 0.2), { proc: true, kb: 380 }); if (hypot(P.x - x, P.y - y) < 95) hurt(14, null, { env: true }); });
  } else {
    Snd.play('crate', 0.05); burst(p.x, p.y, p.kind === 'urn' ? '#b98a63' : '#8a6a48', 12, 230, 4, 0.5, 400);
    if (chance(0.3)) dropShards(p.x, p.y, 1); if (chance(0.045) && !bn('blood')) orbs.push({ kind: 'hp', x: p.x, y: p.y, vx: 0, vy: 0, t: 20, v: 0.1 });
  }
}
/** k: how many times over the coffer pays, 0 for an empty one. */
function openChest(p, k = 1) {
  mark(p); gainSk('delving', 40 * (1 + run.floor * 0.2 + run.tier * 0.3)); p.use = null; p.open = true; p.kind = 'openchest'; if (k !== 1) num(p.x, p.y - 30, k ? 'DOUBLE' : 'empty', k ? '#ffd66b' : '#a79f8f', 21);
  if (!k) { Snd.play('crate'); burst(p.x, p.y, '#8a6a48', 14, 160, 3, 0.6); return; } Snd.play('clear'); burst(p.x, p.y, '#ffd66b', 40, 340, 3, 0.8); flash(p.x, p.y, 200, '#ffd66b', 0.4);
  for (; k > 0; k--) { chaseRoll(p.x, p.y, CHASE.chest); dropMat(p.x, p.y, 2); findGem(p.x, p.y, 0.45); if (run.mode === 'map' && chance(0.25)) dropMap(p.x, p.y, run.map.t); dropItem(p.x, p.y + 20, 1); dropItem(p.x, p.y + 20); dropShards(p.x, p.y, 8 + run.floor * 2); }
}
function useProp(p) {
  if (p.node) return startWork(p);
  if (p.kind === 'chest' && atl('toss') && !Save.d.way.toss) return say([['', 'You could open it. Or you could toss a coin for it: twice what is inside, or nothing at all.']], null, [{ t: 'Open it', fn: () => openChest(p) }, { t: 'Toss the coin', fn: () => { Save.d.way.toss = 1; openChest(p, fated(5) < 0.5 ? 2 : 0); } }]);
  if (p.kind === 'chest') return openChest(p);
  mark(p); if (p.kind === 'shrine') { p.use = null; p.spent = true; Snd.play('heal'); ringFx(p.x, p.y, 160, '#7dff9a', 0.7); burst(p.x, p.y, '#7dff9a', 50, 240, 3, 1); heal(P.st.maxHp * 0.6); P.potions = P.maxPotions; }
}

/* ---------- Item generation ---------- */
function rollRarity(min = 0) {
  const l = 1 + P.st.luck + (run.floor - 1) * 0.12 + run.tier * 0.12 + (run.tor ? run.tor * TOR.rar : 0) + (run.rar || 0), x = Math.random();
  const my = 0.018 * l, ep = 0.095 * l, ra = 0.33 * l;
  return Math.max(min, x < my ? 3 : x < my + ep ? 2 : x < my + ep + ra ? 1 : 0);
}
function makeItem(rar, slot = pick(SLOTS)) {
  const it = { slot, rar, lvl: run.floor, pl: Math.min(22, run.floor - 1 + run.tier * 1.1), stats: [[IMPLICIT[slot][0], 1]] };
  const made = makeBase(it); for (let i = 0; i < RARITY[rar].aff; i++) addAffix(it); if (chance(0.12 + rar * 0.06)) it.sock = chance(0.25) ? 2 : 1;
  if (rar === 3 || (rar === 2 && chance(0.35))) it.uniq = pick(Object.keys(UNIQUES).filter(k => k === 'bounce' || !SLOTS.some(s => s !== slot && P.gear[s] && P.gear[s].uniq === k)));
  if (run.tor) tormented(it);
  const word = made || pick(SLOT_NAMES[slot]);
  it.name = it.uniq && rar === 3 ? UNIQUES[it.uniq][0] + ', ' + word : pick(ITEM_PRE) + ' ' + word + (rar > 0 ? ' ' + pick(ITEM_SUF) : '');
  return recalc(it);
}
const itemScore = it => it ? Math.round((it.sock || 0) * 6 + itemStats(it).reduce((s, a) => s + a[1] * STATS[a[0]][4], 0) + (powersOf(it).length + (it.ult ? 3 : 0) + (it.une ? 8 : 0) + (it.epi ? 1 : 0) + (it.over ? 1 : 0) + (it.bind ? 1 : 0)) * 38 + (it.syl ? sylScore(it) : 0) + (it.brand ? brandScore(it) : 0) + (it.imp ? IMP_SCORE[IMPRINTS[it.imp].q] : 0)) : 0;
function dropItem(x, y, min = 0) {
  const it = makeItem(rollRarity(min)); if (ul('load')) return loadPays(it, x, y); if ((atl('uncarved') && it.rar < 3) || melts(it, x, y)) return; const a = rand(TAU);
  items.push({ it, x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, z: 0, vz: 260, seed: rand(9) });
  Snd.play(it.rar === 3 ? 'mythic' : it.rar > 0 ? 'drop' : 'ui', 0.1); if (it.rar === 3) { shake(6); flash(x, y, 300, RARITY[3].col, 0.6); }
}
/** Put on something from the ground. The caller has already found room for the old piece. */
function equip(g) {
  P.gear[g.it.slot] = g.it; lift(g);
  const b = P.st.maxHp; computeStats(); if (P.st.maxHp > b) P.hp += P.st.maxHp - b;
  Snd.play('equip'); burst(P.x, P.y - 10, hue(g.it), 16, 180); toast(g.it.name, hue(g.it)); if (g.it.base) teach('base');
}
function salvage(g) { if (g.it.ult || g.it.une) { Snd.play('deny', 0.3); num(g.x, g.y, 'not that one', hue(g.it), 14); return; } items.splice(items.indexOf(g), 1); const v = scrapItem(g.it); bank(v); num(g.x, g.y, '+' + v + ' shards', '#9fe8ff', 15); Snd.play('crate'); burst(g.x, g.y, hue(g.it), 18, 220); }
/** Shards earned. In a map that is not finished they are only carried. */
function bank(v) { const w = onWay(); if (w && !w.done) w.carry = (w.carry || 0) + v; else Save.d.shards += v; run.shards += v; }
