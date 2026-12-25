/* =====================================================================
   3. LEVEL: procedural layout, collision, line of sight, flow field
   ===================================================================== */
const CW = 34, CH = 28, GW = 4, GH = 4, MW = CW * GW, MH = CH * GH;
let L = null;           // current level

/** Build a place. spec.area is an authored area, spec.hub the Sanctuary, otherwise rooms are grown at random. */
const calm = r => ['treasure', 'shrine', 'start', 'quiet', 'hub'].includes(r.type);
function genLevel(floor, spec = {}) {
  const bi = spec.b !== undefined ? spec.b : (floor - 1) % 5, biome = spec.hub ? Object.assign({}, BIOMES[0], { name: 'The Sanctuary', amb: '#6e7684' }) : BIOMES[bi], A = spec.area;
  const lv = {
    floor, biome, bi, spec, name: spec.title ? spec.title : A ? A.n : spec.map ? spec.map.n : biome.name, gates: [], ally: null, tile: new Uint8Array(MW * MH), bar: new Uint8Array(MW * MH), seen: new Uint8Array(MW * MH),
    rooms: [], halls: [], props: [], traps: [], torches: [], chunks: {}, locked: null, flow: new Int16Array(MW * MH), flowT: 0, stairs: null
  };
  const at = (x, y) => y * MW + x;
  const set = (x, y, v) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) lv.tile[at(x, y)] = v; };

  // --- 1. Grow a tree of rooms over a coarse grid ---
  const want = spec.map ? randi(11, 13) : 11;
  const grid = {}, key = (x, y) => x + ',' + y, order = [];
  const add = (x, y, from) => { const r = { gx: x, gy: y, links: [], id: order.length, dep: from ? from.dep + 1 : 0 }; grid[key(x, y)] = r; order.push(r); if (from) { r.links.push(from); from.links.push(r); } return r; };
  let boss = null; const byKey = {};
  if (spec.hub) { add(1, 1); order[0].type = 'hub'; }
  else if (A) {
    for (const k in A.rooms) { const [xy, type, ...opt] = A.rooms[k].split(' '), [x, y] = xy.split(',').map(Number), q = add(x, y); byKey[k] = q; q.key = k; q.type = type === 'fight' ? 'combat' : type; q.opt = opt; const w = opt.find(o => o.startsWith('w:')); if (w) q.script = w.slice(2).split('|'); if (type === 'boss') boss = q; }
    const join = p => { const a = byKey[p[0]], b = byKey[p[1]]; a.links.push(b); b.links.push(a); }; A.links.split(' ').forEach(join); if (A.gate) join(A.gate);
  } else if (spec.hall) { boss = add(2, 1, add(1, 1)); order[0].type = 'start'; boss.type = spec.open ? 'quiet' : 'boss'; }
  else if (spec.rooms) {
    add(randi(1, 2), randi(1, 2)).type = 'start'; while (order.length < spec.rooms) { const src = pick(order.length > 1 ? order.slice(1) : order), o = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]).map(d => [src.gx + d[0], src.gy + d[1]]).find(p => p[0] >= 0 && p[1] >= 0 && p[0] < GW && p[1] < GH && !grid[key(p[0], p[1])]); if (o) add(o[0], o[1], src).type = order.length === 4 ? 'elite' : 'combat'; }
  } else {
    add(randi(0, GW - 1), pick([0, GH - 1]));
    while (order.length < want) {
      const src = chance(0.6) ? order[order.length - 1] : pick(order);
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [src.gx + d[0], src.gy + d[1]]).filter(p => p[0] >= 0 && p[1] >= 0 && p[0] < GW && p[1] < GH && !grid[key(p[0], p[1])]);
      if (opts.length) { const p = pick(opts); add(p[0], p[1], src); }
      else { const any = pick(order), o2 = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [any.gx + d[0], any.gy + d[1]]).filter(p => p[0] >= 0 && p[1] >= 0 && p[0] < GW && p[1] < GH && !grid[key(p[0], p[1])]); if (o2.length) { const p = pick(o2); add(p[0], p[1], any); } }
    }
    // --- 2. Assign roles: the deepest leaf holds the boss ---
    boss = order.reduce((a, b) => b.dep > a.dep ? b : a); boss.type = 'boss'; order[0].type = 'start';
    const free = shuffle(order.filter(r => !r.type)).sort((a, b) => a.links.length - b.links.length);
    free[0].type = 'treasure'; free[1].type = 'shrine';
    const rest = free.slice(2); rest.forEach(r => r.type = 'combat'); pick(rest).type = 'elite'; if (spec.open) boss.type = 'quiet';
    // One extra link makes a loop, so floors are not pure trees
    for (const r of shuffle(rest.slice())) {
      const n = grid[key(r.gx + 1, r.gy)] || grid[key(r.gx, r.gy + 1)];
      if (n && n.type !== 'boss' && !r.links.includes(n)) { r.links.push(n); n.links.push(r); break; }
    }
  }
  // --- 3. Carve rooms ---
  for (const r of order) {
    const big = r.type === 'boss' || r.type === 'hub', small = calm(r);
    r.w = r.type === 'hub' ? 19 : big ? 25 : small ? randi(12, 14) : randi(20, 26); r.h = r.type === 'hub' ? 15 : big ? 20 : small ? randi(10, 12) : randi(16, 21);
    r.x0 = r.gx * CW + randi(2, CW - 3 - r.w); r.y0 = r.gy * CH + randi(3, CH - 2 - r.h);
    r.x1 = r.x0 + r.w - 1; r.y1 = r.y0 + r.h - 1;
    r.cx = (r.x0 + r.x1) >> 1; r.cy = (r.y0 + r.y1) >> 1;
    r.px = (r.cx + 0.5) * T; r.py = (r.cy + 0.5) * T; r.state = 'idle'; r.doors = []; r.wave = 0;
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) set(x, y, 1);
  }
  // --- 4. Corridors, three tiles wide ---
  const carve = (x0, y0, x1, y1) => { for (let y = Math.min(y0, y1) - 1; y <= Math.max(y0, y1) + 1; y++) for (let x = Math.min(x0, x1) - 1; x <= Math.max(x0, x1) + 1; x++) set(x, y, 1); };
  for (const a of order) for (const b of a.links) if (a.id < b.id) {
    if (a.gy === b.gy) { const m = Math.max(a.gx, b.gx) * CW; carve(a.cx, a.cy, m, a.cy); carve(m, a.cy, m, b.cy); carve(m, b.cy, b.cx, b.cy); lv.halls.push({ a, b, x: (m + .5) * T, y: ((a.cy + b.cy) / 2 + .5) * T }); }
    else { const m = Math.max(a.gy, b.gy) * CH; carve(a.cx, a.cy, a.cx, m); carve(a.cx, m, b.cx, m); carve(b.cx, m, b.cx, b.cy); lv.halls.push({ a, b, x: ((a.cx + b.cx) / 2 + .5) * T, y: (m + .5) * T }); }
  }
  // --- 5. Room interiors. The centre cross is always kept open, so every door stays reachable ---
  const lane = (r, x, y, m = 2) => Math.abs(x - r.cx) <= m || Math.abs(y - r.cy) <= m;
  for (const r of order) {
    const edge = [];
    for (let x = r.x0; x <= r.x1; x++) { edge.push([x, r.y0 - 1], [x, r.y1 + 1]); }
    for (let y = r.y0; y <= r.y1; y++) { edge.push([r.x0 - 1, y], [r.x1 + 1, y]); }
    r.doors = edge.filter(e => lv.tile[at(e[0], e[1])] === 1);
    if (r.type === 'combat' || r.type === 'elite' || r.type === 'boss') {
      const shape = r.type === 'boss' ? 'cut' : pick(['cut', 'pillars', 'pillars', 'pools', 'pools', 'blocks']);
      r.shape = shape;
      for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) {
        const dx = Math.min(x - r.x0, r.x1 - x), dy = Math.min(y - r.y0, r.y1 - y);
        if (shape === 'cut' && dx + dy < 3) set(x, y, 0);
        if (lane(r, x, y)) continue;
        if (shape === 'pillars' && dx % 4 === 2 && dy === 2) set(x, y, 0);
        if (shape === 'blocks' && dx >= 2 && dx <= 3 && dy === 2) set(x, y, 0);
      }
      if (shape === 'pools' || (r.type !== 'boss' && chance(0.3))) for (let k = 0; k < 3; k++) {
        const px = randi(r.x0 + 2, r.x1 - 2), py = randi(r.y0 + 2, r.y1 - 2);
        for (let y = py - 1; y <= py + 1; y++) for (let x = px - 2; x <= px + 2; x++)
          if (hypot((x - px) / 1.6, y - py) < 1.25 && !lane(r, x, y) && x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1 && lv.tile[at(x, y)] === 1) set(x, y, 2);
      }
      if (r.type !== 'boss') {
        const n = randi(1, 2 + Math.min(2, floor >> 1));
        for (let k = 0; k < n; k++) {
          const kind = floor > 1 && chance(0.4) ? 'vent' : 'spikes', bx = randi(r.x0 + 1, r.x1 - 2), by = randi(r.y0 + 1, r.y1 - 2), ph = rand(4);
          if (kind === 'vent') { if (lv.tile[at(bx, by)] === 1) lv.traps.push({ kind, x: (bx + .5) * T, y: (by + .5) * T, ph, ang: rand(TAU) }); }
          else for (let y = by; y < by + 2; y++) for (let x = bx; x < bx + 2; x++) if (lv.tile[at(x, y)] === 1) lv.traps.push({ kind, x: (x + .5) * T, y: (y + .5) * T, ph });
        }
      }
    }
    // Props hug the walls and stay out of the door lanes
    const spots = []; if (r.type !== 'hub')
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (lv.tile[at(x, y)] === 1 && !lane(r, x, y)) {
      const near = lv.tile[at(x - 1, y)] === 0 || lv.tile[at(x + 1, y)] === 0 || lv.tile[at(x, y - 1)] === 0 || lv.tile[at(x, y + 1)] === 0;
      if (near && !lv.traps.some(t => hypot(t.x / T - x - .5, t.y / T - y - .5) < 1)) spots.push([x, y]);
    }
    shuffle(spots).slice(0, r.type === 'boss' ? 6 : calm(r) ? randi(5, 9) : randi(8, 15)).forEach(s => {
      const kind = chance(0.18) ? 'barrel' : chance(0.55) ? 'urn' : 'crate';
      lv.props.push({ kind, x: (s[0] + rand(.35, .65)) * T, y: (s[1] + rand(.35, .65)) * T, r: kind === 'urn' ? 13 : 16, hp: kind === 'crate' ? 12 : 1, room: r, seed: Math.random() });
    });
    // Wall torches on north walls, away from the doorway
    const walls = []; for (let x = r.x0 + 1; x < r.x1; x++) if (lv.tile[at(x, r.y0)] === 1 && lv.tile[at(x, r.y0 - 1)] === 0) walls.push(x);
    const nT = r.type === 'boss' || r.type === 'hub' ? 4 : calm(r) ? 2 : 3;
    for (let i = 0; i < nT && walls.length; i++) { const x = walls[Math.floor((i + 0.5) / nT * walls.length)]; lv.torches.push({ x: (x + .5) * T, y: r.y0 * T - 14, lx: (x + .5) * T, ly: r.y0 * T + 20, seed: rand(9) }); }
  }
  const put = (r, kind, x, y, use, o) => { const p = Object.assign({ kind, x: r.px + x * T, y: r.py + y * T, r: 16, hp: 1e9, room: r, use, pid: kind + r.id, seed: 0, sealed: !calm(r) }, o); lv.props.push(p); return p; };
  for (const r of order) {
    if (r.type === 'treasure') put(r, 'chest', 0, 0, 'Open the coffer', { r: 22 });
    if (r.type === 'shrine') { put(r, 'shrine', 0, 0, 'Drink: restore health and draughts', { r: 24 }); if (spec.map) put(r, 'bargain', 2.2, 0, 'Strike a bargain for this map', { go: 'bargain' }); }
    for (const o of r.opt || []) {
      if (o === 'r') put(r, 'rest', 0, -1.7, 'Rest at the namestone', { r: 24 });
      if (o === 'e') put(r, 'epi', -1.8, calm(r) ? -0.6 : 0, 'Read the epitaph', { ep: AREAS.indexOf(A) });
      if (o[0] === 'n') { const [, who, talk] = o.split(':'); put(r, 'npc_' + who, 2.1, -0.5, 'Speak with ' + (who === 'wren' ? 'the girl' : PEOPLE[who]), { npc: who, talk, r: 12 }); }
    }
  }
  if (run && run.boons.vault) for (let i = 0; i < 2; i++) { const r = pick(order.filter(q => q.type === 'combat')); put(r, 'chest', i ? 1 : -1, 0, 'Open the coffer', { r: 22, pid: 'vault' + i, sealed: true }); }
  if (spec.map && spec.stone) {
    const r = stoneRoom(order[0], boss), p = put(r, 'rest', 0, -1.7, 'Touch the Namestone', { r: 24 }); lv.traps = lv.traps.filter(t => hypot(t.x - p.x, t.y - p.y - T) > 170);
  }
  lv.rooms = order; if (spec.events) buildEvents(lv, order[0], boss);
  if (A) for (const r of order) if (r.opt && r.opt.includes('d')) duelGround(lv, r, camp().f.duel);
  if (A && A.gate) {
    const from = byKey[A.gate[0]], shut = byKey[A.gate[1]], side = from.gy === shut.gy, G = { from, shut, open: false, tiles: shut.doors.filter(d => side ? d[0] === (from.gx > shut.gx ? shut.x1 + 1 : shut.x0 - 1) : d[1] === (from.gy > shut.gy ? shut.y1 + 1 : shut.y0 - 1)) }; lv.gates.push(G);
    for (const d of G.tiles) { lv.bar[at(d[0], d[1])] = 1; lv.props.push({ kind: 'gate', x: (d[0] + .5) * T, y: (d[1] + .5) * T, r: 1, hp: 1e9, room: shut, rot: side ? 0 : Math.PI / 2, use: 'Unbar the gate', gate: G, pid: 'gate' }); }
  }
  lv.rooms = order; lv.start = order[0]; lv.boss = boss;
  L = lv;
  for (const t of lv.torches) t.poly = castLight(t.lx, t.ly, 330, 72);
  lv.map = document.createElement('canvas'); lv.map.width = MW; lv.map.height = MH;
  return lv;
}

