/* =====================================================================
   7i. THE CHISEL DUEL: Crowther the stone-cutter, one to one, inside a circle
   Nothing here costs health. A perfect dodge takes one letter off his name and a stagger takes three.
   Each of his hits locks one of the hero's skills, and the fourth ends it.
   How a duel stands is kept in duelBook(), the map event itself or, in the story, camp().f.duel:
     prize  he has lost, and a line is still to be cut     done  it is over, one way or the other
   L.duel: { x, y, r: the circle, e: Crowther, left: letters, hits, story, hp: the hero's health at the start }
   Save.d.crow counts wins, for everyone in the save file.
   ===================================================================== */
const CROW = 'CROWTHER', DUEL_R = 250, DUEL_POISE = 50, DUEL_HITS = 4, DUEL_LOCK = 60, LINE_STEP = 0.25, LINE_CUTS = 3;
/** The circle's prop, for a map event or the story. */
function duelGround(lv, r, st) {
  clearCircle(lv, r, DUEL_R); if (st && st.done) return;
  lv.props.push(Object.assign({ x: r.px, y: r.py, hp: 1e9, room: r, seed: 0, sealed: true, go: 'duel' }, st && st.prize ? DUEL_STONE : DUEL_MAN));
}
const DUEL_MAN = { kind: 'npc_crowther', npc: 'crowther', r: 12, use: 'Speak to the stone-cutter' }, DUEL_STONE = { kind: 'duelstone', npc: null, r: 16, use: 'Choose a line to cut' };
EVENTS.duel = {
  from: 7, odds: () => 0.05, words: 'the Chisel Duel',
  build(lv, ev, from, boss) { const r = pick(eventRooms(lv, from, boss)); if (r) { r.claimed = 1; duelGround(lv, r, ev); } }
};
const duelBook = () => { if (run.mode !== 'story') return eventHere('duel'); const f = camp().f; return f.duel || (f.duel = {}); };
/** Run something in a moment, once nothing else is on screen. */
const soon = (t, fn) => after(t, () => { if (P.dead) return; if (UI.open || run.state !== 'play') soon(0.4, fn); else fn(); });

GO.duel = p => {
  const st = duelBook(); if (!st || st.done || L.duel) return; if (st.prize) return UI.show('chisel'); if (P.fight > gameT) { Snd.play('deny', 0.3); num(P.x, P.y, 'not with them so close', '#ffb06b', 13); return; }
  const story = run.mode === 'story';
  say([['crowther', story ? 'A mason, with a chisel. I have not seen one of those since they shut the yard. Do you know how to use it?' : Save.d.crow ? 'You again. The same eight letters, and the same three skills. Sit down or stand up.' : 'You cut names in. I cut them out. There are eight letters in mine and three skills in your hands. Shall we see who runs out first?'],
    ['', `He draws a circle on the floor with his heel. Your weapon will not hurt him. A perfect dodge takes one letter off his name, and a stagger takes three. ${story ? 'He says he will only lock one of your skills. This is practice, and losing costs nothing.' : `Each time he hits you, one of your skills is locked. The fourth hit ends it, and leaves you with 1 health.`}`]], null,
  [{ t: 'Step into the circle', fn: () => startDuel(p) }, { t: 'Not today', fn: () => {} }]);
};
function startDuel(p) {
  const e = Object.assign(baseFoe(p.x, p.y, 15), { type: 'crowther', duel: 1, heavy: true, room: null, spd: 150, dmg: 1, who: 'Crowther', face: angTo(p, P), t: 1.5, cuts: 0 }); e.max = e.hp = 1e6; givePoise(e, DUEL_POISE); foes.push(e);
  L.props = L.props.filter(q => q !== p); L.duel = { x: p.x, y: p.y, r: DUEL_R, e, left: CROW.length, hits: 0, story: run.mode === 'story', hp: P.hp, prop: p }; Snd.play('seal'); Snd.play('scratch'); shake(6); ringFx(p.x, p.y, DUEL_R, '#e8e2d2', 0.7, 8);
}
function tickDuel(dt) {
  const R = L.duel; if (!R) return; if (ringHold(P, R, P.st.r)) P.dash = P.zip = null; if (P.mark) ringHold(P.mark, R, P.st.r); P.fight = Math.max(P.fight || 0, gameT + 0.5);
  for (const e of foes) if (!e.dead && !e.wait && ringHold(e, R, e.r, e !== R.e)) { e.pull = null; if (e !== R.e) e.kx = e.ky = 0; }
}

