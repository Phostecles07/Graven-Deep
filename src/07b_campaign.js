/* =====================================================================
   7b. JOURNEY: the campaign, the walkable Sanctuary, and maps
   ===================================================================== */
/** Run a function with Math.random replaced by a seeded generator, so a place is rebuilt the same way. */
function seeded(seed, fn) {
  const keep = Math.random; let s = seed >>> 0;
  Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = keep; }
}
/** A hero's place in the story. Everything here is kept between sessions. */
function camp(h = hero()) { return h.camp || (h.camp = { a: 0, began: 0, st: blank(), f: {}, epi: {}, boons: {}, done: 0 }); }
const blank = () => ({ clear: [], used: [], rest: null });
const inHub = () => !!run && run.mode === 'hub';
/** Saved state of the place the hero stands in, or null in the Sanctuary. */
const place = () => run.mode === 'story' ? camp().st : run.mode === 'map' && Save.d.way ? Save.d.way.st : null;
const mm = id => !!(run && run.mods && run.mods[id]);
const bounty = () => (run.q || 0) + (Object.keys(run.boons).length && !ul('cup') ? atl('boon') : 0) + 0.6 * atl('dark') + (run.tor || 0) * TOR.loot;

function newRun(mode, o = {}) {
  Tips.q.length = 0; const cls = Save.d.cls; run = Object.assign({ cls, mode, tier: 0, tor: 0, floor: 1, boons: {}, mods: null, q: 0, rar: 0, kills: 0, shards: 0, time: 0, dealt: 0, taken: 0, casts: 0, state: 'play', rerolls: Save.up('reroll'), winded: false, boss: null, drops: {}, feed: [] }, o);
  if (!Save.d.task) newTask(); newPlayer(run.lent ? run.lent.cls : cls);
}
/** Drink the readied tonic. Tonics are saved for the road, never spent in the Sanctuary. */
function drinkTonic() { const sip = pourTonic(); if (!sip) return; P.tonic = sip; computeStats(); P.hp = P.st.maxHp; toast(TONICS[sip].n, '#c4ff5e', 3); }

/** Build a place, put back what was already done there, and stand the hero in it. */
function enterLevel(seed, spec) {
  clearWorld(); run.boss = null; run.state = 'play'; seeded(seed, () => genLevel(run.floor, spec)); const st = place(); let at = L.start;
  if (st) {
    for (const r of L.rooms) if (st.clear.includes(r.id)) r.state = 'clear';
    for (const p of L.props.slice()) { const r = p.room; if (r.state === 'clear') { p.sealed = false; if (p.hp < 1e8) L.props.splice(L.props.indexOf(p), 1); } if (p.pid && st.used.includes(p.pid)) spent(p); }
    if (st.rest !== null) at = L.rooms[st.rest]; if (L.boss && L.boss.state === 'clear' && !spec.open) wayOut();
  }
  L.start.state = 'clear';
  P.x = at.px; P.y = at.py + T; P.work = null; P.vx = P.vy = 0; P.dash = P.zip = P.mark = P.swing = null; P.over = 0; P.inv = 1; P.hitInv = 0; P.bulwark = 0; P.split = P.spin = P.stand = P.bitter = P.orbit = P.night = P.carbon = P.red = P.loose = 0; setTies([]); P.lastPin = null; if (P.cls !== 'warden') P.res = P.cls === 'lamp' ? 100 : 0;
  P.fight = 0; P.stepD = 0; if (!inHub()) { placeRemnant(); if (!away()) placeNodes(st); populate(); enterEvents(); if (ul('blank') && run.mode === 'map') drawAll(); }
  P.potions = P.maxPotions; computeStats(); P.hp = P.st.maxHp; Cam.x = P.x; Cam.y = P.y; run.intro = 3.2; updateFlow();
  Save.d.bestFloor = Math.max(Save.d.bestFloor, run.floor); Save.write(); UI.hide(); Snd.play('seal');
}
/** Show a prop as already used. */
function spent(p) {
  if (p.kind === 'chest') { p.kind = 'openchest'; p.use = null; } else if (p.kind === 'shrine') { p.use = null; p.spent = true; } else if (p.kind === 'epi') { p.kind = 'epiread'; p.use = 'Read it again'; }
  else if (p.gate) openGate(p.gate); else L.props.splice(L.props.indexOf(p), 1);
}
function mark(p) { const st = place(); if (st && p.pid && !st.used.includes(p.pid)) st.used.push(p.pid); }
function openGate(G) { G.open = true; for (const d of G.tiles) L.bar[d[1] * MW + d[0]] = 0; L.props = L.props.filter(p => p.gate !== G); }

