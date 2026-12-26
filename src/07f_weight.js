/* =====================================================================
   7f. NAMESTONES IN MAPS, CARRIED SHARDS AND THE WEIGHT OF NAMES
   All of it is kept on the open way, Save.d.way:
     hold   chase currencies found since then, in the same danger. See 04n_chase.js
     carry  Soul Shards picked up since the last Namestone. Banked by a stone, by finishing the map, or by leaving it.
     fell   the Remnant of a hero who fell here, and the shards it holds. See 06b_remnant.js
     hands  the names each hero took in, by class. They are fixed from then on, and the Weight with them.
     rests  how many rests the stone has given.
   ===================================================================== */
/** Weight for each cut of depth. */
const WEIGHT = { small: 2, great: 5, max: 100, fallen: 20 };
const STONE_RESTS = 2, WEIGHT_HASTE = 0.25, WEIGHT_PAY = 0.5;
const nameWeight = (k, d) => !k ? 0 : d * (NAMES[k].lord || NAMES[k].guard ? LORD_WEIGHT : NAMES[k].el ? WEIGHT.small : WEIGHT.great);
/** An Over-Carved name weighs half. */
const overWeight = (k, d) => Math.round(nameWeight(k, d) / 2);
const handWeight = h => Math.min(WEIGHT.max, nameWeight(h.g, h.gd) + nameWeight(h.l, h.ld) + Object.keys(h.x || {}).reduce((s, k) => s + overWeight(k, h.x[k]), 0));
/** The open way, while the hero is in it. */
const onWay = () => run && run.mode === 'map' && Save.d.way || null;
/** Names a hero goes into this way with. The first look decides. */
function takeHand(w, cls = Save.d.cls) { w.hands = w.hands || {}; return w.hands[cls] || (w.hands[cls] = carved(cls)); }
/** What the names on this hero weigh in the map they stand in. */
const weightHere = () => run && run.hand ? word('osmer') ? WEIGHT.max : handWeight(run.hand) : 0;
/** What this hero's names would weigh in the next map. Osmer always weighs all there is. */
const heroWeight = (h = hero()) => wordOn(h, 'osmer') ? WEIGHT.max : handWeight(carved());
/** The same, and what a Remnant adds until it is put down. */
const loadHere = () => { const w = onWay(); return w ? Math.min(WEIGHT.max, weightHere() + (w.fell ? WEIGHT.fallen : 0)) : 0; };
/** How much faster the dead are for it, and what the names pay. Only names pay. */
const weightHaste = (w = loadHere()) => 1 + WEIGHT_HASTE * w / WEIGHT.max;
const weightPay = (w = weightHere(), more = atl('heavy')) => WEIGHT_PAY * w / WEIGHT.max * (more ? 1.25 : 1);
const stoneRests = w => STONE_RESTS + Math.floor(w / 25);
const restsLeft = () => Math.max(0, stoneRests(weightHere()) - (onWay().rests || 0));
/** What a Weight does, in words. */
const weightWords = (w, more) => `The dead are ${Math.round((weightHaste(w) - 1) * 100)}% faster, and you earn ${Math.round(weightPay(w, more) * 100)}% more Soul Shards.${w >= 25 ? ` The Namestone has ${stoneRests(w)} rests instead of ${STONE_RESTS}.` : ''}`;
/** For the pages where a map is opened. */
const weightNote = () => { const w = heroWeight(); return pastNote() + (w ? `<p class="dim">Your names weigh ${w}. ${weightWords(w, atlNow('heavy'))}</p>` : ''); };

