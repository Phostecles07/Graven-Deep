/* =====================================================================
   9p. ATLAS UI: the stone wall, its fog, and what is known about each spot
   The wall itself is one pixel picture, two units of the chart to a pixel, repainted when a spot changes. Names, picking and focus sit above it in SVG.
   ===================================================================== */
const Wall = { on: null, view: null, map: 0, fresh: null, cv: null, key: '' };
const WALL_X = 2200, WALL_Y = 1600; // half the wall's width and height, so also its picture's size
/** 3 carved, 2 open, 1 next to an open one, 0 under the fog. */
const spotState = i => isCarved(i) ? 3 : spotOpen(i) ? 2 : ATLAS[i].to.some(spotOpen) ? 1 : 0;

/** Courses of dressed stone over a picture w by h. */
function courses(x, w0, h0) {
  const box = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  box('#0c0a08', 0, 0, w0, h0);
  for (let y = -6; y < h0;) {
    const h = randi(24, 34); for (let u = -randi(0, 50); u < w0;) {
      const w = randi(38, 84), l = randi(0, 9); box(`rgb(${36 + l},${32 + l},${27 + l})`, u + 1, y + 1, w - 2, h - 2); box(`rgb(${49 + l},${44 + l},${37 + l})`, u + 1, y + 1, w - 2, 1); box(`rgb(${24 + l},${21 + l},${17 + l})`, u + 1, y + h - 2, w - 2, 1);
      for (let n = w * h / 60; n > 0; n--) box(chance(0.6) ? 'rgba(10,8,6,.4)' : 'rgba(120,108,90,.16)', u + randi(2, w - 4), y + randi(2, h - 4), randi(1, 3), 1);
      if (chance(0.12)) { let cx = u + randi(6, w - 6), cy = y + 2; for (let n = randi(8, h - 4); n > 0; n--) { box('#0f0c09', cx, cy, 1, 1); cy++; cx += randi(-1, 1); } } u += w;
    } y += h;
  }
}
function paintWall() {
  const state = ATLAS.map(a => spotState(a.i)), way = Save.d.way && !Save.d.way.m.lord ? Save.d.way.m.s : -1, key = state.join('') + way + (Save.d.felled || []).join() + midKnown() + lastWins(); if (Wall.cv && Wall.key === key) return Wall.cv;
  const c = Wall.cv || document.createElement('canvas'), x = c.getContext('2d'), at = v => Math.round((v + WALL_X) / 2), down = v => Math.round((v + WALL_Y) / 2), box = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); }; c.width = WALL_X; c.height = WALL_Y; Wall.cv = c; Wall.key = key;
  seeded(1127, () => {
    courses(x, WALL_X, WALL_Y);
    // The middle of the wall, scraped smooth
    const mx = WALL_X / 2, my = WALL_Y / 2; for (let y = -130; y <= 130; y++) { const w = Math.round(Math.sqrt(130 * 130 - y * y)); box(y % 7 ? '#1d1915' : '#26211b', mx - w, my + y, w * 2, 1); }
    for (let n = 0; n < 170; n++) { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * 112, w = randi(6, 30); box(chance(0.5) ? '#2f2922' : '#13100d', Math.round(mx + Math.cos(a) * d - w / 2), Math.round(my + Math.sin(a) * d), w, 1); }
  });
  // Lines cut between the spots, gilded once both ends are carved
  const groove = (a, b, col, dash) => { const x0 = at(a.x), y0 = down(a.y), dx = at(b.x) - x0, dy = down(b.y) - y0, n = Math.max(Math.abs(dx), Math.abs(dy)); for (const [o, w, q] of [[-2, 5, '#0a0806'], [-1, 3, col]]) for (let s = 0; s <= n; s++) if (!dash || o < -1 || s % 9 < 5) box(q, Math.round(x0 + dx * s / n) + o, Math.round(y0 + dy * s / n) + o, w, w); };
  for (const a of ATLAS) for (const n of a.to) if (a.i < n) { const lo = Math.min(state[a.i], state[n]), hi = Math.max(state[a.i], state[n]); groove(a, ATLAS[n], lo === 3 ? '#c9963f' : hi === 3 ? '#a2947b' : hi === 2 ? '#5b5142' : '#2b251e', hi < 3); }
  // A plaque for each spot
  for (const a of ATLAS) {
    const u = at(a.x), v = down(a.y), s = state[a.i], [edge, lit, face] = [['#1c1814', '#2a241d', '#15120e'], ['#3d362c', '#544a3c', '#1a1612'], ['#a2947b', '#d9ccb4', '#2a241c'], ['#a8762c', '#f0c265', '#3a2a14']][s];
    if (s > 1) for (const [r, al] of [[34, 0.05], [27, 0.08], [21, 0.12]]) { x.fillStyle = s === 3 ? `rgba(255,190,90,${al})` : `rgba(230,220,200,${al * 0.7})`; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); x.fillRect(u - w, v + y, w * 2, 1); } }
    box('#070504', u - 17, v - 16, 34, 34); box(edge, u - 16, v - 16, 32, 32); box(lit, u - 16, v - 16, 32, 1); box(lit, u - 16, v - 16, 1, 32); box(face, u - 14, v - 14, 28, 28);
    if (s) { x.globalAlpha = s === 1 ? 0.28 : 1; const p = artPic('map.' + a.b); if (p) x.drawImage(p, u - 12, v - 12); x.globalAlpha = 1; } else for (const [y, w] of [[-5, 15], [0, 11], [5, 17]]) box('#241f19', u - 8, v + y, w, 1);
    if (s === 3) for (const [p, q] of [[-16, -16], [13, -16], [-16, 13], [13, 13]]) box('#ffe0a0', u + p, v + q, 3, 3);
    if (a.i === way) for (const [p, q, w, h] of [[-19, -19, 38, 2], [-19, 17, 38, 2], [-19, -19, 2, 38], [17, -19, 2, 38]]) box('#6fd0ff', u + p, v + q, w, h);
  }
  for (const k of LORD_KEYS) cutDoor(box, at(LORDS[k].x), down(LORDS[k].y), lordKnown(k), LORD_BITS[k].col);
  if (midKnown()) cutDoor(box, at(0), down(0), lastWins() > 0, PAGE_COL);
  // Fog over everything far from a known spot, thinning in steps like the rest of the pixel art
  const known = [...ATLAS.filter(a => state[a.i] > 1), ...LORD_KEYS.map(k => LORDS[k]), ...(midKnown() ? [LAST] : [])].map(a => [at(a.x), down(a.y)]), bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], S = 3, ink = ['#15161a', '#1b1d22', '#23262b'];
  for (let y = 0; y < WALL_Y; y += S) for (let u = 0; u < WALL_X; u += S) {
    const th = (bay[(y / S & 3) * 4 + (u / S & 3)] + 0.5) / 16; if (Math.min(u, WALL_X - u, y, WALL_Y - y) / 160 < th) { box(ink[0], u, y, S, S); continue; } // the edges run out into the dark
    let d = 1e9; for (const k of known) { const p = k[0] - u, q = k[1] - y, z = p * p + q * q; if (z < d) d = z; } d = Math.sqrt(d);
    const roll = Math.sin(u * 0.021 + Math.sin(y * 0.017) * 2) + Math.sin(y * 0.034 - u * 0.012) + Math.sin((u + y) * 0.05) * 0.4, f = clamp((d - 105 + roll * 16) / 110, 0, 0.86);
    if (f > th) box(ink[roll + th * 0.9 > 1.1 ? 2 : roll + th * 0.9 > -0.2 ? 1 : 0], u, y, S, S);
  }
  return c;
}

