// The Thread-Cutter: who is tied to whom, what goes down a Thread, and that the hero is as complete as the others.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hypot = Math.hypot, nothing = () => {}; let gameT = 0, srcAb = 0, foes = [], oath = {}, bought = {}; const P = { cls: 'cutter', ties: [], tethers: 0, lastPin: null, st: { dmg: 2, area: 1 }, x: 0, y: 0, res: 0 }, hits = [], poise = [];
  const dist = (a, b) => hypot(a.x - b.x, a.y - b.y), awake = e => !e.dead && !(e.spawn > 0), firm = e => e.boss, Save = { up: k => bought[k] || 0 }, mine = () => [], oa = k => oath[k], tw = nothing, cb = nothing, gainRes = nothing, bolt = nothing, num = nothing, burst = nothing, solidAt = () => false, Snd = { play: nothing }, AR = () => 1, after = (t, f) => f(), pop = nothing, nearFoe = () => null, POISE_GAP = { basic: 0.5, skill: 2.5 }, CAST = {}, ZONE = {}, ON = { dodge: [], stagger: [] }, SOUNDS = {};
  const hitFoe = (e, d) => hits.push([e, d]), takePoise = (e, n) => poise.push([e, n]);
  ${src('05bb_cutter.js')}
  ;({ P, tie, pin, web, nail, tieKill, tiePoise, tickTies, tieMax, foe: (x, o) => { const e = Object.assign({ x, y: 0, r: 14, hp: 100, max: 100, chill: 0, burn: 0, poison: 0 }, o); foes.push(e); return e; }, hits, poise, oath, bought, on: t => { gameT = t; } })`, { Math, Set, Map });

test('the second blow on two pinned foes ties them, and distance snaps it', () => {
  const G = load(), a = G.foe(0), b = G.foe(80); G.pin(a); G.pin(b); assert.equal(G.P.tethers, 0); G.pin(a); assert.equal(G.P.tethers, 1); G.pin(b); assert.equal(G.P.tethers, 1);
  b.x = 900; G.tickTies(0.1); assert.equal(G.P.tethers, 0);
});
test('a weak foe\'s poise and death reach everyone strong along the Threads, and the Thread closes up', () => {
  const G = load(), a = G.foe(0), b = G.foe(80), k = G.foe(160, { boss: 1, poiseMax: 100 }); for (const e of [a, b, k]) G.pin(e, 1, true); assert.equal(G.web(a).length, 2);
  G.tiePoise(a, 10); G.tiePoise(a, 10); assert.equal(G.poise.length, 1); assert.equal(G.poise[0][0], k); G.tiePoise(k, 10); assert.equal(G.poise.length, 1);
  b.dead = true; G.tieKill(b); assert.equal(G.hits.length, 1); assert.equal(G.hits[0][0], k); assert.equal(G.P.tethers, 1); assert.equal(G.web(a)[0], k);
});
test('Threads have a limit, the Tailor doubles it, and a lone foe is tied to the floor until the nail gives', () => {
  const G = load(), l = Array.from({ length: 14 }, (_, i) => G.foe(i * 30)); for (const e of l) G.pin(e, 1, true); assert.equal(G.P.tethers, 5); G.oath.tailor = 1; assert.equal(G.tieMax(), 10); G.bought.cutter1 = 1; assert.equal(G.tieMax(), 14);
  const H = load(), e = H.foe(0); H.pin(e); H.nail(e, 50, 0); assert.equal(H.P.tethers, 1); assert.equal(H.web(e).length, 0); H.tickTies(0.4); assert.equal(H.P.tethers, 1); H.on(12); H.tickTies(0.4); assert.equal(H.P.tethers, 0);
});