/* ---------- Carried shards ---------- */
const carrying = () => { const w = onWay(); return w ? w.carry || 0 : 0; };
/** Put what is carried somewhere safe. Returns how much that was. */
function bankCarried(w = Save.d.way) { bankHold(w); const v = w && w.carry || 0; if (v) { w.carry = 0; Save.d.shards += v; } return v; }
/** The way closes. A Remnant still in there goes looking for the next one. */
function closeWay() {
  const w = Save.d.way; if (!w) return 0; const v = bankCarried(w); if (w.fell) Save.d.past = Object.assign({ t: w.m.t }, w.fell);
  for (const c in w.look || {}) { const h = hero(c); h.top = [...(h.top || []), w.look[c].s].slice(-10); } Save.d.way = null; return v;
}
const tellSafe = v => { if (v > 0) toast(`${fmt(v)} Soul ${v === 1 ? 'Shard is' : 'Shards are'} safe`, '#9fe8ff', 3); };
/** The nearest floor to a point that a hero can safely stand on: not water or lime, not by a trap, and not behind a guardian's door. away: how far from where the hero is now. */
function fallSpot(x, y, away = 0) {
  const x0 = Math.floor(x / T), y0 = Math.floor(y / T), B = L.boss, shut = B && B.state !== 'clear' ? B : null, seen = new Set([y0 * MW + x0]), q = [[x0, y0]];
  const open = (tx, ty) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (L.tile[(ty + j) * MW + tx + i] !== 1) return false; const px = (tx + .5) * T, py = (ty + .5) * T; return !(hypot(px - P.x, py - P.y) < away) && !(shut && inRoom(shut, px, py, -2 * T)) && !(L.hush && L.hush.some(r => inRoom(r, px, py, -T))) && !(L.water && inRoom(L.water.room, px, py, -T)) && !L.traps.some(t => hypot(t.x - px, t.y - py) < (t.kind === 'vent' ? 165 : 60)) && !L.props.some(p => p.use && hypot(p.x - px, p.y - py) < (p.go === 'duel' ? DUEL_R + 40 : 70)); };
  for (let i = 0; i < q.length; i++) {
    const [tx, ty] = q[i]; if (open(tx, ty)) return { x: (tx + .5) * T, y: (ty + .5) * T };
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = tx + dx, ny = ty + dy, k = ny * MW + nx; if (nx < 1 || ny < 1 || nx >= MW - 1 || ny >= MH - 1 || seen.has(k) || !L.tile[k]) continue; seen.add(k); q.push([nx, ny]); }
  }
  return { x: L.start.px, y: L.start.py + T };
}

/* ---------- The stone ---------- */
/** The room about halfway between the way in and the guardian. */
function stoneRoom(start, boss) {
  const from = new Map([[start, null]]), q = [start]; for (const r of q) for (const n of r.links) if (!from.has(n)) { from.set(n, r); q.push(n); }
  const path = []; for (let r = boss; r; r = from.get(r)) path.unshift(r); return path[Math.floor((path.length - 1) / 2)];
}
/** Touching the stone banks what is carried. A rest is offered only when it would do something. */
function useStone(p) {
  const w = onWay(), kept = holdText(w.hold), v = bankCarried(w), n = restsLeft(), f = w.fell, here = w.st.rest === p.room.id, rest = n && !(here && P.hp >= P.st.maxHp && P.potions >= P.maxPotions && !run.winded); Save.write();
  if (v || kept) { Snd.play('buy'); burst(p.x, p.y, '#9fe8ff', 26, 200, 3, 0.9, -120); tellSafe(v); }
  if (!rest && !f) { if (!v && !kept && !n) { Snd.play('deny', 0.3); toast('The stone has no rest left in it', '#d9d2c2', 2.4); } else if (!v && !kept) toast('You are rested, and will wake here', '#ffd89a', 2.4); return; }
  const words = [v ? `Your ${fmt(v)} Soul ${v === 1 ? 'Shard is' : 'Shards are'} safe now.` : '', kept ? `So is the ${kept}.` : '', rest ? `The stone has ${n === 1 ? 'one rest' : `${n} rests`} left in it. A rest heals you, fills your draughts, and if you fall you will wake here.` : '', f ? `For ${fmt(PAST.erase(w.m.t))} Soul Shards it will erase your Remnant${f.v ? `, and the ${fmt(f.v)} it holds` : ''}${holdToo(f.hold)}. That cannot be undone.` : ''], picks = [];
  if (rest) picks.push({ t: 'Rest', fn: () => { w.rests = (w.rests || 0) + 1; restAt(p); } }); if (f) picks.push({ t: 'Erase my Remnant', fn: eraseRemnant }); say([['', words.filter(Boolean).join(' ')]], null, [...picks, { t: 'Not now', fn: () => {} }]);
}
Object.assign(LESSONS, {
  stone: { t: 'A stone halfway', art: 'rest', p: () => ['Each map has one Namestone, about halfway in. It has two rests in it, so choose when to use them.', 'Soul Shards you pick up in a map are only carried. Touch the stone to bank them, which is free, or finish the map. If you fall, your Remnant keeps them until you put it down.'] },
  weight: { t: 'The Weight of Names', art: 'npc_hessel', p: () => ['The dead notice the names on your weapon. The deeper they are cut, the more they weigh.', 'Weight makes everyone in a map faster, and pays you more Soul Shards. Your names are fixed when you open a map, so choose them first.'], go: ['See my names', 'names'] }
});