/** Where to look first: the open way, then the deepest name still to carve. */
function wallHome() { const w = Save.d.way, a = w && !w.m.lord && spotOf(w.m) || ATLAS.filter(q => spotOpen(q.i)).reduce((x, q) => (isCarved(q.i) ? 0 : 100) + q.t >= (isCarved(x.i) ? 0 : 100) + x.t ? q : x); return a.i; }
function wallView(i) { const a = LORDS[i] || ATLAS[i], w = roomy() ? 1100 : 760; return [a.x - w * (roomy() ? 0.4 : 0.5), a.y - w * 0.4, w, w * 0.8]; }
const wallAll = () => [-1640, -1500, roomy() ? 3980 : 3280, 3000];
const heldAt = i => Save.d.maps.filter(m => m.s === i).sort((a, b) => b.r - a.r || b.m.length - a.m.length);
const STATE_TEXT = ['Lost in the fog', 'Not open yet', 'Open', 'Carved'];

SCREENS.atlas = () => {
  if (!Save.d.mapsOpen) return notYet();
  placeMaps(); freeMap(); tendSway(); if (Wall.on === null || !(ATLAS[Wall.on] || LORDS[Wall.on])) Wall.on = wallHome(); if (!Wall.view) Wall.view = wallView(Wall.on);
  const door = LORDS[Wall.on], s = Save.d, i = door ? wallHome() : Wall.on, a = ATLAS[i], st = spotState(i), M = MAPS[a.b], held = heldAt(i), m = held[Wall.map] || held[0], w = s.way, here = w && w.m.s === i && !w.m.lord, price = mapPrice(i), n = carvedCount(), full = s.maps.length >= MAPS_MAX;
  const names = ATLAS.map(q => {
    const t = spotState(q.i), h = s.maps.some(k => k.s === q.i), label = t ? `${q.n}, tier ${q.t}, ${STATE_TEXT[t].toLowerCase()}` : `A lost name, tier ${q.t}`;
    return `<g data-spot="${q.i}" tabindex="${t ? 0 : -1}" role="button" aria-label="${esc(label)}" aria-pressed="${!door && q.i === i}" class="s${t} ${!door && q.i === i ? 'sel' : ''} ${q.i === Wall.fresh ? 'fresh' : ''}" transform="translate(${q.x} ${q.y})"><rect x="-40" y="-40" width="80" height="80"/>${t > 1 ? `<text y="62">${esc(q.n)}</text>${t === 2 ? `<text class="tn" y="84">Tier ${q.t}</text>` : ''}` : ''}${t > 1 && h ? '<path class="held" d="M34-46l12 12-12 12-12-12z"/>' : ''}${t && swayed(q.i) ? '<path class="sway" d="M-46-18v-28h28M46 18v28h-28M-46 18v28h28M18-46h28v28"/>' : ''}</g>`;
  }).join('') + LORD_KEYS.map(k => doorMark(LORDS[k], door === LORDS[k])).join('') + midMark(door === LAST); Wall.fresh = null;
  const pane = st ? `<div class="ihead">${artHtml('map.' + a.b)}<div><h3>${esc(a.n)}</h3><p class="dim">Tier ${a.t}. ${STATE_TEXT[st]}</p></div></div><p>${esc(M.n)}. Kept by ${BOSSES[M.boss].n}.</p>${swayed(i) ? '<p class="sways">Someone whose name was struck out leans on this place. One time in three, something older keeps it instead.</p>' : ''}` : `<h3>A lost name</h3><p class="dim">Tier ${a.t}. Carve the names around it to clear the fog.</p>`;
  const pickd = held.length > 1 ? `<div class="rubs">${held.map((q, k) => row('wmap:' + k, q === m, RARITY[q.r].col, RARITY[q.r].name, q.m.length ? `${q.m.length} ${q.m.length === 1 ? 'line' : 'lines'}` : 'plain')).join('')}</div>` : '';
  const rest = st === 1 ? `${a.mod ? `<ul><li class="dn1">${MAP_MODS[a.mod][1]} <small class="dim">always here</small></li></ul>` : ''}<p class="dim">Carve a name linked to it first: ${a.to.filter(spotOpen).map(k => esc(ATLAS[k].n)).join(', ')}.</p>` : st < 1 ? ''
    : `${here ? `<p class="up1">This way is open, ${w.left} ${w.left === 1 ? 'entry' : 'entries'} left.</p>` : ''}${m ? `${pickd}${mapFacts(m)}<div class="acts2"><button class="go" data-act="wopen" data-main>Open the way</button>${!m.d && Object.values(pours()).some(n => n > 0) ? '<button class="alt" data-act="topour">Pour a draught</button>' : ''}${waxHeld() ? '<button class="alt" data-act="towax">Press wax</button>' : ''}</div>${w ? `<p class="dim">This closes ${esc(mapName(w.m))}, which has ${w.left} left.</p>` : ''}${weightNote()}` : `${a.mod ? `<ul><li class="dn1">${MAP_MODS[a.mod][1]} <small class="dim">always here</small></li></ul>` : ''}<p class="dim">You hold no map of this spot.</p>`}<div class="acts2"><button class="alt" data-act="wbuy" ${full || s.shards < price ? 'disabled' : ''}>Buy a map for ${price} shards</button></div>${full ? '<p class="dim">Your map case is full.</p>' : s.shards < price ? `<p class="dim">You have ${fmt(s.shards)} shards.</p>` : ''}`;
  return page(`<div class="split wide treemap" style="--c:${st === 3 ? '#f0c265' : '#d9ccb4'}"><div class="wall"><canvas id="wallcv" aria-hidden="true"></canvas><svg id="wall" viewBox="${Wall.view.join(' ')}">${names}</svg></div><div class="pane" data-k="${door ? door.lord : i}">${cap(`${n} of ${ATLAS.length} carved`, marksLeft() > 0 ? `<button class="quiet" data-act="page:atree">${marksLeft()} ${marksLeft() === 1 ? 'point' : 'points'} to spend</button>` : '')}${door === LAST ? keyPane() : door ? doorPane(door) : pane}${Deep.msg ? `<p class="up1 msg">${esc(Deep.msg)}</p>` : ''}${door ? '' : rest}<div class="treego"><button class="alt zm" data-act="wzoom:out" aria-label="Zoom out">-</button><button class="alt zm" data-act="wzoom:in" aria-label="Zoom in">+</button><button class="alt" data-act="wview:all">Whole wall</button><button class="alt" data-act="wview:home">Deepest</button></div></div><div id="nodetip" hidden></div></div>`);
};