/* ---------- His name, and the hero's skills ---------- */
function chip(n) {
  const R = L.duel; n = Math.min(n, R.left); for (let i = 0; i < n; i++) { const [x, y] = letterAt(R, CROW.length - R.left + i); burst(x, y, '#e8e2d2', 16, 200, 3, 0.7, 260); } R.left -= n; for (let i = 0; i < n; i++) if (!Music.sting('letter', { wait: i * 0.14 })) Snd.play('scratch'); num(R.e.x, R.e.y - 44, n === 1 ? 'a letter' : `${n} letters`, '#ffe9c0', 18); if (!R.left) endDuel(true);
}
/** Where a letter of the name lies on the circle. */
const letterAt = (R, i) => { const a = -Math.PI / 2 + i / CROW.length * TAU; return [R.x + Math.cos(a) * R.r, R.y + Math.sin(a) * R.r, a]; };
ON.dodge.push(src => { if (L.duel && src === L.duel.e) chip(1); });
ON.stagger.push(e => { if (L.duel && e === L.duel.e) chip(3); });
/** Is the skill in this slot locked? */
const cutOff = i => !!P.cut && P.cut[i] > gameT;
/** What hurt() does while a duel is on: only his blows count, and they cost a skill, never health. */
function duelHurt(by, dot) {
  const R = L.duel; if (dot || by !== R.e) return false; R.hits++; P.hitInv = 1; P.flash = 0.12; redFlash = 0.6; shake(9); stop(0.06); Snd.play('hurt', 0.1); burst(P.x, P.y - 10, '#e8e2d2', 18, 260, 3.5, 0.5, 300);
  const open = [1, 2, 3].filter(i => P.kit[i] && !cutOff(i)); if (open.length && !(R.story && R.hits > 1)) { const i = pick(open); (P.cut = P.cut || {})[i] = 1e12; num(P.x, P.y - 14, `${ABIL[P.kit[i]].n} is locked`, '#ff8a90', 16); Snd.play('clank'); }
  if (R.hits >= DUEL_HITS) endDuel(false); return true;
}
/** The circle is gone, however it went: he leaves, and everyone who stood waiting goes on where they stopped. */
function clearDuel() { const e = L.duel.e; L.duel = null; mirrorHush(e); e.dead = true; for (const q of foes) if (q.tm === 0) q.tm = 1; }
function endDuel(won) {
  const R = L.duel, e = R.e, st = duelBook(), p = R.prop; clearDuel(); foes = foes.filter(q => q !== e); shots = shots.filter(s => s.by !== e); Input.clear();
  burst(e.x, e.y, '#e8e2d2', 50, 260, 4, 0.9, 300); ringFx(R.x, R.y, R.r, won ? '#ffd89a' : '#a79f8f', 0.8, 8);
  if (won) {
    P.cut = null; Save.d.crow = (Save.d.crow || 0) + 1; st.prize = 1; addMat('chisel'); eventPays(R.x, R.y); if (onWay()) findSeal(R.x, R.y, PULL_DROP.duel); toast('He leaves you a Name Chisel', MATS.chisel.col, 3); L.props.push(Object.assign(p, DUEL_STONE)); Snd.play('mythic'); flash(R.x, R.y, 380, '#ffd89a', 0.5);
    const l = [['crowther', Save.d.crow === 1 ? 'Well cut. That is a tidy hand. Show me something you are wearing, and pick a line. I will cut it deeper, or cut you another.' : 'There it goes again. It grows back, you know. Pick your line.']];
    if (Save.d.crow === 5) l.unshift(['crowther', 'Five times. All right. You have earned a straight answer. I do not cut names out for the king. He only signed for it.'], ['crowther', 'There is something under the Deep that never had a name, and it wants to know what they taste like. I call it the Unwritten. It has never complained.']);
    soon(0.9, () => say(l, () => { if (!duelBook().done) UI.show('chisel'); }));
  } else if (R.story) { P.cut = null; P.hp = Math.max(P.hp, R.hp); L.props.push(p); soon(0.6, () => say([['crowther', 'You go too early. Everybody does. Wait until the red is nearly full, and then go. I will be here if you want another try.']])); }
  else { st.done = 1; for (const i of [1, 2, 3]) if (cutOff(i)) P.cut[i] = gameT + DUEL_LOCK; P.hp = 1; P.inv = Math.max(P.inv, 1.5); Snd.play('die', 0.2); soon(0.6, () => say([['crowther', 'That is four. Your hands will remember in a minute. They always do.'], ['', 'He rubs out the circle with his boot, and goes.']])); }
  Save.write();
}

