/* =====================================================================
   6e. THE UNWRITTEN: how it fights
   First it takes a worn skill for a while and uses it, as a mirrored caster (see 5e). Then it borrows one attack from each Lord. Last it rubs out the view.
   It runs on the hooks of the Lords in 6d. e.took is the stolen skill, e.turn whose attack comes next, e.blank how much of the view is gone, 0 to 1. e.due is an attack that must come next.
   ===================================================================== */
/** In here nothing cheats death. */
const lastWord = () => !!(run && run.map && run.map.uber);
function pageBorn(e) {
  const l = (Save.d.felled || []).filter(k => LORD_KEYS.includes(k)); e.order = l.length ? l : LORD_KEYS.slice(); e.turn = 0; e.blank = 0; e.nextT = 1.5; e.uber = !!e.boss.uber; if (e.uber) e.pace = PAGE.pace;
  Object.assign(e, { far: true, who: e.boss.n, step(a, d, t) { t = Math.max(0.05, t); e.slide = { a, v: d / t, t }; }, mend(k) { const top = e.max * [1, 0.66, 0.33][e.phase]; const v = Math.min(top - e.hp, e.max * k * PAGE.mend); if (v > 0) { e.hp += v; num(e.x, e.y - 40, '+' + Math.round(v), '#7dff9a', 18); } } });
}

/* ---------- First part: your skill, in its hands ---------- */
function takeSkill(e) {
  const l = wornSlots().filter(i => !cutOff(i)), fresh = l.filter(i => i !== e.lastTook), i = l.length ? pick(fresh.length ? fresh : l) : 0; if (!i) { e.nextT = 2; return; }
  const id = P.kit[i]; e.took = { i, id, t: PAGE.hold }; e.due = 'taken'; e.lastTook = i; (P.cut || (P.cut = {}))[i] = gameT + PAGE.hold; if (id === 'rewind') P.mark = null;
  Snd.play('scratch'); Snd.play('clank', 0.2); bolt(P.x, P.y - 14, e.x, e.y - 40, PAGE_COL); burst(P.x, P.y - 10, PAGE_COL, 26, 260, 3, 0.7); num(P.x, P.y - 24, `${ABIL[id].n} is gone`, '#ff8a90', 17);
}
/** The skill comes home. early: before its time, because the thief was brought down. */
function giveBack(e, early) {
  const q = e.took; if (!q) return; e.took = e.due = null; e.nextT = PAGE.rest; if (P.cut) P.cut[q.i] = 0;
  if (P.dead) return; if (early) P.cd[q.i] = 0; bolt(e.x, e.y - 40, P.x, P.y - 14, '#fff2c4'); num(P.x, P.y - 24, `${ABIL[q.id].n} is yours again`, '#fff2c4', 16); Snd.play('ding', 0.1);
}
ATK.taken = e => {
  const q = e.took; if (!q) return ATK.cone(e); num(e.x, e.y - 64, ABIL[q.id].n, '#ff9aa6', 17); const fast = ABIL[q.id].cd < 2; mirrorCast(e, q.id); if (fast) after(0.7, () => mirrorCast(e, q.id), e); after(0.9, () => done(e, 1.5), e);
};

/* ---------- Second part: what the four taught it ---------- */
/** One attack from each Lord. Every one gives back how long it lasts. */
const BORROW = {
  hale(e) { castRiders(e, e.uber ? 1 : 2); return e.uber ? 2.2 : 3.4; }, corvane(e) { hourWarn(e); return 1.8; }, isham(e) { castDrawn(e); return 1.8; },
  /** A fire is left somewhere near, and then the frost takes everyone who is not beside it. */
  merrow(e) {
    let p = null; for (let i = 0; i < 24 && !p; i++) { const q = roomPoint(e.room, 90), d = dist(q, P); if (d > 170 && d < 400) p = q; } p = p || roomPoint(e.room, 90); Snd.play('light');
    zones.push({ type: 'lastfire', by: e, x: p.x, y: p.y, r: PAGE.fire, t: PAGE.frost, m: PAGE.frost, age: 0, seed: rand(99) }); return PAGE.frost + 0.3;
  }
};
ZONE.lastfire = (z, dt) => {
  if (z.by.dead || z.by.stagger > 0) { z.t = 0; return; } z.t += dt * (1 - (z.by.tm || 1)); if (z.t > dt || z.gone) return; z.gone = 1; const out = q => hypot(q.x - z.x, q.y - z.y) > z.r;
  Snd.play('shatter'); shake(9); flash(P.x, P.y, 620, '#d3f0fa', 0.45); ringFx(z.x, z.y, z.r + 40, '#d3f0fa', 0.5, 9); if (dodging() && out(P.left)) perfectDodge(z.by); if (out(P) && hurt(z.by.dmg * 1.35, null, { by: z.by })) P.slow = Math.max(P.slow, 1.2);
};
function borrowOne(e) { const k = e.order[e.turn++ % e.order.length]; num(e.x, e.y - 64, LORDS[k].full, LORD_BITS[k].col, 17); return BORROW[k](e); }
ATK.borrow = e => { let t = borrowOne(e); if (e.uber) t = Math.max(t, borrowOne(e)); after(t, () => done(e, 1.1), e); };
/** The same again under another name, since no keeper uses one attack twice running. */
ATK.borrow2 = e => ATK.borrow(e);

/* ---------- Every step ---------- */
LORD_TICK.unwritten = (e, t, dt) => {
  if (P.dead) { e.took = null; return; } if (e.stagger > 0) return;
  if (!e.phase) { if (e.took) { if ((e.took.t -= dt) <= 0) giveBack(e); } else if ((e.nextT -= dt) <= 0) takeSkill(e); }
  if (e.phase > 1) { e.blank = Math.min(1, e.blank + dt / (e.uber ? PAGE.closeFull : PAGE.close)); if (e.blank >= 1 && (e.eatT = (e.eatT || 0) - dt) <= 0) { e.eatT = 0.5; hurt(P.st.maxHp * PAGE.eat * 0.5, e, { flat: true, dot: true }); } }
};
LORD_MOVE.unwritten = (e, t) => { const s = e.slide; if (!s) return false; moveBody(e, Math.cos(s.a) * s.v * t, Math.sin(s.a) * s.v * t, 30); if ((s.t -= t) <= 0) e.slide = null; return false; };
ON.stagger.push(e => {
  if (e.lord !== 'unwritten') return; shots = shots.filter(s => s.by !== e); giveBack(e, true);
  if (e.phase > 1 && e.blank > 0) { e.blank = Math.max(0, e.blank - PAGE.back); num(e.x, e.y - 66, 'written back', PAGE_COL, 18); Snd.play('scratch'); }
});
/** What is left of it goes with the part that made it. */
function pageClean(e) { giveBack(e); mirrorHush(e); e.slide = null; e.blank = 0; }