/** Paint the part of the wall that the view shows, exactly under the names. */
function putWall() {
  const svg = document.getElementById('wall'), c = document.getElementById('wallcv'); if (!svg) return; svg.setAttribute('viewBox', Wall.view.join(' ')); const m = svg.getScreenCTM(), b = svg.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!m || !b.width) return;
  // Pages can be zoomed by style.css, so measure in the canvas's own pixels
  const w = Math.round(b.width * k), h = Math.round(b.height * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.imageSmoothingEnabled = m.a * k < 0.45; x.fillStyle = '#15161a'; x.fillRect(0, 0, w, h);
  const z = m.a * k; x.drawImage(paintWall(), (m.e - b.left) * k - WALL_X * z, (m.f - b.top) * k - WALL_Y * z, WALL_X * 2 * z, WALL_Y * 2 * z); svg.classList.toggle('far', m.a < 0.42);
}
function zoomWall(k, px = Wall.view[0] + Wall.view[2] / 2, py = Wall.view[1] + Wall.view[3] / 2) { const V = Wall.view; k = clamp(k, 420 / V[2], 3900 / V[2]); V[0] = px - (px - V[0]) * k; V[1] = py - (py - V[1]) * k; V[2] *= k; V[3] *= k; putWall(); }
const spotKey = q => LORDS[q.dataset.spot] ? q.dataset.spot : +q.dataset.spot;
/** Drag to move, wheel or pinch to zoom, click to pick. */
function bindWall() {
  const svg = document.getElementById('wall'); if (!svg) return; putWall(); const pts = new Map(), unit = (x, y) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse()), tip = document.getElementById('nodetip'), hush = () => { tip.hidden = true; }; let drag = null, gap = 0;
  const grab = (e, far) => { drag = { x: e.clientX, y: e.clientY, v: Wall.view.slice(), k: 1 / svg.getScreenCTM().a, far }; }, spread = () => { const [a, b] = [...pts.values()]; return [hypot(a.clientX - b.clientX, a.clientY - b.clientY), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2]; };
  svg.addEventListener('wheel', e => { e.preventDefault(); hush(); const p = unit(e.clientX, e.clientY); zoomWall(e.deltaY > 0 ? 1.15 : 1 / 1.15, p.x, p.y); }, { passive: false });
  svg.addEventListener('pointerdown', e => { hush(); pts.set(e.pointerId, e); grab(e, pts.size > 1); if (pts.size === 2) gap = spread()[0]; });
  svg.addEventListener('pointermove', e => {
    if (drag && pts.has(e.pointerId)) {
      pts.set(e.pointerId, e); if (pts.size === 2) { const [d, x, y] = spread(), p = unit(x, y); if (d > 10 && gap > 10) zoomWall(gap / d, p.x, p.y); gap = d; return; }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.far && hypot(dx, dy) > (Input.touch ? 10 : 5)) { drag.far = true; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* released */ } }
      if (drag.far) { Wall.view[0] = clamp(drag.v[0] - dx * drag.k, -1500 - Wall.view[2] * 0.4, 1500 - Wall.view[2] * 0.4); Wall.view[1] = clamp(drag.v[1] - dy * drag.k, -1500 - Wall.view[3] * 0.5, 1500 - Wall.view[3] * 0.5); putWall(); } return;
    }
    const q = !Input.touch && e.target.closest('[data-spot]'); if (!q || LORDS[q.dataset.spot]) return hush(); const a = ATLAS[q.dataset.spot], t = spotState(a.i), r = heldAt(a.i).length;
    tip.style.setProperty('--c', t === 3 ? '#f0c265' : '#a2947b'); tip.innerHTML = `<h3>${t ? esc(a.n) : 'A lost name'}</h3><p class="dim">Tier ${a.t}. ${STATE_TEXT[t]}${r ? `. ${r} held` : ''}</p>`; tip.hidden = false;
    const b = tip.getBoundingClientRect(), k = e.clientX + 22 + b.width > innerWidth - 12; tip.style.left = (k ? e.clientX - b.width - 18 : e.clientX + 22) + 'px'; tip.style.top = clamp(e.clientY - 20, 12, innerHeight - b.height - 12) + 'px';
  });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, e => { pts.delete(e.pointerId); if (pts.size) grab([...pts.values()][0], true); });
  svg.addEventListener('pointerleave', hush);
  const choose = i => { const same = Wall.on === i; Wall.on = i; Wall.map = 0; Deep.msg = ''; if (!same) { Snd.play('ui'); UI.refresh(); } if (Input.usingPad) focusSpot(i); };
  svg.addEventListener('click', e => { const far = drag && drag.far; drag = null; if (far) return; const q = e.target.closest('[data-spot]'); if (q) choose(spotKey(q)); });
  svg.addEventListener('keydown', e => { const q = e.target.closest('[data-spot]'); if (q && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); choose(spotKey(q)); } });
}
const focusSpot = i => { const f = uiEl.querySelector(`[data-spot="${i}"]`); if (f) f.focus({ preventScroll: true }); };
addEventListener('resize', () => { if (UI.open === 'atlas') putWall(); });
Object.assign(ACT, {
  wmap(k) { Wall.map = +k; Snd.play('ui'); UI.refresh(); },
  wopen() { const h = heldAt(Wall.on); openHeld(h[Wall.map] || h[0]); },
  wbuy() { const m = buyMap(Wall.on); if (!m) return; Wall.map = heldAt(Wall.on).indexOf(m); Deep.msg = ''; changed('buy'); },
  wzoom(d) { Snd.play('ui'); zoomWall(d === 'in' ? 1 / 1.35 : 1.35); },
  wview(k) { if (k === 'home') { Wall.on = wallHome(); Wall.map = 0; } Wall.view = k === 'all' ? wallAll() : wallView(Wall.on); Snd.play('ui'); UI.refresh(); },
  onwall(i) { Wall.on = +i; Wall.map = 0; Wall.view = wallView(+i); ACT.page('atlas'); }
});
/** Coming to Tobin's table always starts at the spot that matters now. */
{ const go = GO.page; GO.page = p => { Wall.on = Wall.view = null; Wall.map = 0; go(p); }; }