/* ---------- The story ---------- */
const areaSeed = a => 7919 * (a + 1) + 13;
function startStory() {
  const c = camp(); Snd.play('seal');
  if (c.done && c.a >= AREAS.length) { c.a = 0; c.began = 0; c.st = blank(); c.f = {}; c.boons = {}; }
  if (!c.began) { newRun('story', { floor: 1, area: 0 }); return showFilm('intro', ['Graven Deep', '', PROLOGUE], () => { c.began = 1; Save.d.runs++; chapterCard(0); }); }
  enterArea(true);
}
function chapterCard(a) { const C = CHAPTERS[AREAS[a].ch]; showFilm('ch' + (AREAS[a].ch + 1), [C.t, C.n, C.p], () => enterArea()); }
/** Show a film, or the same words on a card where the picture cannot be drawn. */
function showFilm(id, card, then) { if (gl) Film.play(id, then); else tell(...card, then); }
function enterArea(resume) {
  const c = camp(), A = AREAS[c.a]; newRun('story', { floor: A.ch + 1, area: c.a, boons: c.boons }); enterLevel(areaSeed(c.a), { area: A });
  if (!resume || !P.tonic) drinkTonic(); if (c.a === 0 && !resume) { const n = Save.up('cache'); if (n) dropItem(P.x + 40, P.y - 20, n - 1); }
}
/** Leave by the stair: on to the next area, with a bargain between chapters. */
function nextArea() {
  const c = camp(), was = AREAS[c.a]; c.a++; c.st = blank(); Save.write(); if (AREAS[c.a].ch === was.ch) return enterArea();
  run.state = 'boon'; run.offer = rollBoons(); UI.show('boon');
}
function finishStory(which) {
  const c = camp(), E = ENDINGS[which], first = !Save.d.mapsOpen; c.done++; c.a = AREAS.length; c.st = blank(); c.boons = {}; c.end = c.end || {}; c.end[which] = 1; Save.d.wins++;
  if (first) { Save.d.mapsOpen = 1; for (let i = 0; i < 3; i++) giveMap(makeMap(1, i ? 0 : 1)); }
  Save.write(); Snd.play('mythic'); tell(E.n, E.t, E.p, () => { enterHub(); toast(first ? 'Tobin has maps for you' : 'The story is told', '#ffd66b', 4); });
}
const epiCount = (c = camp()) => Object.keys(c.epi).length;