const tileAt = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx < 0 || ty < 0 || tx >= MW || ty >= MH ? 0 : L.tile[ty * MW + tx]; };
const solidT = (tx, ty) => tx < 0 || ty < 0 || tx >= MW || ty >= MH || L.tile[ty * MW + tx] === 0 || L.bar[ty * MW + tx] === 1;
const solidAt = (x, y) => solidT(Math.floor(x / T), Math.floor(y / T));

/** Push a circle out of any solid tiles it overlaps. Returns true on contact. */
function collideTiles(o, r) {
  let hit = false;
  for (let pass = 0; pass < 2; pass++) {
    const x0 = Math.floor((o.x - r) / T), x1 = Math.floor((o.x + r) / T), y0 = Math.floor((o.y - r) / T), y1 = Math.floor((o.y + r) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (!solidT(tx, ty)) continue;
      const nx = clamp(o.x, tx * T, tx * T + T), ny = clamp(o.y, ty * T, ty * T + T);
      let dx = o.x - nx, dy = o.y - ny; const d = hypot(dx, dy);
      if (d >= r) continue; hit = true;
      if (d > 0.001) { o.x = nx + dx / d * r; o.y = ny + dy / d * r; }
      else { // centre is inside the tile: leave through the closest open side
        const sides = [[-1, 0, o.x - tx * T], [1, 0, tx * T + T - o.x], [0, -1, o.y - ty * T], [0, 1, ty * T + T - o.y]].filter(s => !solidT(tx + s[0], ty + s[1])).sort((a, b) => a[2] - b[2]);
        const s = sides[0] || [0, 1, T]; o.x += s[0] * (s[2] + r); o.y += s[1] * (s[2] + r);
      }
    }
  }
  return hit;
}
/** Move with sub-steps so fast dashes and zips can never tunnel through a wall. */
function moveBody(o, dx, dy, r) {
  const n = Math.max(1, Math.ceil(hypot(dx, dy) / 12)); let hit = false;
  for (let i = 0; i < n; i++) { o.x += dx / n; o.y += dy / n; if (collideTiles(o, r)) hit = true; }
  return hit;
}
let castReach = 1;                   // how much further skills reach while one is being cast with a Surveyor's Staff
/** Tile ray-march. Returns the distance travelled before hitting something solid. */
function rayDist(x, y, a, max, mark) {
  if (!mark) max *= castReach; const dx = Math.cos(a), dy = Math.sin(a);
  let tx = Math.floor(x / T), ty = Math.floor(y / T);
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const ddx = Math.abs(T / (dx || 1e-9)), ddy = Math.abs(T / (dy || 1e-9));
  let mx = (dx > 0 ? (tx + 1) * T - x : x - tx * T) / (Math.abs(dx) || 1e-9), my = (dy > 0 ? (ty + 1) * T - y : y - ty * T) / (Math.abs(dy) || 1e-9), d = 0;
  for (let i = 0; i < 96 && d < max; i++) {
    if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return d;
    const k = ty * MW + tx;
    if (mark && !L.seen[k]) { L.seen[k] = 1; mapPixel(tx, ty); }
    if (L.tile[k] === 0) return d;
    if (!mark && L.bar[k]) return d;
    if (mx < my) { d = mx; mx += ddx; tx += sx; } else { d = my; my += ddy; ty += sy; }
  }
  return Math.min(d, max);
}
const canSee = (a, b) => { const d = dist(a, b); return rayDist(a.x, a.y, angTo(a, b), d) >= d - 2; };
/** Visibility polygon used for shadow-casting lights. */
function castLight(x, y, r, n, mark) {
  const p = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const a = i / n * TAU, d = Math.min(r, rayDist(x, y, a, r, mark) + 30); p[i * 2] = x + Math.cos(a) * d; p[i * 2 + 1] = y + Math.sin(a) * d; }
  return p;
}
function mapPixel(x, y) {
  const c = L.map.getContext('2d'), t = L.tile[y * MW + x];
  c.fillStyle = t === 0 ? 'rgba(190,180,215,.75)' : t === 2 ? L.biome.haz : 'rgba(92,88,116,.55)'; c.fillRect(x, y, 1, 1);
}
/** Breadth-first distance field toward the player; foes walk downhill around walls and hazards. */
function updateFlow() {
  const f = L.flow; f.fill(-1);
  const q = [Math.floor(P.y / T) * MW + Math.floor(P.x / T)]; f[q[0]] = 0;
  for (let i = 0; i < q.length && i < 3600; i++) {
    const c = q[i], d = f[c];
    for (const s of [1, -1, MW, -MW]) { const n = c + s; if (n >= 0 && n < f.length && f[n] < 0 && L.tile[n] === 1 && !L.bar[n]) { f[n] = d + 1; q.push(n); } }
  }
}
/** Which way is downhill. Without another field that is towards the player. */
function flowDir(e, f = L.flow, lost = angTo(e, P)) {
  const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T); let best = f[ty * MW + tx], bx = 0, by = 0; if (best < 0) best = 9999;
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
    if ((!x && !y) || solidT(tx + x, ty + y)) continue;
    if (x && y && (solidT(tx + x, ty) || solidT(tx, ty + y))) continue;
    const v = f[(ty + y) * MW + tx + x]; if (v >= 0 && v < best) { best = v; bx = tx + x; by = ty + y; }
  }
  return bx ? Math.atan2((by + .5) * T - e.y, (bx + .5) * T - e.x) : lost;
}
const inRoom = (r, x, y, m = 0) => x > r.x0 * T + m && x < (r.x1 + 1) * T - m && y > r.y0 * T + m && y < (r.y1 + 1) * T - m;
/** Random open floor point inside a room, optionally away from the player. */
function roomPoint(r, away = 0) {
  for (let i = 0; i < 60; i++) {
    const x = rand(r.x0 + 1, r.x1) * T, y = rand(r.y0 + 1, r.y1) * T;
    if (tileAt(x, y) === 1 && !solidAt(x - 22, y) && !solidAt(x + 22, y) && !solidAt(x, y - 22) && !solidAt(x, y + 22) && hypot(x - P.x, y - P.y) > away * (1 - i / 60)) return { x, y };
  }
  return { x: r.px, y: r.py };
}