/* ---------- How he fights: one clear red mark at a time ---------- */
/** In the order he adds them: two to begin with, and one more for every two letters lost. Each runs until rest(). */
const DUEL_ATK = {
  cut(e) { // a long stroke, and he follows it
    const a = angTo(e, P); e.face = a; tele('line', { x: e.x, y: e.y, a, len: Math.min(270, rayDist(e.x, e.y, a, 270)), w: 20 }, 0.7, t => { Snd.play('swing', 0.08); spray(e.x, e.y, a, 0.2, '#e8e2d2', 16, 620, 4); strike(t, 1, e); e.st = 'slide'; e.la = a; e.t = 0.22; }, e);
  },
  round(e) { const go = t => { Snd.play('slam', 0.1); shake(5); ringFx(e.x, e.y, 125, '#e8e2d2', 0.35, 7); strike(t, 1, e); duelRest(e); }; tele('circle', { x: e.x, y: e.y, r: 125 }, 0.8, go, e); },
  chips(e) { // three splinters of stone
    const a = angTo(e, P), n = [-0.3, 0, 0.3]; e.face = a; n.forEach((o, i) => tele('line', { x: e.x, y: e.y, a: a + o, len: rayDist(e.x, e.y, a + o, 420), w: 5, thin: true }, 0.65, () => { foeShot(e.x, e.y - 6, a + o, 430, 1, { kind: 'arrow', r: 8 }); if (!i) { Snd.play('eshot'); duelRest(e); } }, e));
  },
  letters(e) { // three cuts where the hero stands, one after another
    for (let i = 0; i < 3; i++) after(i * 0.62, () => { tele('circle', { x: P.x, y: P.y, r: 64 }, 0.75, t => { Snd.play('scratch'); Snd.play('slam', 0.1); shake(4); burst(t.x, t.y, '#e8e2d2', 18, 300, 4, 0.5, 300); strike(t, 1, e); if (i === 2) duelRest(e); }, e); }, e);
  },
  strikeout(e) { // crossed out: two lines through the hero, the full width of the circle
    const R = L.duel, q = rand(TAU); [0, 1.57].forEach((o, i) => { const a = q + o, x = P.x - Math.cos(a) * 500, y = P.y - Math.sin(a) * 500, m = (R.x - x) * Math.cos(a) + (R.y - y) * Math.sin(a), h = Math.sqrt(Math.max(0, R.r * R.r - Math.pow((R.x - x) * Math.sin(a) - (R.y - y) * Math.cos(a), 2)));
      tele('line', { x: x + Math.cos(a) * (m - h), y: y + Math.sin(a) * (m - h), a, len: h * 2, w: 18 }, 0.9, t => { beams.push({ fx: true, x: t.x, y: t.y, x2: t.x + Math.cos(a) * t.len, y2: t.y + Math.sin(a) * t.len, w: 16, col: '#e8e2d2', t: 0.25, m: 0.25 }); if (!i) Snd.play('lance', 0.1); strike(t, 1, e); if (i) duelRest(e); }, e); });
  }
};
const duelAttacks = left => Object.keys(DUEL_ATK).slice(0, 2 + Math.floor((CROW.length - left) / 2));
/** He is a little quicker with each letter gone, and slower in the story, where the hero is still learning him. */
const duelRest = e => rest(e, (run.mode === 'story' ? 1.9 : 1.5) - 0.06 * (L.duel ? CROW.length - L.duel.left : 0));
function duelThink(e, dt, d, see, a) {
  const R = L.duel; if (!R) return; e.poiseT = POISE_REST;   // nothing he loses comes back, so heroes with light hits can stagger him too
  if (e.st === 'wind') return; if (e.st === 'slide') { moveBody(e, Math.cos(e.la) * 620 * dt * e.tm, Math.sin(e.la) * 620 * dt * e.tm, 15); if (e.t <= 0) duelRest(e); return; }
  e.face = a; if (e.t <= 0) { const l = duelAttacks(R.left).filter(k => k !== e.last && !(k === 'round' && d > 175)), k = e.last = pick(l.length ? l : ['cut']); windup(e); DUEL_ATK[k](e); return; }
  if (d > 110) steer(e, a, e.spd, dt); else if (d < 60) steer(e, a + Math.PI, e.spd * 0.6, dt); else { if (chance(dt * 0.5)) e.strafe *= -1; steer(e, a + e.strafe * 1.57, e.spd * 0.45, dt); }
}
FOES.crowther = { n: 'Crowther', r: 15, cost: 1, sh: 0, heavy: true }; AI.crowther = duelThink;