/* ---------- Talking ---------- */
const Talk = { l: null, i: 0, pick: null, then: null, face: null };
function say(lines, then, choice, face = null) { Talk.face = face; Talk.l = lines; Talk.i = 0; Talk.pick = choice || null; Talk.then = then || null; Snd.play('ui'); UI.show('talk'); }
function sayNext() {
  if (Talk.i < Talk.l.length - 1) { Talk.i++; Snd.play('ui'); UI.show('talk'); return; }
  if (Talk.pick) return; const f = Talk.then; Talk.then = null; UI.hide(); if (f) f();
}
function sayPick(i) { const q = Talk.pick && Talk.pick[i], f = Talk.then; if (!q) return; Talk.pick = null; if (q.fn) { Talk.then = null; UI.hide(); q.fn(); return; } camp().f[q.flag] = 1; Save.write(); say(q.l, f); }
function speak(p) {
  const D = TALK[p.talk], f = camp().f, who = p.npc;
  if (f[p.talk]) { const a = typeof D.again === 'string' ? D.again : D.again[f.truth ? 'truth' : 'lie']; return say([[who, a]]); }
  say(D.l, () => { f[p.talk] = 1; Save.write(); }, D.choice);
}
/** People of the Sanctuary: a word first, then their work. */
const CHAT = {
  hessel: ['Still got your face on. Good. What needs doing?', 'The hip says rain. The hip always says rain.', 'If it is broken, I can mend it. If it is ugly, I can break it.', 'Forty masons, one kettle. You learn to be quick.'],
  tobin: ['Ah! Come to see a bit of the country?', 'Mind the wet ink on that one. It leads somewhere damp.', 'I dug most of these. You would be surprised what people leave behind.', 'Lovely day for it. I say that every day. One of them is bound to be.'],
  pim: ['I have written down everything you did today. There was rather a lot.', 'You are getting better at things. I have a column for it.', 'One hundred and six, one hundred and seven... hello.']
};
const SERVICE = { forge: 'Work at the Forge', atlas: 'Look at the Atlas', skills: 'See my skill levels' };
function chat(p) { const ready = questsOpen().some(id => questReady(id)); say([[p.npc, pick(CHAT[p.npc])]], null, [{ t: SERVICE[p.page], fn: () => ACT.page(p.page) }, { t: ready ? 'Collect a reward' : 'What needs doing?', fn: () => ACT.page('quests') }, { t: 'Goodbye', fn: () => {} }]); }
/** Full-screen prose, then whatever comes next. */
const Card = { t: '', s: '', p: [], next: null };
function tell(t, s, p, next) { Object.assign(Card, { t, s, p, next }); if (run) run.state = 'over'; UI.show('story'); }

/* ---------- Namestones, epitaphs, gates and the people of the Sanctuary ---------- */
/** Rest at a namestone: whole again, and this is where the hero wakes. */
function restAt(p) { Music.rest(p); const st = place(); if (st) st.rest = p.room.id; P.hp = P.st.maxHp; P.potions = P.maxPotions; run.winded = false; run.turned = 0; Save.write(); Snd.play('heal'); ringFx(p.x, p.y, 170, '#ffd89a', 0.8); burst(p.x, p.y, '#ffd89a', 40, 220, 3, 1, -120); toast('Rested. You will wake here.', '#ffd89a', 2.4); }
function useStory(p) {
  if (p.npc && p.talk) return speak(p);
  if (p.kind === 'rest' && !p.go) return run.mode === 'map' ? useStone(p) : restAt(p);
  if (p.kind === 'epi' || p.kind === 'epiread') {
    const E = EPITAPHS[p.ep], c = camp(), fresh = !c.epi[p.ep]; return say([['', E[0]], ['', E[1]]], () => { if (p.kind === 'epi') { mark(p); spent(p); } if (fresh) { c.epi[p.ep] = 1; const rub = rubStones().length; gainSk('delving', 60 * (1 + run.floor * 0.5)); toast(`Epitaph read: ${epiCount(c)} of ${EPITAPHS.length}${rub ? '. You keep a rubbing of it' : ''}`, '#ffd89a', 3); } Save.write(); });
  }
  if (p.gate) { if (barred(p)) { Snd.play('deny', 0.3); return; } mark(p); openGate(p.gate); Save.write(); Snd.play('clank'); shake(5); toast('A way back is open', '#d9d2c2', 2); return; }
  if (p.go) return GO[p.go](p);
}
const barred = p => inRoom(p.gate.shut, P.x, P.y, -30);
const GO = {
  page(p) { if (CHAT[p.npc]) chat(p); else ACT.page(p.page); }, shrine() { ACT.shrine(); }, story() { startStory(); }, way() { enterMap(); }, leave() { leavePlace(); }, down() { nextArea(); },
  bargain(p) { mark(p); L.props.splice(L.props.indexOf(p), 1); run.state = 'boon'; run.offer = rollBoons(); UI.show('boon'); },
  last() { say(TALK.last.l, () => { run.state = 'over'; UI.show('ending'); }); }
};
/** What opens once the keeper of a place is gone. */
function wayOut() {
  const r = L.boss, o = { x: r.px, y: r.py, r: 1, hp: 1e9, room: r };
  if (run.mode === 'map') L.props.push(Object.assign(o, { kind: 'door', use: 'Return to the Sanctuary', go: 'leave' }));
  else if (run.area === AREAS.length - 1) { L.props.push(Object.assign(o, { kind: 'rest', y: r.py - T, r: 24, use: 'Stand before the last stone', go: 'last' }), { kind: 'npc_wren', x: r.px + 2 * T, y: r.py, r: 10, hp: 1e9, room: r, seed: 0.2 }); }
  else L.props.push(Object.assign(o, { kind: 'stairs', use: 'Go down', go: 'down' }));
}
/** Edrin, if he kept his name, holds the yard beside you. */
function tickAlly(dt) {
  const a = L.ally; if (!a) return; a.cd -= dt; const e = L.locked ? nearFoe(a.x, a.y, 700) : null; a.vel = 0;
  if (e) { const d = dist(a, e), q = angTo(a, e); a.face = q; if (d > e.r + 34) { moveBody(a, Math.cos(q) * 190 * dt, Math.sin(q) * 190 * dt, 14); a.vel = 1; } else if (a.cd <= 0) { a.cd = 0.85; a.hit = 1; Snd.play('swing', 0.08); hitFoe(e, 26, { proc: true, kb: 160, ang: q, col: '#ffe0a8' }); } }
  a.hit = Math.max(0, (a.hit || 0) - dt * 4);
}

/* ---------- The Sanctuary ---------- */
function enterHub() {
  tellSafe(bankCarried()); placeMaps(); newRun('hub'); enterLevel(4, { hub: true }); run.intro = 2.4;
  const c = camp(), r = L.start, put = (kind, x, y, use, go, o) => L.props.push(Object.assign({ kind, x: r.px + x * T, y: r.py + y * T, r: 16, hp: 1e9, room: r, seed: 0, use, go }, o));
  put('rest', 0, -4.2, !c.began ? 'Begin the story' : c.a >= AREAS.length ? 'Walk the story again' : 'Continue the story', 'story', { r: 24 });
  put('npc_hessel', -5, -2.6, 'Talk to Hessel', 'page', { page: 'forge', npc: 'hessel' }); put('anvil', -6.4, -2.4); put('chest', -2.8, -4.2, 'Open the stash', 'page', { page: 'stash', r: 20 });
  put('still', -5.4, 2.8, 'Brew tonics', 'page', { page: 'brew' }); put('basin', 5.4, 2.8, 'Offer Soul Shards', 'shrine', { r: 24 });
  put('npc_tobin', 5, -2.6, 'Talk to Tobin', 'page', { page: 'atlas', npc: 'tobin' }); put('maptable', 6.4, -2.2);
  if (c.a >= 6 || c.done) put('npc_pim', -2.6, 3.6, 'Talk to Pim', 'page', { page: 'skills', npc: 'pim' });
  if (c.f.truth && (c.a >= 7 || c.done)) put('npc_edrin', 2.6, -4.4, 'Speak with Edrin', null, { npc: 'edrin', talk: 'edrin1' });
  openDoor(); if (Save.d.pot) { payPot(); toast('What you won under the map is in your stash', '#d9b48a', 4); }
}
function openDoor() { if (!inHub()) return; const r = L.start, w = Save.d.way; L.props = L.props.filter(p => p.kind !== 'door'); if (w) L.props.push({ kind: 'door', x: r.px, y: r.py + 3.8 * T, r: 1, hp: 1e9, room: r, use: `Enter ${mapName(w.m)}${w.m.lord ? '' : `, tier ${w.m.t}`}${w.tor ? `, Torment ${w.tor}` : ''} (${w.left} ${w.left === 1 ? 'entry' : 'entries'} left)`, go: 'way' }); }
/** Walk out of wherever the hero is. A map with nothing left to do closes behind them. */
function leavePlace() { tellSafe(shutWay()); Save.write(); enterHub(); }