/* ---------- The prize: one line of something worn ----------
   a: [stat, value, roll, times raised]. The roll runs from 0 to 1 over the affix's range. */
const cuttable = it => !!it && !locked(it);
const canRaise = (it, i) => cuttable(it) && isAff(it.stats[i] || []) && it.stats[i][2] < 1 && (it.stats[i][3] || 0) < LINE_CUTS;
const canRecut = (it, i) => cuttable(it) && isAff(it.stats[i] || []) && !isGilt(it, it.stats[i]);
function raiseLine(it, i) { if (!canRaise(it, i)) return false; const a = it.stats[i]; a[2] = Math.min(1, a[2] + LINE_STEP); a[3] = (a[3] || 0) + 1; recalc(it); return true; }
function recutLine(it, i) { if (!canRecut(it, i)) return false; const has = it.stats.map(a => a[0]), k = pick(Object.keys(STATS).filter(q => !has.includes(q))); if (!k) return false; it.stats[i] = [k, 1, roll(sm())]; recalc(it); return true; }
/** The line as it would be once raised. */
const raised = (it, i) => { const q = Object.assign({}, it, { stats: it.stats.map(a => a.slice()) }); raiseLine(q, i); return q.stats[i]; };
function spendDuel() { const st = duelBook(); delete st.prize; st.done = 1; L.props = L.props.filter(p => p.kind !== 'duelstone'); const b = P.st.maxHp; computeStats(); if (P.st.maxHp > b) P.hp += P.st.maxHp - b; Save.write(); }

/* ---------- The first herb of the Orchard ---------- */
/** One tonic each hero may brew for nothing: 1 while it waits, 2 once it is drunk up. */
const freeBrew = () => camp().f.still === 1;
function firstHerb() { if (run.mode !== 'story' || AREAS[run.area].ch !== 1 || camp().f.still) return; camp().f.still = 1; toast('The still in the Sanctuary owes you one free tonic', '#c4ff5e', 4); }

/** The king's last words. */
const LAST_WORDS = [['osmer', 'I only asked for the one stone. The rest was not my idea. Something under the floor wanted the names, and it asked so politely, and I was so tired.']];
PEOPLE.crowther = 'Crowther';
Object.assign(LESSONS, {
  duel: { t: 'A stone-cutter', art: 'npc_crowther', p: () => ['He duels with chisels. Your damage does nothing to him, so do not hurry. Dash at the last moment to take a letter off his name, or wear down the thin bar over his head to take three.', 'If you win, he cuts one line on something you are wearing: deeper, or into another.'] }
});