/* ---------- Maps ---------- */
const MAPS_MAX = 60;
function rollMods(m, n) { const have = new Set(mapMods(m)); for (const k of shuffle(Object.keys(MAP_MODS))) { if (n <= 0) break; if (!have.has(k)) { m.m.push(k); have.add(k); n--; } } return m; }
/** A rubbing of one spot on the wall. Without a spot given, any of that tier. */
function makeMap(t, r = (x => x < 0.03 ? 3 : x < 0.15 ? 2 : x < 0.5 ? 1 : 0)(Math.random()), s = tierSpot(clamp(Math.round(t), 1, MAP_TIERS))) { return rollMods({ s, b: ATLAS[s].b, t: ATLAS[s].t, r, m: [], x: 0 }, r ? randi(r * 2 - 1, r * 2) : 0); }
const mapName = m => m.uber ? `${LAST.room}, read aloud` : m.lord ? LORDS[m.lord].room : (m.m.length ? MAP_MODS[m.m[0]][0] + ' ' : '') + spotOf(m).n.replace(/^The /, m.m.length ? '' : 'The ');
const mapGain = m => mapMods(m).reduce((s, k) => [s[0] + MAP_MODS[k][2], s[1] + MAP_MODS[k][3]], [m.x || 0, 0]);
/** Keep a map, or sell it on the spot when the case is full. */
function giveMap(m) { if (Save.d.maps.length >= MAPS_MAX) { bank(mapWorth(m)); return false; } Save.d.maps.push(m); return true; }
const mapWorth = m => 4 + m.t * 3 + m.r * 4;
/** Maps only ever drop for a spot that is open, so none is useless. */
function dropMap(x, y, t, r, s = openSpot(t)) { if (!Save.d.mapsOpen) return; const m = makeMap(t, r, s); if (chance(atl('pre') + (atl('first') ? 0.15 : 0))) preCarve(m); orbs.push({ kind: 'map', m, x, y, vx: rand(-150, 150), vy: rand(-150, 150), t: 180, v: 1 }); }
const MAP_CRAFT = {
  kindle: { t: 'Raises rarity by one step and adds a line.', can: m => m.r < 3, fn(m) { m.r++; rollMods(m, 1); } },
  ember: { t: 'Rewrites every line.', can: m => m.r > 0, fn(m) { const n = randi(m.r * 2 - 1, m.r * 2); m.m = []; rollMods(m, n + (m.pre ? 1 : 0)); } },
  graft: { t: 'Adds a line if there is room.', can: m => m.m.length < MAP_MAXMODS[m.r], fn(m) { rollMods(m, 1); } },
  ash: { t: 'Scrapes away the last line.', can: m => m.m.length > 0, fn(m) { m.m.pop(); } },
  sigil: { t: 'Corrupts it: great, strange or ruinous.', can: () => true, fn(m, keep) { m.cor = 1; const x = Math.random(); if (x < 0.35 && m.t < MAP_TIERS) { m.s = deeperSpot(m.s); const a = spotOf(m); m.t = a.t; m.b = a.b; m.m = m.m.filter(k => k !== builtIn(m)); holdSpot(m.s); return 'It leads somewhere deeper'; } if (x < 0.6) { m.x = (m.x || 0) + 30; return 'It is worth far more than it was'; } if (x < 0.85) { rollMods(m, 2); return 'Two more lines wrote themselves'; } m.r = 3; if (!keep) m.m = []; rollMods(m, 6); return keep ? 'Six more lines wrote themselves' : 'Every line changed at once'; } }
};
function craftMap(k, m) { if (m.cor || !MAP_CRAFT[k].can(m) || mat(k) < 1) return false; addMat(k, -1); const s = MAP_CRAFT[k].fn(m); spareMats([[k, 1]]); gainSk('smithing', 25 + m.t * 6); return s || true; }
/** How much a map has had put into it, so that a trade takes the plain ones first. */
const worked = m => [m.d, m.red, m.blue, m.k].filter(Boolean).length;
/** Three maps of one tier buy one of the next. */
function tradeUp(t) { const pickd = Save.d.maps.filter(m => m.t === t).sort((a, b) => worked(a) - worked(b) || a.r - b.r).slice(0, 3); if (!canTrade(t)) return null; Save.d.maps = Save.d.maps.filter(m => !pickd.includes(m)); const n = makeMap(t + 1, undefined, openSpot(t + 1)); giveMap(n); return n; }
/** The way keeps the Atlas Tree as it is now, so changing the tree changes the next map and not this one. */
function openMap(m) {
  const tree = Save.d.atree.slice(), boons = tree.includes('bad') ? { [pick(Object.keys(BOONS).filter(k => k !== 'vault'))]: 1 } : {};
  waxBack(m); closeWay(); Save.d.maps.splice(Save.d.maps.indexOf(m), 1); Save.d.way = { m, tor: torFor(m), left: tree.includes('kings') ? 1 : 3, seed: randi(1, 1e9), st: blank(), boons, tree, done: 0 }; takeHand(Save.d.way); rollGuard(Save.d.way); Save.d.runs++; Save.write(); openDoor();
}
/** back: the hero comes up from a place under the map, which costs no entry. */
function enterMap(back) {
  const w = Save.d.way; if (!w || (w.left <= 0 && !back)) return; if (!back) w.left--; const M = w.m.lord ? Object.assign({}, MAPS[w.m.b], { n: mapName(w.m) }) : MAPS[w.m.b];
  newRun('map', wayRun(w)); if (run.mods.thirst) P.maxPotions = Math.max(1, P.maxPotions - 2);
  enterLevel(w.seed, { b: M.b, map: M, hall: !!atl('kings') || !!w.m.lord, open: openFloor(w), stone: !atl('dark'), events: waxEvents(w) }); placeHole(w); if (back) return; if (w.m.d) toast(DRAUGHTS[w.m.d].n, DRAUGHTS[w.m.d].col, 3); drinkTonic(); if (!w.gift) { w.gift = 1; if (atl('bad')) for (const k in w.boons) toast(`A bargain already struck: ${BOONS[k].n}`, '#ff9ab0', 4); const n = Save.up('cache'); if (n) dropItem(P.x + 40, P.y - 20, n - 1); }
}
/** The guardian of a map is down: note it, and pay out maps so there is always a next one. */
function mapBossDown(e) {
  const w = Save.d.way, m = run.map; if (!w) return; if (e.lord) return lordDown(e, w); const was = torTop(), opened = carveSpot(m.s); w.done = 1; swayMoves(m.s); Save.d.fed = 0; bankCarried(w); questEvent('map'); Save.d.atlas[m.b] = Math.max(Save.d.atlas[m.b] || 0, m.t); torDone(w, was);
  for (let n = poured('mourn') ? 2 : 1; n > 0; n--) guardMaps(e, m, opened);
  rollScrap(e, m); rollWax(e, m);
  if (!atl('flood')) dropShards(e.x, e.y, 20 + m.t * 3, atl('keep') + foeShards());
}
function guardMaps(e, m, opened) {
  const up = 0.25 + Math.min(0.2, carvedCount() * 0.01); dropMap(e.x, e.y, m.t + (chance(up) ? 1 : 0)); if (opened) { const next = opened.length ? opened : ATLAS[m.s].to, s = next.reduce((a, b) => ATLAS[b].t > ATLAS[a].t ? b : a); dropMap(e.x, e.y, 0, undefined, s); } if (chance(0.3 + bounty())) dropMap(e.x, e.y, m.t); if (chance(bounty() - 0.5)) dropMap(e.x, e.y, m.t + (chance(up) ? 1 : 0));
}

/* ---------- Waves written by hand ---------- */
/** 'ghoul*3+!archer' becomes a list of [type, elite]. */
const parseWave = s => s.split('+').flatMap(q => { const [k, n] = q.split('*'), el = k[0] === '!'; return Array.from({ length: +n || 1 }, () => [el ? k.slice(1) : k, el]); });
