/* =====================================================================
   8c. OVERLAY: floor decals, effects, loot labels and the porthole HUD
   ===================================================================== */
let whiten = false; const INK = '#0a0908';
function fin(fill, lw, st) { g.fillStyle = whiten ? '#fff' : fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = st || INK; g.stroke(); } }

function poly(p, fill, lw = 2, st) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); fin(fill, lw, st); }

function oval(x, y, rx, ry, fill, lw = 2, st, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); fin(fill, lw, st); }

function line(p, col, w) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.lineWidth = w; g.strokeStyle = whiten ? '#fff' : col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }

/** Text waits in a queue so it can be set last, in whole pixels of the same 800 x 600 picture. */
const texts = [];
function label(t, x, y, size, col, align = 'left', font = SANS, w = 600) { const m = g.getTransform(), k = PIX() ? 1 : GPX; texts.push({ t: String(t), x: (m.a * x + m.c * y + m.e) * k, y: (m.b * x + m.d * y + m.f) * k, s: size * Math.hypot(m.a, m.b) * k, col, align, font, a: g.globalAlpha }); }
const fontPx = s => Math.max(1, Math.round(s / 9.7 + 0.27));
/** Local font size after snapping, for measuring text before it is set. */
const fitSize = s => { const m = g.getTransform(), k = Math.hypot(m.a, m.b) * (PIX() ? 1 : GPX); return fontPx(s * k) * 8 / k; };
function flushText() {
  const c = PIX() && gl ? fxG : mainG; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.textBaseline = 'alphabetic';
  for (const q of texts) {
    c.globalAlpha = q.a; c.textAlign = 'left'; const own = q.font === SANS || q.font === SERIF, p = fontPx(q.s); c.font = own ? `${p * 8}px ${q.font}` : `400 ${q.s}px ${q.font}`;
    const w = q.align === 'left' ? 0 : c.measureText(q.t).width, x = Math.round(q.x - (q.align === 'center' ? w / 2 : q.align === 'right' ? w - p : 0)), y = Math.round(q.y);
    c.fillStyle = '#100e0c'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [0, 2]]) c.fillText(q.t, x + a * p, y + b * p); c.fillStyle = q.col; c.fillText(q.t, x, y);
  }
  c.globalAlpha = 1; texts.length = 0;
}

function drawTele(t) {
  const k = clamp(t.t / t.dur, 0, 1), c = '#ff2f48'; if (t.nip) { g.strokeStyle = rgba('#ff5a6e', 0.35 + k * 0.6); g.lineWidth = 2; g.beginPath(); g.arc(t.x, t.y, t.r, 0, TAU); g.stroke(); return; } if (t.soft) { g.strokeStyle = rgba('#ff8a9a', 0.5 + k * 0.5); g.lineWidth = 3; g.beginPath(); g.arc(t.x, t.y, t.r * (1.4 - k * 0.6), 0, TAU); g.stroke(); return; }
  g.lineWidth = 2.5;
  if (t.type === 'circle') {
    g.fillStyle = rgba(c, 0.13); g.beginPath(); g.arc(t.x, t.y, t.r, 0, TAU); g.fill(); g.strokeStyle = rgba('#ff5a6e', 0.95); g.stroke(); g.fillStyle = rgba(c, 0.25); g.beginPath(); g.arc(t.x, t.y, t.r * k, 0, TAU); g.fill();
  } else if (t.type === 'cone') { for (const [r, a] of [[t.r, 0.13], [t.r * k, 0.24]]) { g.fillStyle = rgba(c, a); g.beginPath(); g.moveTo(t.x, t.y); g.arc(t.x, t.y, r, t.a - t.half, t.a + t.half); g.closePath(); g.fill(); if (r === t.r) { g.strokeStyle = rgba('#ff5a6e', 0.95); g.stroke(); } } }
  else { g.save(); g.translate(t.x, t.y); g.rotate(t.a); g.fillStyle = rgba(c, 0.2); g.fillRect(0, -t.w, t.len, t.w * 2); g.fillStyle = rgba(c, 0.38); if (t.thin) g.fillRect(0, -t.w * (1 - k), t.len, t.w * 2 * (1 - k)); else g.fillRect(0, -t.w, t.len * k, t.w * 2); g.strokeStyle = rgba('#ff5a6e', 0.95); g.lineWidth = 2; g.strokeRect(0, -t.w, t.len, t.w * 2); g.restore(); }
}

function blob(x, y, r, seed, n = 30, wob = 0.17) { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * (1 - wob * 0.6 + (Math.sin(a * 3 + seed) + Math.sin(a * 5 + seed * 2.3)) * wob * 0.32 + Math.sin(gameT * 2 + a * 2 + seed) * 0.02); i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.92) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.92); } g.closePath(); }

function drawZone(z) {
  const inn = Math.min(1, z.age * 7), out = Math.min(1, z.t * 2.5), a = inn * out;
  if (ZDRAW[z.type]) ZDRAW[z.type](z, a, inn);
  else if (z.type === 'puddle') { const c = FLASK[z.el].col; blob(z.x, z.y, z.r * inn, z.seed); g.fillStyle = rgba(c, 0.26 * a); g.fill(); g.strokeStyle = rgba(c, 0.8 * a); g.lineWidth = 2.5; g.stroke(); blob(z.x, z.y, z.r * 0.62 * inn, z.seed + 3); g.fillStyle = rgba(c, 0.18 * a); g.fill(); for (let i = 0; i < 4; i++) { const q = (gameT * 0.8 + i * 0.27 + z.seed) % 1, bx = z.x + Math.cos(i * 2.2 + z.seed) * z.r * 0.55, by = z.y + Math.sin(i * 2.2 + z.seed) * z.r * 0.5; if (z.el === 'fire') { g.fillStyle = rgba(q < 0.5 ? '#ffe28a' : c, (1 - q) * a); g.fillRect(bx - 3, by - q * 26, 6 * (1 - q), 9 * (1 - q)); } else if (z.el === 'frost') { line([bx - 7, by, bx + 7, by], rgba('#ffffff', 0.5 * a), 1.5); line([bx, by - 6, bx, by + 6], rgba('#ffffff', 0.5 * a), 1.5); } else { g.strokeStyle = rgba('#e6ffb0', (1 - q) * a); g.lineWidth = 1.5; g.beginPath(); g.arc(bx, by, q * 7, 0, TAU); g.stroke(); } } }
  else if (z.type === 'hot') { blob(z.x, z.y, z.r * inn, z.seed); g.fillStyle = rgba('#ff2f48', 0.2 * a); g.fill(); g.strokeStyle = rgba('#ff5a6e', 0.95 * a); g.lineWidth = 2.5; g.stroke(); }
  else if (z.type === 'steamx') { for (let i = 0; i < 7; i++) { const q = i / 7 * TAU + z.seed + gameT * 0.3; glow(z.x + Math.cos(q) * z.r * 0.5, z.y + Math.sin(q) * z.r * 0.45, z.r * 0.6, '#ece9e5', 0.28 * a); } }
  else if (z.type === 'stasis') { const c = '#6fe0ff', r = z.r * ease(inn); g.fillStyle = rgba(c, 0.11 * a); g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); g.fill(); g.strokeStyle = rgba(c, 0.9 * a); g.lineWidth = 3; g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(z.x, z.y, r * 0.86, 0, TAU); g.stroke(); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; line([z.x + Math.cos(q) * r * 0.88, z.y + Math.sin(q) * r * 0.88, z.x + Math.cos(q) * r * 0.98, z.y + Math.sin(q) * r * 0.98], rgba('#e8d39a', 0.9 * a), i % 3 ? 2 : 4.5); } const h = z.age * 0.9, m = z.t / z.m * TAU; line([z.x, z.y, z.x + Math.cos(h) * r * 0.5, z.y + Math.sin(h) * r * 0.5], rgba('#e8d39a', 0.6 * a), 3); line([z.x, z.y, z.x + Math.cos(-m) * r * 0.75, z.y + Math.sin(-m) * r * 0.75], rgba('#e8d39a', 0.6 * a), 2); }
  else if (z.type === 'well') { const c = '#ff9d4d'; for (let i = 0; i < 4; i++) { const q = 1 - ((z.age * 1.5 + i / 4) % 1); g.strokeStyle = rgba(c, (1 - q) * 0.8 * a); g.lineWidth = 3; g.beginPath(); g.arc(z.x, z.y, z.r * q, 0, TAU); g.stroke(); } g.strokeStyle = rgba(c, 0.5 * a); g.lineWidth = 1.5; g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.stroke(); oval(z.x, z.y, 22 + Math.sin(gameT * 20) * 2, 22, '#06030a', 4, '#ffd0a0'); }
}

function slotIcon(slot, s, c) {
  if (slot === 'weapon') { g.save(); g.rotate(0.7); poly([-s * 0.2, s * 0.4, -s * 0.24, -s * 0.8, 0, -s * 1.2, s * 0.24, -s * 0.8, s * 0.2, s * 0.4], c, 1.5); line([-s * 0.5, s * 0.45, s * 0.5, s * 0.45], c, 3); line([0, s * 0.5, 0, s], '#8a6a48', 3); g.restore(); }
  else if (slot === 'helm') { g.beginPath(); g.moveTo(-s * 0.8, s * 0.7); g.lineTo(-s * 0.8, -s * 0.1); g.quadraticCurveTo(0, -s * 1.5, s * 0.8, -s * 0.1); g.lineTo(s * 0.8, s * 0.7); g.lineTo(s * 0.25, s * 0.7); g.lineTo(s * 0.25, 0); g.lineTo(-s * 0.25, 0); g.lineTo(-s * 0.25, s * 0.7); g.closePath(); fin(c, 1.5); }
  else if (slot === 'armor') poly([-s, -s * 0.7, -s * 0.4, -s * 0.9, 0, -s * 0.5, s * 0.4, -s * 0.9, s, -s * 0.7, s * 0.7, 0, s * 0.6, s, -s * 0.6, s, -s * 0.7, 0], c, 1.5);
  else if (slot === 'ring') { g.lineWidth = s * 0.34; g.strokeStyle = c; g.beginPath(); g.arc(0, s * 0.2, s * 0.62, 0, TAU); g.stroke(); poly([-s * 0.4, -s * 0.6, 0, -s * 1.1, s * 0.4, -s * 0.6, 0, -s * 0.2], '#fff', 1.2); }
  else if (slot === 'gloves') { poly([-s * 0.6, s, -s * 0.7, 0, -s, -s * 0.3, -s * 0.7, -s * 0.6, -s * 0.4, -s * 0.3, -s * 0.4, -s, s * 0.6, -s, s * 0.7, 0, s * 0.5, s], c, 1.5); line([-s * 0.6, s * 0.5, s * 0.55, s * 0.5], '#0a0908', 2); }
  else if (slot === 'boots') { poly([-s * 0.6, -s, s * 0.2, -s, s * 0.2, s * 0.2, s, s * 0.5, s, s * 0.9, -s * 0.6, s * 0.9], c, 1.5); line([-s * 0.6, -s * 0.6, s * 0.2, -s * 0.6], '#0a0908', 2); }
  else if (slot === 'offhand') { poly([-s * 0.85, -s * 0.8, 0, -s, s * 0.85, -s * 0.8, s * 0.7, s * 0.3, 0, s, -s * 0.7, s * 0.3], c, 1.5); oval(0, -s * 0.1, s * 0.28, s * 0.28, '#0a0908', 0); }
  else { poly([0, -s * 1.1, s * 0.75, -s * 0.3, s * 0.45, s * 0.9, -s * 0.45, s * 0.9, -s * 0.75, -s * 0.3], c, 1.5); oval(0, 0, s * 0.3, s * 0.42, '#0a0908', 0); }
}

function firstIcon(cls, i, c) {
  const L2 = (p, w = 3) => line(p, c, w), A = (x, y, r, a = 0, b = TAU, w = 3) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  if (cls === 'chrono') [() => { poly([-12, 7, 11, -8, 2, 6], c, 0); L2([-13, -5, -3, -11], 2.5); }, () => { A(0, 0, 13); L2([0, 0, 0, -9]); L2([0, 0, 6, 3]); }, () => { L2([-14, 9, 14, -9], 5); L2([-8, -10, -2, -4], 2); L2([4, 4, 10, 10], 2); }, () => { A(0, 1, 11, -2.2, 2.6); poly([-13, -12, -2, -11, -9, -2], c, 0); }, () => { L2([-12, 0, 3, 0], 3); poly([2, -8, 14, 0, 2, 8], c, 0); L2([-13, -7, -5, -7], 2); L2([-13, 7, -5, 7], 2); }][i]();
  else if (cls === 'warden') [() => { L2([-13, 12, -4, 3], 5); L2([-4, 3, 4, -5], 2); oval(8, -8, 6.5, 6.5, c, 0); }, () => { L2([0, -13, 0, 11], 4); A(0, 1, 11, 0.3, Math.PI - 0.3, 4); L2([-6, -7, 6, -7], 3); }, () => { oval(0, 0, 5, 5, c, 0); A(0, 0, 10, 0.3, 2.6); A(0, 0, 14, 3.4, 5.8, 2.5); }, () => { poly([-11, -12, 11, -12, 11, 2, 0, 14, -11, 2], 'rgba(0,0,0,0)', 3, c); L2([0, -7, 0, 6], 3); }, () => { poly([-3, -11, 13, 0, -3, 11, 1, 0], c, 0); L2([-13, -5, -7, -5], 3); L2([-13, 5, -7, 5], 3); }][i]();
  else { const fl = q => { poly([-4, -13, 4, -13, 4, -5, 11, 9, 7, 13, -7, 13, -11, 9, -4, -5], 'rgba(0,0,0,0)', 2.6, q); poly([-7, 4, 7, 4, 10, 10, 6, 12, -6, 12, -10, 10], q, 0); }; [() => fl('#a8f04a'), () => fl('#8fe6ff'), () => fl('#ffb03a'), () => { oval(0, 3, 10, 7, c, 0); for (const k of [-1, 1]) { L2([k * 8, 0, k * 12, -6], 3); oval(k * 10, -10, 4, 4, c, 0); L2([k * 6, 8, k * 9, 13], 2.5); oval(k * 3.5, 2, 1.8, 2, '#0b0d06', 0); } }, () => { for (let k = 0; k < 3; k++) oval(-9 + k * 9, 6 - k * 6, 3.5 + k * 1.6, 3.5 + k * 1.6, c, 0); }][i](); }
}

function wrap(txt, w) { const out = []; let l = ''; for (const s of txt.split(' ')) { if (g.measureText(l + s).width > w && l) { out.push(l.trim()); l = ''; } l += s + ' '; } out.push(l.trim()); return out; }

/** How to take what lies there, in the player's own keys. */
const lootKeys = () => { const f = Binds.say('KeyF'), x = Binds.say('KeyX'); return [f && `${f} bag`, f && `Hold ${f} wear`, x && `${x} salvage`].filter(Boolean).join('  '); };
/** Loot at your feet: only what would change if you put it on. */
function comparePanel(it, vw, vh) {
  const old = P.gear[it.slot], w = 270, rows = deltas(it, old), c = hue(it), tall = vh > vw; g.font = `${fitSize(13)}px ${SANS}`;
  const notes = [...(it.base ? [[`${it.old ? 'Counts as ' : ''}${BASES[it.base].n}${handsOf(it)}`, BASES[it.base].col]] : []), ...(handsFull(it) ? [['Your weapon needs both hands', '#ff9aa6']] : twoHanded(it) && P.gear.offhand ? [['Your offhand comes off', '#ff9aa6']] : []), ...(it.ult ? [[ULTRAS[it.ult].up, '#ffd9a0'], [ULTRAS[it.ult].dn, '#c9a0a0']].flatMap(q => wrap(q[0], w - 32).map(l => [l, q[1]])) : []), ...(it.une ? wrap(UNERASED[it.une].up, w - 32).map(l => [l, UNE_COL]) : []), ...(old && old.une ? wrap('Loses: ' + UNERASED[old.une].n, w - 32).map(l => [l, '#ff9aa6']) : []), ...powersOf(it).flatMap(u => wrap(UNIQUES[u][1], w - 32).map(l => [l, '#ffcf7a'])), ...(old ? powersOf(old) : []).flatMap(u => wrap('Loses: ' + UNIQUES[u][1], w - 32).map(l => [l, '#ff9aa6'])), ...(old ? [old.epi && EPIS[old.epi].n, old.over && NAMES[old.over].n, old.word && WORDS[old.word].n] : []).filter(Boolean).flatMap(n => wrap('Loses: ' + n, w - 32).map(l => [l, '#ff9aa6'])), ...(it.tor ? [[`Depth ${it.tor}${old && old.tor ? `, yours ${old.tor}` : ''}`, BRAND_COL]] : []), ...(it.brand ? wrap(`${BRANDS[it.brand].n} ×${brandVal(it).toFixed(2)} ${BRANDS[it.brand].t}`, w - 32).map(l => [l, BRAND_COL]) : []), ...(old && old.brand ? wrap(`Loses: ${BRANDS[old.brand].n} ×${brandVal(old).toFixed(2)}`, w - 32).map(l => [l, '#ff9aa6']) : []), ...(it.sock ? [[`${it.sock} jewel ${it.sock > 1 ? 'sockets' : 'socket'}`, '#bdb4a4']] : [])];
  g.font = `${fitSize(16)}px ${SERIF}`; const name = wrap(it.name.replace(/ of .*/, it.rar === 3 ? '$&' : ''), w - 86).slice(0, 2), h = 50 + Math.max(2, name.length) * 19 + rows.length * 19 + notes.length * 17 + (notes.length ? 6 : 0) + (Input.touch ? 0 : 26), x = !Input.touch ? vw - w - 16 : tall ? (vw - w) / 2 : 12, y = Input.touch ? (tall ? 84 : 78) : Math.max(8, vh - h - (PIX() ? 132 : 20));
  g.fillStyle = 'rgba(18,15,12,.94)'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, 3, h); artAt(artOf(it), x + 38, y + 34, 48); if (it.uniq) artAt('power.' + it.uniq, x + 25, y + 21, 22); let yy = y + 26; for (const l of name) { label(l, x + 70, yy, 16, c, 'left', SERIF); yy += 19; } label(old ? `${it.slot[0].toUpperCase() + it.slot.slice(1)}, against yours` : `${it.slot[0].toUpperCase() + it.slot.slice(1)}, slot is empty`, x + 70, yy, 12, '#a79f8f'); yy += name.length > 1 ? 24 : 43;
  for (const [n, t, up] of rows) { label(n, x + 16, yy, 13, '#e9e2d2'); label(t.replace('−', '-'), x + w - 16, yy, 13, up ? '#7dff9a' : '#ff8a90', 'right'); yy += 19; } if (notes.length) yy += 4; for (const [l, q] of notes) { label(l, x + 16, yy, 13, q); yy += 17; }
  if (Grab && Grab.g.it === it) { g.fillStyle = c; g.fillRect(x, y + h - 3, w * grabbed(), 3); }
  if (!Input.touch) label(lootKeys(), x + 16, y + h - 14, 13, '#a79f8f');
}
function glow(x, y, r, col, a = 1) { g.globalAlpha = a; g.drawImage(glowOf(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
/** Lantern and candle light, never quite steady. */
function flame(x, y, h, t, k = 1) { const X = IX(x, y), Y = IY(x, y, h), c = L.biome.torch; glow(X, Y, (32 + Math.sin(t * 9) * 2 + Math.sin(t * 23) * 1.5) * k, c, 0.5); glow(X, Y, 11 * k, '#fff4dc', 0.7); }
/** What hangs in the air: rain, moths, loose pages, lime dust or flecks of gold. */
function motes(t) {
  const cx = Math.floor(Cam.x / 130), cy = Math.floor(Cam.y / 130), air = L.biome.air;
  if (air === 'rain') { g.strokeStyle = 'rgba(178,190,200,.38)'; g.lineWidth = 1.4; g.beginPath(); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) for (let k = 0; k < 2; k++) { const a = cx + i, b = cy + j, s = hash2((a + k * 71) & 255, b & 255), x = (a + hash2(b & 255, (a + k * 31) & 255)) * 130, y = (b + s) * 130, q = (t * (1.5 + s * 0.5) + s * 9) % 1, X = IX(x, y) - q * 14, Y = IY(x, y, 330 * (1 - q)); g.moveTo(X, Y); g.lineTo(X - 2.4, Y + 17); if (q > 0.93 && tileAt(x, y)) { g.moveTo(X - 7, Y + 14); g.lineTo(X + 1, Y + 14); } } g.stroke(); return; }
  for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
    const a = cx + i, b = cy + j, s = hash2(a & 255, b & 255); if (s > (air === 'dust' ? 0.9 : 0.42)) continue; const x = (a + hash2(b & 255, a & 255)) * 130, y = (b + s * 2) * 130; if (tileAt(x, y) === 0) continue; const q = (t * (0.05 + s * 0.09) + s * 9) % 1, al = Math.sin(q * Math.PI);
    if (air === 'moth') { const X = IX(x, y) + Math.sin(t * 1.3 + s * 40) * 34, Y = IY(x, y, 44 + Math.sin(t * 2.1 + s * 30) * 22), f = Math.abs(Math.sin(t * 13 + s * 50)) * 4 + 1; g.fillStyle = rgba('#d8ccb0', 0.8); g.fillRect(X - f, Y - 1.5, f, 3); g.fillRect(X + 1, Y - 1.5, f, 3); }
    else if (air === 'page') { const w = Math.sin(t * 1.6 + s * 40); g.fillStyle = rgba('#d2c8b0', al * 0.7); g.fillRect(IX(x, y) + w * 26, IY(x, y, 130 * (1 - q)), 3 + Math.abs(w) * 5, 4); }
    else if (air === 'dust') { g.fillStyle = rgba('#e8e2d2', al * 0.55); const z = 1.4 + s * 1.6; g.fillRect(IX(x, y) + q * 40, IY(x, y, 90 * (1 - q)), z, z); }
    else { g.fillStyle = rgba('#e8c878', al * 0.6); const z = 1.4 + s * 3; g.fillRect(IX(x, y) + Math.sin(t + s * 20) * 5, IY(x, y, 4 + q * 110), z, z); }
  }
}

/* ---------- Painted on the floor, underneath every figure ---------- */
function paintGround() {
  beginGround(); const see = o => inView(o.x, o.y, 260);
  if (L.spec.hub && see({ x: L.start.px, y: L.start.py })) { const r = L.start; g.strokeStyle = 'rgba(190,175,153,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(r.px, r.py, 92, 0, TAU); g.arc(r.px, r.py, 82, 0, TAU); g.stroke(); }
  for (const c of corpses) if (see(c)) { g.globalAlpha = Math.min(1, c.t / 3, (22 - c.t) * 2) * 0.75; blob(c.x, c.y, c.r * 1.9, c.rot * 9, 26, 0.5); g.fillStyle = '#2a1a1a'; g.fill(); blob(c.x + 4, c.y + 2, c.r * 1.2, c.rot * 5, 26, 0.5); g.fillStyle = '#46302a'; g.fill(); g.globalAlpha = 1; }
  for (const t of L.traps) if (see(t) && t.kind === 'spikes') { g.fillStyle = 'rgba(39,35,29,.7)'; g.fillRect(t.x - 21, t.y - 21, 42, 42); g.strokeStyle = t.st === 1 ? '#ff4a3a' : '#847865'; g.lineWidth = t.st === 1 ? 4 : 2; g.strokeRect(t.x - 20, t.y - 20, 40, 40); g.fillStyle = '#000'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(t.x - 13 + (i % 3) * 13, t.y - 13 + Math.floor(i / 3) * 13, 3.4, 0, TAU); g.fill(); } }
  for (const t of L.traps) if (see(t) && t.kind === 'vent' && (t.warn || t.on)) { g.strokeStyle = '#ff4a3a'; g.lineWidth = 3; g.beginPath(); g.arc(t.x, t.y, 21, 0, TAU); g.stroke(); if (t.warn) line([t.x, t.y, t.x + Math.cos(t.ang) * t.len, t.y + Math.sin(t.ang) * t.len], 'rgba(255,74,58,.5)', 3); }
  for (const p of L.props) if (p.kind === 'stairs' && see(p)) { for (let i = 0; i < 8; i++) { const q = 60 - i * 7; g.fillStyle = `rgb(${92 - i * 12},${86 - i * 11},${78 - i * 10})`; g.fillRect(p.x - q, p.y - q, q * 2, q * 2); } g.strokeStyle = rgba('#ffd89a', 0.6 + Math.sin(gameT * 2.4) * 0.25); g.lineWidth = 3; g.strokeRect(p.x - 61, p.y - 61, 122, 122); }
  for (const p of L.props) if (p.kind === 'door' && see(p)) { for (let k = 0; k < 4; k++) { g.strokeStyle = rgba(k % 2 ? '#e8e2d2' : '#ffd89a', 0.7 - k * 0.13); g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = k * TAU / 4 + i * 0.17 + gameT * 1.3, r = 54 * (1 - i / 27); g[i ? 'lineTo' : 'moveTo'](p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } g.stroke(); } }
  for (const q of zones) if (see(q) && q.type !== 'steam') drawZone(q);
  for (const e of foes) if (e.wait) continue; else if (e.spawn > 0) { const k = clamp(e.spawn / 0.85, 0, 1), r = e.r + 14; g.strokeStyle = '#ff4a3a'; g.lineWidth = 3; g.beginPath(); g.arc(e.x, e.y, r, 0, TAU * (1 - k) + 0.3); g.stroke(); g.fillStyle = 'rgba(255,40,40,.16)'; g.fill(); } else if (e.elite || e.past) { g.strokeStyle = e.past ? '#ff5a6e' : ELITE[e.elite[0]].col; g.lineWidth = 3; g.setLineDash([10, 7]); g.lineDashOffset = -gameT * 26; g.beginPath(); g.arc(e.x, e.y, e.r * 1.6, 0, TAU); g.stroke(); g.setLineDash([]); }
  paintRing(); paintDuel(); paintWater(); paintLords(); paintPage(); if (!P.dead) kitGround();
  if (P.mark) { const m = P.mark; g.strokeStyle = '#e8d39a'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, 20, 0, TAU); g.stroke(); g.beginPath(); g.arc(m.x, m.y, 27, -Math.PI / 2, -Math.PI / 2 + TAU * m.t / 8); g.stroke(); }
  for (const t of teles) { const q = warnShown(t); if (q === 1) drawTele(t); else if (q) faintTele(t); }
  for (const r of rings) if (r.fx) { const a = r.t / r.m; g.strokeStyle = rgba(r.col, a); g.lineWidth = r.w * a + 1.5; g.beginPath(); g.arc(r.x, r.y, r.r, 0, TAU); g.stroke(); } else { const a0 = r.gap ? r.ga + r.gap / 2 : 0, a1 = r.gap ? r.ga - r.gap / 2 + TAU : TAU; g.lineCap = 'butt'; for (const [c, w] of [['#0a0908', r.w * 2 + 5], ['#ff3b3a', r.w * 1.8], ['#ffd6c0', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(r.x, r.y, r.r, a0, a1); g.stroke(); } }
  if (L.locked) for (const q of L.locked.doors) { const x = q[0] * T, y = q[1] * T; g.fillStyle = 'rgba(255,60,40,.2)'; g.fillRect(x, y, T, T); }
  for (const i of items) if (see(i) && i.it.rar) { g.fillStyle = rgba(hue(i.it), 0.22); g.beginPath(); g.arc(i.x, i.y, 20, 0, TAU); g.fill(); g.strokeStyle = rgba(hue(i.it), 0.8); g.lineWidth = 2; g.stroke(); }
  if (!P.dead) { // resource ring at the hero's feet
    const f = resFrac(), C = CLASSES[P.cls]; g.lineCap = 'butt'; g.lineWidth = 4; g.strokeStyle = 'rgba(12,11,9,.55)'; g.beginPath(); g.arc(P.x, P.y, 25, 0, TAU); g.stroke(); g.strokeStyle = C.resCol;
    if (P.cls === 'warden') for (let i = 0; i < P.st.maxCharge; i++) { const q = clamp(P.res - i, 0, 1); if (q > 0) { g.globalAlpha = q >= 1 ? 1 : 0.4; const s = TAU / P.st.maxCharge; g.beginPath(); g.arc(P.x, P.y, 25, i * s + 0.12, i * s + 0.12 + (s - 0.24) * q); g.stroke(); } } else { g.beginPath(); g.arc(P.x, P.y, 25, 0.785 - Math.PI, 0.785 - Math.PI + TAU * f); g.stroke(); } g.globalAlpha = 1;
  }
}

/* ---------- Drawn over the 3D view ---------- */
/** Local floor-plane transform at a given height, for arcs that belong in the world. */
function planeAt(h, fn) { const m = g.getTransform(); g.transform(R2, R2 * 0.5, -R2, R2 * 0.5, 0, -h * 0.866); fn(); g.setTransform(m); }
function drawShot(s) {
  if (s.kind === 'anchor') { const n = Math.max(3, Math.ceil(hypot(s.x - P.x, s.y - P.y) / 13)); for (let i = 0; i < n; i++) { const k = i / n, x = lerp(P.x, s.x, k), y = lerp(P.y, s.y, k), X = IX(x, y), Y = IY(x, y, lerp(30, 24, k)), a = Math.atan2(IY(s.x, s.y) - IY(P.x, P.y), IX(s.x, s.y) - IX(P.x, P.y)); oval(X, Y, 5.4, i % 2 ? 1.6 : 3, i % 2 ? '#6d7078' : '#aeaca8', 1.4, INK, a); } return; }
  if (longShot(s) || kitShot(s) || mirrorShot(s) || inkShot(s)) return;
  if (s.kind === 'flask') { const X = IX(s.x, s.y), Y = IY(s.x, s.y, 26 + s.z * 1.1); glow(X, Y, 22, s.col, 0.6); g.save(); g.translate(X, Y); g.rotate(s.t * 9); oval(0, 0, 5.5, 6.4, s.col, 1.6, '#f3ffe0'); line([0, -6, 0, -10], '#d8cba6', 3.4); g.restore(); return; }
  const X = IX(s.x, s.y), Y = IY(s.x, s.y, 22), a = Math.atan2((Math.cos(s.a) + Math.sin(s.a)) * 0.5, Math.cos(s.a) - Math.sin(s.a)); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(X, IY(s.x, s.y), 6, 3, 0, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; glow(X, Y, s.mine ? 26 : 22, s.mine ? s.col : '#ff3a2a', 0.7); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(X, Y); g.rotate(a);
  if (s.mine) poly([14, 0, 0, -4, -17, 0, 0, 4], s.col, 1.2, '#ffffff'); else if (s.kind === 'arrow') { line([-16, 0, 10, 0], INK, 5); line([-16, 0, 10, 0], '#e8d6b4', 2.2); poly([17, 0, 8, -4, 8, 4], '#ff5a4a', 1); } else { oval(0, 0, s.r + 1.5, s.r + 1.5, INK, 0); oval(0, 0, s.r - 0.5, s.r - 0.5, '#ff3b2e', 0); oval(-1, -1, s.r * 0.45, s.r * 0.45, '#ffe9d0', 0); } g.restore();
}
/** How high a foe's bar hangs. */
const headOf = e => e.boss ? 40 + e.r * 1.6 : ({ mite: 24, brute: 92, bloat: 62, pod: 66, ghoul: 56, necro: 88 }[e.type] || 72) * (e.elite ? 1.28 : 1);
/** Damage adds up over the foe's head: gold when most of it was critical, small when it is only burning or poison. */
function tallyOver() {
  for (const t of tallies) {
    if (!inView(t.x, t.y) || (!t.hit && t.sum < 1)) continue;
    const k = t.off / TALLY.fade, up = t.own && !t.e.boss ? 24 : 13; g.globalAlpha = 1 - k;
    label(tallyWord(t.seen > t.sum - 0.5 ? t.sum : t.seen), IX(t.x, t.y), IY(t.x, t.y, headOf(t.e)) - up - t.bump * 3 - k * 14, t.hit ? 14 : 10, !t.hit ? t.col : t.crit > t.sum / 2 ? '#ffd84a' : '#f4f1e8', 'center', SANS, 700);
  }
  g.globalAlpha = 1;
}
function foeOverlay(e) {
  if (e.spawn > 0 || e.boss) return; const X = IX(e.x, e.y), Y = IY(e.x, e.y, headOf(e)) - 6;
  if (e.past) label(e.title, X, Y - 9, 15, '#ff9aa6', 'center', SERIF); if (e.elite) label(e.title || e.elite.map(k => ELITE[k].n).join(' ') + ' ' + FOES[e.type].n, X, Y - 9, 13, ELITE[e.elite[0]].col, 'center', SERIF);
  if (e.alert > 0) label('!', X, Y - (e.elite || e.past ? 24 : 8) - (0.8 - e.alert) * 8, 22, '#ff8a6a', 'center', SERIF);
  if (e.linked) { g.strokeStyle = 'rgba(110,255,166,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X, Y + 24); g.lineTo(IX(e.linked.x, e.linked.y), IY(e.linked.x, e.linked.y, 60)); g.stroke(); }
  if (e.hp < e.max || e.elite || e.past) { const w = Math.max(28, e.r * 2) * (e.past ? 2.6 : e.elite ? 1.3 : 1); g.fillStyle = '#080506'; g.fillRect(X - w / 2 - 1.5, Y - 1.5, w + 3, 6.5); g.fillStyle = e.vuln > 0 ? '#8fe6ff' : '#b81f1c'; g.fillRect(X - w / 2, Y, w * clamp(e.hp / e.max, 0, 1), 3.5); if (e.wardHp > 0) { g.fillStyle = '#7fc6ff'; g.fillRect(X - w / 2, Y - 4, w * clamp(e.wardHp / e.wardMax, 0, 1), 2.5); } }
  if (e.poiseMax) { const w = Math.max(28, e.r * 2) * (e.past ? 2.6 : 1.3), d = e.stagger > 0; g.fillStyle = '#080506'; g.fillRect(X - w / 2 - 1.5, Y + 5, w + 3, 4); g.fillStyle = d ? '#fff2c4' : '#c9a35a'; g.fillRect(X - w / 2, Y + 5.5, w * clamp(d ? e.stagger / e.staggerMax : e.poise / e.poiseMax, 0, 1), 2.5); }
  let k = 0; const dy = e.poiseMax ? 11 : 7, dot = c => { g.fillStyle = INK; g.fillRect(X - 14 + k * 8, Y + dy, 7, 7); g.fillStyle = c; g.fillRect(X - 13 + k * 8, Y + dy + 1, 5, 5); k++; };
  if (e.poison > 0) { dot('#a8f04a'); if (e.poison >= 5) { label(Math.floor(e.poison), X - 7 + k * 8, Y + dy + 8, 10, '#c4ff5e', 'center'); k += 2; } } if (e.burn > 0) dot('#ffb03a'); if (e.chill > 0) dot('#8fe6ff'); if (e.stun > 0) dot('#fff2a8');
}
/** Loot names lie on the floor in rarity colours, stacked so they never overlap. */
function lootLabels(F) {
  const used = [], k = Input.touch ? Math.max(1, 0.95 / Cam.zoom) : 1; for (const i of items.slice().sort((a, b) => IY(b.x, b.y) - IY(a.x, a.y))) if (i.z <= 0 && lootShown(i) && inView(i.x, i.y)) {
    const c = hue(i.it), on = F && F.item === i; g.font = `${fitSize(13 * k)}px ${SERIF}`; const up = i.it.score - itemScore(P.gear[i.it.slot]), txt = i.it.name.replace(/ of .*/, i.it.rar === 3 ? '$&' : ''), w = g.measureText(txt).width + 30 * k, X = IX(i.x, i.y); let Y = IY(i.x, i.y) - 28 * k;
    for (let n = 0; n < 8 && used.some(u => Math.abs(u[0] - X) < (u[2] + w) / 2 && Math.abs(u[1] - Y) < 19 * k); n++) Y -= 19 * k; used.push([X, Y, w]); g.fillStyle = on ? 'rgba(62,58,52,.94)' : 'rgba(19,16,12,.85)'; g.fillRect(X - w / 2, Y - 9 * k, w, 18 * k); if (on) { g.strokeStyle = c; g.lineWidth = 1.5; g.strokeRect(X - w / 2, Y - 9 * k, w, 18 * k); }
    label(txt, X - 7 * k, Y + 4.5 * k, 13 * k, c, 'center'); if (!i.old) label(up > 0 ? '▲' : '▼', X + w / 2 - 10 * k, Y + 4.5 * k, 13 * k, up > 0 ? '#7dff9a' : '#8d8478', 'center');
  }
}
function sealDoors() { for (const q of L.locked.doors) { const x = q[0] * T, y = q[1] * T, r = L.locked, side = q[0] < r.x0 || q[0] > r.x1, a = 0.5 + Math.sin(gameT * 5 + q[0] + q[1]) * 0.2, mx = x + 24, my = y + 24, p = side ? [[mx, y], [mx, y + T]] : [[x, my], [x + T, my]], A = [IX(...p[0]), IY(...p[0])], B = [IX(...p[1]), IY(...p[1])]; for (let b = 0; b < 8; b++) { const h0 = b * 6, h1 = h0 + 6; g.fillStyle = `rgba(255,${70 + b * 6},40,${a * (1 - b / 8) * 0.8})`; g.beginPath(); g.moveTo(A[0], A[1] - h0); g.lineTo(B[0], B[1] - h0); g.lineTo(B[0], B[1] - h1); g.lineTo(A[0], A[1] - h1); g.fill(); } } }

function render() {
  const dt = clamp(gameT - lastG, 0, 0.05); lastG = gameT; frameNo++; Cam.sx = rand(-1, 1) * Cam.shake * 0.7; Cam.sy = rand(-1, 1) * Cam.shake * 0.7;
  if (!gl) { overlayT(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H); label(glError, W / 2, H / 2, 18, '#ffb0a0', 'center'); flushText(); return; }
  clearOverlay(); syncActors(dt); paintLights(); snapCam(() => { paintGround(); paintOver(); if (PIX()) flushText(); draw3D(gameT); }); flushText();
}
function paintOver() {
  overlayT(); motes(gameT); const F = UI.open ? null : focus();
  if (L.locked) sealDoors();
  for (const i of items) if ((i.it.ult || i.it.une) && inView(i.x, i.y)) ultraBeam(i); else if (i.it.rar > 0 && inView(i.x, i.y)) { const X = IX(i.x, i.y), Y = IY(i.x, i.y), h = [0, 70, 130, 220][i.it.rar], c = hue(i.it), q = g.createLinearGradient(0, Y, 0, Y - h); q.addColorStop(0, rgba(c, 0.6)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(X - 1 - i.it.rar, Y - h, 2 + i.it.rar * 2, h); }
  for (const o of orbs) { const X = IX(o.x, o.y), Y = IY(o.x, o.y, 9 + Math.sin(gameT * 4 + o.x) * 2); if (o.sure) chaseBeam(o, X, Y); else if (o.kind === 'hp') { glow(X, Y, 26, '#ff3a3a', 0.6); oval(X, Y, 7.5, 7.5, '#b0141c', 1.8, '#ffd0b0'); oval(X - 2.4, Y - 2.6, 2, 1.6, '#ffc0b0', 0); } else if (o.kind !== 'shard') { const D = o.kind === 'gem' ? GEMS[o.id] : o.kind === 'map' ? { col: RARITY[o.m.r].col } : o.kind === 'twist' ? { col: '#ffb3e6' } : o.kind === 'jewel' ? JEWELS[o.id] : o.kind === 'letter' ? { col: '#ffe9c0' } : matOf(o.id); glow(X, Y - 4, 28, D.col, 0.7); artAt(orbArt(o), X, Y - 4); } else { const s = 4 + Math.min(4, o.v); glow(X, Y, 15, '#6fd0ff', 0.5); poly([X, Y - s, X + s * 0.6, Y, X, Y + s, X - s * 0.6, Y], '#9fe8ff', 1.2, '#eafcff'); } }
  if (P.swing) { const s = P.swing, k = 1 - s.t / s.m, a0 = s.aim - s.half * s.dir, sp = s.half * 2 * s.dir, a = a0 + sp * ease(k); planeAt(24, () => { for (let i = 0; i < 9; i++) { const q = a - sp * 0.05 * i; g.lineCap = 'butt'; g.strokeStyle = rgba(s.third ? '#ffe0b8' : '#e8d8c0', (1 - i / 9) * 0.5); g.lineWidth = 20 - i * 2; g.beginPath(); g.arc(P.x, P.y, s.r - 14, Math.min(q, q - sp * 0.06), Math.max(q, q - sp * 0.06)); g.stroke(); } }); const x = P.x + Math.cos(a) * (s.r - 12), y = P.y + Math.sin(a) * (s.r - 12), n = 8; for (let i = 2; i < n; i++) { const q = i / n; oval(IX(lerp(P.x, x, q), lerp(P.y, y, q)), IY(lerp(P.x, x, q), lerp(P.y, y, q), 26), 3.6, 2.4, i % 2 ? '#6d7078' : '#aeaca8', 1.2); } oval(IX(x, y), IY(x, y, 24), 9, 9, '#95938f', 2); oval(IX(x, y) - 3, IY(x, y, 24) - 3, 3, 2.4, '#ebe9e7', 0); }
  if (bn('blades')) for (let i = 0; i < 3; i++) { const a = gameT * 3.1 + i * TAU / 3, r = 86 * P.st.area, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; glow(IX(x, y), IY(x, y, 22), 24, '#e5d7c2', 0.6); planeAt(22, () => { g.save(); g.translate(x, y); g.rotate(a + 1.9); poly([0, -22, 6, 5, 0, 14, -6, 5], '#f6f1e9', 1.5, '#b4a48b'); g.restore(); }); }
  if (!P.dead) { const X = IX(P.x, P.y), Y = IY(P.x, P.y, 32); if (P.bulwark > 0) { g.strokeStyle = 'rgba(255,217,168,.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, 36, 42 + Math.sin(gameT * 14) * 2, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,157,77,.14)'; g.fill(); } if (uq('ward') && P.wardT <= 0) { g.strokeStyle = 'rgba(217,243,255,.55)'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(X, Y, 28, 37, 0, 0, TAU); g.stroke(); } }
  if (Input.tAim && Input.tAim.show) { const q = [IX(P.x, P.y), IY(P.x, P.y, 6), IX(P.ax, P.ay), IY(P.ax, P.ay)]; g.setLineDash([9, 7]); line(q, CLASSES[P.cls].col, 3); g.setLineDash([]); g.strokeStyle = CLASSES[P.cls].col; g.lineWidth = 3; g.beginPath(); g.ellipse(q[2], q[3], 26, 13, 0, 0, TAU); g.stroke(); }
  if (!P.dead) kitOver(); poiseOver(); guardOver(); lordOver(); pageOver();
  for (const s of shots) if (inView(s.x, s.y)) drawShot(s);
  for (const b of beams) { const x2 = b.fx ? b.x2 : b.x + Math.cos(b.a) * b.len, y2 = b.fx ? b.y2 : b.y + Math.sin(b.a) * b.len; if (b.x === undefined || isNaN(x2)) continue; const p = [IX(b.x, b.y), IY(b.x, b.y, 22), IX(x2, y2), IY(x2, y2, 22)], w = b.w * 0.8; if (b.fx) { const a = b.t / b.m; line(p, rgba(b.col, a * 0.45), w * 2 * a); line(p, rgba('#ffffff', a), w * 0.6 * a); } else if (b.warm > 0) { g.setLineDash([12, 9]); line(p, '#ff5a4a', 2.5); g.setLineDash([]); } else { line(p, INK, w * 2 + 5); line(p, '#ff2f28', w * 2); line(p, '#ffe9d6', w * 0.8 + Math.sin(gameT * 40) * 2); } }
  g.globalCompositeOperation = 'lighter';
  for (const t of L.torches) if (inView(t.fx, t.fy, 200) && L.seen[Math.floor(t.ly / T) * MW + Math.floor(t.lx / T)]) flame(t.fx, t.fy, t.fh, gameT + t.seed, t.wall ? 1 : 1.3);
  for (const q of zones) if (q.type === 'steam') for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + q.seed + gameT * 0.3, x = q.x + Math.cos(a) * q.r * 0.5, y = q.y + Math.sin(a) * q.r * 0.5; glow(IX(x, y), IY(x, y, 18), q.r * 0.5, '#dcd9d5', 0.26 * Math.min(1, q.t)); } else if (q.type === 'puddle' && q.el === 'fire') for (let i = 0; i < 5; i++) { const a = i * 2.2 + q.seed, x = q.x + Math.cos(a) * q.r * 0.55, y = q.y + Math.sin(a) * q.r * 0.55, k = (gameT * 1.3 + i * 0.23) % 1; glow(IX(x, y), IY(x, y, 4 + k * 26), 13 * (1 - k) + 3, k < 0.4 ? '#ffd67a' : '#ff7a2a', (1 - k) * Math.min(1, q.t)); }
  for (const t of teles) if (t.fall) { const k = clamp(t.t / t.dur, 0, 1), X = IX(t.x, t.y), Y = IY(t.x, t.y, (1 - k) * 560); line([X, Y - 70, X, Y], rgba(L.biome.torch, 0.5), 10); glow(X, Y, 44, L.biome.torch, 1); glow(X, Y, 18, '#ffffff', 1); }
  for (const f of flashes) if (!f.line) { const X = IX(f.x, f.y), Y = IY(f.x, f.y, 18); glow(X, Y, f.r * 0.85, f.col, f.t / f.m * 0.6); }
  for (const p of parts) { const a = p.t / p.m, hh = p.grav > 0 ? 26 * a : 20 + (p.grav < 0 ? (1 - a) * 40 : 0), X = IX(p.x, p.y), Y = IY(p.x, p.y, hh); g.globalAlpha = Math.min(1, a * 1.6); g.fillStyle = p.col; const vx = IX(p.vx, p.vy), vy = IY(p.vx, p.vy), v = hypot(vx, vy); if (v > 60) { g.save(); g.translate(X, Y); g.rotate(Math.atan2(vy, vx)); g.fillRect(-v * 0.024, -p.size * a * 0.45, v * 0.048, p.size * a * 0.9); g.restore(); } else g.fillRect(X - p.size * a / 2, Y - p.size * a / 2, p.size * a, p.size * a); } g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  for (const f of flashes) if (f.line) { const x1 = IX(f.x, f.y), x2 = IX(f.x2, f.y2), sky = f.y2 - f.y > 380 && Math.abs(f.x2 - f.x) < 60, y2 = IY(f.x2, f.y2, sky ? 0 : 24), X1 = sky ? x2 + (f.x - f.x2) : x1, Y1 = sky ? y2 - 440 : IY(f.x, f.y, 24), p = [X1, Y1], n = 7; for (let i = 1; i < n; i++) { const k = i / n; p.push(lerp(X1, x2, k) + (hash2(i, f.seed | 0) - 0.5) * 30, lerp(Y1, y2, k) + (hash2(f.seed | 0, i) - 0.5) * 30); } p.push(x2, y2); line(p, rgba(f.col, 0.5 * f.t / f.m), 9); line(p, '#fff', 2.5 * f.t / f.m); }
  for (const e of foes) if (inView(e.x, e.y)) foeOverlay(e); walkerOver(); waterOver(); faceOver(); storyOver();
  if (!UI.open && !L.duel) lootLabels(F);
  tallyOver();
  for (const n of nums) { const s = n.size * 0.95 * (1 + Math.max(0, n.t - 0.65) * 1.6), rise = (0.8 - n.t) * 62; g.globalAlpha = Math.min(1, n.t * 3); label(n.txt, IX(n.x0 === undefined ? (n.x0 = n.x) : n.x0, n.y0 === undefined ? (n.y0 = n.y) : n.y0) + (n.x - n.x0) * 0.7, IY(n.x0, n.y0, 42) - rise, s, n.col, 'center', SANS, 700); } g.globalAlpha = 1;
  if (F && F.prop && !P.dead && !Input.touch) { const o = F.prop; label(`${Binds.say('KeyF') ? `[${Binds.say('KeyF')}] ` : ''}${o.use}`, IX(o.x, o.y), IY(o.x, o.y) + 26, 14, '#ffe9c0', 'center'); }
  if (P.work) { const w = P.work, X = IX(w.p.x, w.p.y), Y = IY(w.p.x, w.p.y, 44), D = (w.p.node === 'ore' ? ORES : HERBS)[w.p.t]; g.fillStyle = INK; g.fillRect(X - 32, Y - 4, 64, 9); g.fillStyle = D.col; g.fillRect(X - 30, Y - 2, 60 * clamp(w.t / w.m, 0, 1), 5); }
  if (!UI.open) (Input.touch ? hudTouch : hud)(F);
}

/* ---------- Carved HUD ---------- */
const WIN_X = 172, WIN_W = 42, WIN_H = 82, SLOT_S = 42, SLOT_X = i => -115 + i * 46;
/** Things worth a glance only when they change: 0 is hidden, 1 is fully shown. */
const Glance = {};
function glance(k, v, hold = 4) { const q = Glance[k]; if (!q || q.run !== run) { Glance[k] = { v, t: -99, run }; return 0; } if (q.v !== v) { q.v = v; q.t = gameT; } return clamp((hold - gameT + q.t) * 2, 0, 1); }
/** Points waiting to be spent, as one short line, only once the room is quiet. */
const pointsNote = h => { if (run && run.lent) return ''; const s = skillPoints(h), p = pointsLeft(h), n = s + p; return n > 0 && !inFight() ? `${n} ${n > 1 ? 'points' : 'point'} to spend` : ''; };
/** A pointed church window: centre, sill, width and height. */
function lancet(c, x, y, w, h) { const r = w / 2, t = y - h, s = t + w * 0.92; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, s); c.quadraticCurveTo(x - r, t + w * 0.3, x, t); c.quadraticCurveTo(x + r, t + w * 0.3, x + r, s); c.lineTo(x + r, y); c.closePath(); }
/** Draw the bottom panel once per resize: a stone ledge with six niches between two leaded windows. */
let leadCv = null, leadFor = '';
function bakePanel(u) {
  const s = u * DPR * KP, w = 480, h = 130, cx = w / 2, by = h - 14, sheet = () => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); c.s = s; const x = c.getContext('2d'); x.scale(s, s); return [c, x]; };
  let x; [panelCv, x] = sheet(); const stone = x.createPattern(stoneCv, 'repeat'), shade = (y0, y1, a, b) => { const q = x.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, `rgba(0,0,0,${b})`); return q; };
  // the ledge, with a gilded lip and stepped ends
  x.fillStyle = '#080706'; x.fillRect(cx - 150, h - 74, 300, 74); x.fillStyle = stone; x.fillRect(cx - 148, h - 72, 296, 72); x.fillStyle = shade(h - 72, h, 0.35, 0.82); x.fillRect(cx - 148, h - 72, 296, 72); x.fillStyle = '#6d5631'; x.fillRect(cx - 148, h - 72, 296, 1);
  for (let i = 0; i < 6; i++) { const X = cx + SLOT_X(i), r = SLOT_S / 2 + 2, Y = h - 39; x.fillStyle = '#080706'; x.fillRect(X - r, Y - r, r * 2, r * 2); x.fillStyle = '#7a6238'; for (const a of [-1, 1]) for (const b of [-1, 1]) { x.fillRect(X + a * r - (a > 0 ? 7 : 0), Y + b * r - (b > 0 ? 1 : 0), 7, 1); x.fillRect(X + a * r - (a > 0 ? 1 : 0), Y + b * r - (b > 0 ? 7 : 0), 1, 7); } }
  for (const k of [-1, 1]) {
    const X = cx + k * WIN_X; // window frame: dark edge, stone, gilding, a finial and a sill
    lancet(x, X, by + 4, WIN_W + 16, WIN_H + 17); x.fillStyle = '#080706'; x.fill(); lancet(x, X, by + 3, WIN_W + 12, WIN_H + 13); x.fillStyle = stone; x.fill(); x.fillStyle = shade(by - WIN_H, by, 0, 0.55); x.fill(); lancet(x, X, by + 1, WIN_W + 4, WIN_H + 4); x.fillStyle = '#a8864a'; x.fill(); lancet(x, X, by, WIN_W, WIN_H); x.fillStyle = '#0a0807'; x.fill();
    x.fillStyle = '#080706'; x.fillRect(X - 34, by + 2, 68, 14); x.fillStyle = stone; x.fillRect(X - 32, by + 4, 64, 10); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(X - 32, by + 9, 64, 5); x.fillStyle = '#a8864a'; x.fillRect(X - 32, by + 3, 64, 1);
    const t = by - WIN_H - 13; x.fillStyle = '#080706'; x.beginPath(); x.moveTo(X, t - 9); x.lineTo(X + 7, t); x.lineTo(X, t + 9); x.lineTo(X - 7, t); x.fill(); x.fillStyle = '#d8b26a'; x.beginPath(); x.moveTo(X, t - 6); x.lineTo(X + 4, t); x.lineTo(X, t + 6); x.lineTo(X - 4, t); x.fill();
  }
  // lead strips, uneven panes and one emblem in each window: a heart, and the hero's own sign
  [leadCv, x] = sheet(); leadFor = P.cls;
  for (const k of [-1, 1]) {
    const X = cx + k * WIN_X; x.save(); lancet(x, X, by, WIN_W, WIN_H); x.clip();
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const X0 = X + (i - j) * 10.5, Y0 = by - 40 + (i + j) * 10.5, a = hash2(i + 20, j + 40 + k); x.fillStyle = a > 0.5 ? `rgba(255,255,255,${(a - 0.5) * 0.3})` : `rgba(0,0,0,${(0.5 - a) * 0.55})`; x.beginPath(); x.moveTo(X0, Y0 - 10.5); x.lineTo(X0 + 10.5, Y0); x.lineTo(X0, Y0 + 10.5); x.lineTo(X0 - 10.5, Y0); x.fill(); }
    x.strokeStyle = 'rgba(8,6,5,.6)'; x.lineWidth = 1; for (let i = -8; i <= 8; i++) for (const q of [-1, 1]) { x.beginPath(); x.moveTo(X + i * 21 - 70, by - 40 - q * 70 + 10.5); x.lineTo(X + i * 21 + 70, by - 40 + q * 70 + 10.5); x.stroke(); }
    const g0 = x.createLinearGradient(X - 21, 0, X + 21, 0); g0.addColorStop(0, 'rgba(255,255,255,.22)'); g0.addColorStop(0.3, 'rgba(255,255,255,0)'); g0.addColorStop(0.65, 'rgba(0,0,0,0)'); g0.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = g0; x.fillRect(X - 21, by - WIN_H, 42, WIN_H);
    x.translate(X - 14.4, by - 63); x.scale(1.2, 1.2); x.lineCap = x.lineJoin = 'round'; const sign = new Path2D(ICON[k < 0 ? 'vitality' : P.cls]); x.strokeStyle = 'rgba(10,7,6,.85)'; x.lineWidth = 5; x.stroke(sign); x.strokeStyle = 'rgba(255,244,222,.92)'; x.lineWidth = 1.7; x.stroke(sign); x.restore();
  }
}
/** Light behind the glass, as high as f. What was just lost stays pale for a moment. */
const Pane = {};
function windowLight(k, x, y, f, c1, c2, steps) {
  const now = performance.now() / 1000, q = Pane[k] || (Pane[k] = { v: f }); if (q.run !== run || f >= q.v) q.v = f; q.run = run; q.v = Math.max(f, q.v - clamp(now - (q.t || now), 0, 0.1) * 0.45); q.t = now;
  const top = y - f * WIN_H, l = x - WIN_W / 2, wave = f > 0.02 && f < 0.98 ? 1.6 : 0; g.save(); lancet(g, x, y, WIN_W, WIN_H); g.clip(); g.fillStyle = '#120d0b'; g.fillRect(l, y - WIN_H, WIN_W, WIN_H); if (q.v > f) { g.fillStyle = '#e8d6bc'; g.fillRect(l, y - q.v * WIN_H, WIN_W, (q.v - f) * WIN_H + 2); }
  const gr = g.createLinearGradient(0, y - WIN_H, 0, y); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.moveTo(l, y); for (let i = 0; i <= 6; i++) g.lineTo(l + i * WIN_W / 6, top + Math.sin(now * 2.6 + i) * wave); g.lineTo(l + WIN_W, y); g.fill();
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const Y = y - ((now * (7 + i * 3) + i * 29) % WIN_H); if (Y > top + 6) glow(x + Math.sin(now + i * 2) * 11, Y, 13, c1, 0.3); } g.globalCompositeOperation = 'source-over';
  if (steps > 1) { g.fillStyle = '#0a0706'; for (let i = 1; i < steps; i++) g.fillRect(l, Math.round(y - i / steps * WIN_H) - 1, WIN_W, 2); } g.restore();
}
/** Soul Shards in hand, and what is only carried. */
const shardLine = () => Save.d.shards + (carrying() ? `, carrying ${carrying()}` : '');
/** The map laid over the whole view, with the hero in the middle, while the game goes on underneath. spot: where the small one is, for a finger. */
const BigMap = { on: false, spot: null, size: 4.4, mark: 1.7 };
function bigMap(cx, cy) {
  const k = BigMap.mark, ms = BigMap.size / k, x = P.x / T, y = P.y / T; g.save(); g.fillStyle = 'rgba(4,3,8,.38)'; g.fillRect(0, 0, cx * 2, cy * 2); g.translate(cx, cy); g.scale(k, k); drawMap(-(MH + x - y) * R2 * ms, -(x + y) * R2 * ms * 0.5, ms); g.restore();
}
/** Automap, turned to match the view. */
function drawMap(mx, my, ms, see = 0.92) {
  if (hallDark()) return;
  g.save(); g.globalAlpha = see; g.translate(mx + MH * R2 * ms, my); g.transform(R2 * ms, R2 * ms * 0.5, -R2 * ms, R2 * ms * 0.5, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(L.map, 0, 0); g.imageSmoothingEnabled = true; g.restore(); const mp = (x, y) => [mx + (MH + x - y) * R2 * ms, my + (x + y) * R2 * ms * 0.5];
  for (const r of L.rooms) if (L.seen[r.cy * MW + r.cx]) { const [x, y] = mp(r.cx + .5, r.cy + .5), has = k => L.props.some(p => p.room === r && p.kind === k && p.use); if (r.type === 'boss' && r.state !== 'clear') oval(x, y, 5, 5, '#ff3b2e', 1.5); else if (has('chest')) poly([x - 4, y - 3, x + 4, y - 3, x + 4, y + 3, x - 4, y + 3], '#c7b9a3', 1); else if (has('door')) oval(x, y, 4, 4, '#ffd89a', 1); else if (has('rest')) poly([x - 3, y + 5, x - 3, y - 4, x + 3, y - 4, x + 3, y + 5], '#ffd89a', 1); else if (has('epi')) poly([x - 2, y + 3, x - 2, y - 3, x + 2, y - 3, x + 2, y + 3], '#ffffff', 1); else if (has('shrine')) oval(x, y, 3.6, 3.6, '#7dff9a', 1); else if (has('stairs')) poly([x, y + 5, x + 5, y - 3, x - 5, y - 3], '#c7b9a3', 1); else if (r.type === 'elite' && r.state !== 'clear') poly([x, y - 5, x + 4.5, y, x, y + 5, x - 4.5, y], '#d58bff', 1); }
  for (const p of L.props) if (p.node && !p.sealed && L.seen[p.room.cy * MW + p.room.cx]) { const [x, y] = mp(p.x / T, p.y / T); g.fillStyle = (p.node === 'ore' ? ORES : HERBS)[p.t].col; g.fillRect(x - 1.8, y - 1.8, 3.6, 3.6); }
  for (const i of items) if (i.left && lootShown(i)) { const [x, y] = mp(i.x / T, i.y / T); poly([x, y - 5, x + 4, y, x, y + 5, x - 4, y], hue(i.it), 1.5, '#ffffff'); }
  eventMap(mp); { const p = remnantHere(); if (p) { const [x, y] = mp(p.x / T, p.y / T); poly([x, y - 6, x + 4, y, x, y + 6, x - 4, y], '#9fe8ff', 1.5, '#ffffff'); } }
  for (const e of foes) if (!(e.spawn > 0) && !e.calm) { const [x, y] = mp(e.x / T, e.y / T); g.fillStyle = '#ff5a4a'; g.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); } { const [x, y] = mp(P.x / T, P.y / T); line([x - 4, y, x + 4, y], '#ffffff', 2); line([x, y - 4, x, y + 4], '#ffffff', 2); }
}
/** How full the class resource is, 0 to 1. */
const resFrac = () => clamp(P.res / (P.cls === 'warden' ? P.st.maxCharge : P.cls === 'bell' ? 8 : 100), 0, 1);
const ORBCOL = { warden: ['#ffb45a', '#6a2c06'], chrono: ['#cfb58e', '#3e3425'], blight: ['#c4f050', '#2a4a08'], bell: ['#ffe07a', '#5a4208'], lamp: ['#5fe8b0', '#0c4434'], scriv: ['#b18cff', '#2c1a5c'], cutter: ['#ffe4ee', '#8a5a72'] };
function hud(F) {
  const u = PIX() ? 1 : clamp(Math.min(W / 1280, H / 720), 0.62, 1.7), vw = W / u, vh = H / u, C = CLASSES[P.cls];
  g.setTransform(KP, 0, 0, KP, 0, 0);
  const low = P.hp / P.st.maxHp < 0.3 && !P.dead ? 0.24 + Math.sin(gameT * 6) * 0.1 : 0, ra = Math.max(low, redFlash * 0.55);
  const vg = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.42, cv.width / 2, cv.height / 2, cv.width * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, ra > 0 ? `rgba(160,8,30,${ra + 0.2})` : P.over > 0 ? 'rgba(91,78,58,.5)' : 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
  const us = u * DPR * KP; g.setTransform(us, 0, 0, us, 0, 0); g.imageSmoothingEnabled = false; const cx = vw / 2;
  if (BigMap.on) bigMap(cx, vh / 2);
  // a stone ledge between two windows: health on the left, the hero's own resource on the right
  if (!panelCv || leadFor !== P.cls || Math.abs(panelCv.s - us) > 0.001) bakePanel(u); const by = vh - 14, hf = clamp(P.hp / P.st.maxHp, 0, 1), sheet = c => g.drawImage(c, cx - 240, vh - 130, c.width / c.s, c.height / c.s); sheet(panelCv);
  if (hf < 0.3 && !P.dead) glow(cx - WIN_X, by - 40, 66, '#ff3a2a', 0.35 + Math.sin(gameT * 6) * 0.2);
  windowLight('hp', cx - WIN_X, by, hf, P.hitInv > 0.3 ? '#ffb0a0' : '#ff5a40', '#7a0a10', 1); oathHud(cx, vh, by);
  const oc = P.over > 0 ? ['#ffffff', '#b09977'] : ORBCOL[P.cls]; windowLight('res', cx + WIN_X, by, resFrac(), oc[0], oc[1], P.cls === 'warden' ? P.st.maxCharge : P.cls === 'bell' ? 8 : 1); sheet(leadCv);
  label(Math.ceil(P.hp), cx - WIN_X, by - 6, 14, '#fff', 'center', SERIF); label(P.over > 0 ? P.over.toFixed(1) : Math.floor(P.res), cx + WIN_X, by - 6, 14, '#fff', 'center', SERIF);
  const say = P.over > 0 ? Math.min(3, P.overKills) + ' of 3' : P.cls === 'blight' && P.res >= critAt() ? 'Critical Mass' : P.cls === 'scriv' && P.res >= 100 ? 'Signed next' : P.tethers ? P.tethers + (P.tethers > 1 ? ' Threads' : ' Thread') : ''; if (say) label(say, cx + WIN_X, by - WIN_H - 27, 12, oc[0], 'center', SERIF);
  const S = SLOT_S, h2 = S / 2, yy = vh - 39, lp = skillPoints(hero(P.cls)); P.kit.slice(0, 5).forEach((id, i) => {
    const x = cx + SLOT_X(i); if (!id) { if (lp > 0) { g.strokeStyle = rgba('#ffd66b', 0.55 + Math.sin(gameT * 5) * 0.35); g.lineWidth = 2; g.strokeRect(x - h2 + 2, yy - h2 + 2, S - 4, S - 4); label('+', x, yy + 8, 24, '#ffd66b', 'center', SERIF); } label(barKey(i), x, vh - 4, 12, '#8d887f', 'center'); return; }
    const a = ABIL[id], col = CLASSES[a.cls].col, ready = P.cd[i] <= 0 && P.res >= costOf(id), f = clamp(P.cd[i] / P.cdm[i], 0, 1); g.save(); g.beginPath(); g.rect(x - h2, yy - h2, S, S); g.clip(); const bg = g.createRadialGradient(x, yy + 8, 2, x, yy, 30); bg.addColorStop(0, ready ? rgba(col, 0.42) : 'rgba(69,63,55,.45)'); bg.addColorStop(1, 'rgba(16,13,10,1)'); g.fillStyle = bg; g.fillRect(x - h2, yy - h2, S, S);
    g.save(); g.translate(x, yy); g.globalAlpha = ready || i === 0 ? 1 : 0.38; if (!maskIcon(i)) abilityIcon(id, col); g.globalAlpha = 1; g.restore();
    if (f > 0 && i > 0) { g.fillStyle = 'rgba(5,3,3,.74)'; g.beginPath(); g.moveTo(x, yy); g.arc(x, yy, 36, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.fill(); } else if (ready) { g.fillStyle = rgba(col, 0.85); g.fillRect(x - h2, yy + h2 - 2, S, 2); } g.restore(); if (i > 0 && P.cd[i] > 0.9) label(Math.ceil(P.cd[i]), x, yy + 7, 20, '#fff', 'center', SERIF, 700); if (cutOff(i)) cutMark(x, yy, S, i);
    if (id === 'rewind' && P.mark) { g.fillStyle = '#c9c3b9'; g.fillRect(x - h2, yy + h2 - 3, S * P.mark.t / 8, 3); } label(barKey(i), x, vh - 4, 12, '#cdc8c1', 'center'); if (i === 4) dashMarks(x, yy - h2 - 5);
  });
  comboLinks(cx, vh - 64); extraSlots(cx, vh);
  { const x = cx + SLOT_X(5); g.save(); g.translate(x, yy + 1); g.scale(1.15, 1.15); g.globalAlpha = draughts() ? 1 : 0.3; poly([-2.6, -14, 2.6, -14, 2.6, -8, 7.5, 3, 6, 12, -6, 12, -7.5, 3, -2.6, -8], '#c0161c', 1.6, '#ccc6bc'); oval(-2.5, 3, 1.6, 3.6, '#ff9a88', 0); g.restore(); g.globalAlpha = 1; label(draughts(), x + 18, yy + 18, 14, '#fff', 'right', SERIF); label(Binds.say('KeyR', undefined, true) || '-', x, vh - 4, 12, '#cdc8c1', 'center'); }
  // automap, turned to match the view
  const ms = PIX() ? 1.18 : 1.26, mw = (MW + MH) * R2 * ms, mh = mw / 2, mx = vw - mw - 14, my = 12, at = whereAmI(); if (BigMap.on) { label(at[0], vw - 16, 28, 16, '#eae7e3', 'right', SERIF); label(at[1], vw - 16, 46, 13, '#b6aea2', 'right'); } else drawMap(mx, my, ms);
  const bk = Object.keys(run.boons); bk.forEach((k, i) => { label(BOONS[k].ic, 28 + i * 26, 34, 17, '#ff9ab0', 'center', '"Segoe UI Symbol",' + SANS, 400); if (run.boons[k] > 1) label(run.boons[k], 38 + i * 26, 42, 10, '#fff', 'center'); });
  // shards and the slayer task: shown when they change
  let y0 = bk.length ? 68 : 36; const sa = inHub() ? 1 : glance('shards', Save.d.shards + ' ' + carrying()); if (sa > 0) { g.globalAlpha = sa; poly([24, y0 - 15, 30, y0 - 6, 24, y0 + 4, 18, y0 - 6], '#9fe8ff', 1.4, '#fff'); label(shardLine(), 38, y0, 16, '#e6faff'); y0 += 26; } g.globalAlpha = 1; y0 += holdRow(18, y0, 24); y0 += impRow(18, y0, 22);
  if (Save.d.task) { const t = Save.d.task, a = glance('task', t.k + t.n); if (a > 0) { g.globalAlpha = a; label(`${FOES[t.k].n} ${t.n} of ${t.need}`, 18, y0, 13, '#cdc8c1'); } } g.globalAlpha = 1;
  if (bn('frenzy') && P.frenzy) label('Running Tally ' + P.frenzy, cx, vh - 112, 13, '#ff9ab0', 'center'); if (P.cls === 'warden' && P.crowd > 1) label('Surrounded: ' + Math.round(Math.min(0.5, P.crowd * 0.08) * 100) + '% less damage', cx, vh - 98, 13, '#c7b9a3', 'center');
  const he = hero(P.cls), pn = pointsNote(he); g.fillStyle = '#0a0908'; g.fillRect(cx - 141, vh - 78, 282, 5); g.fillStyle = '#a79273'; g.fillRect(cx - 140, vh - 77, 280 * clamp(he.lvl >= CHAR_MAX ? 1 : he.xp / charNeed(he.lvl), 0, 1), 3);
  if (pn) { const k = Input.touch ? '' : Binds.say(skillPoints(he) > 0 ? 'KeyJ' : 'KeyP'); label(k ? `${pn} [${k}]` : pn, cx, vh - 84, 13, '#ffd66b', 'center', SERIF); }
  // the quest being followed, under the map, while nothing is trying to kill you
  if (!inFight()) { const q = followed(); label(q[0], vw - 16, my + mh + 20, 13, '#ffd89a', 'right'); label(q[1], vw - 16, my + mh + 37, 13, '#cdc8c1', 'right'); }
  if (Save.d.opt.xp) run.feed.slice(-4).forEach((f, i) => { g.globalAlpha = Math.min(1, f.t * 1.6); label(`${SKILLS[f.k].n} +${f.v}`, vw - 16, my + mh + 60 + i * 18, 13, SKILLS[f.k].col, 'right'); }); g.globalAlpha = 1;
  // boss bar
  if (run.boss && !run.boss.dead) foes.filter(b => b === run.boss || (b.boss && !b.wait && !b.dead)).forEach((b, i) => { const w = Math.min(420, vw * 0.46), x = cx - w / 2, y = 44 + i * 56; label(b.boss.n, cx, y - 10, 16, '#efece8', 'center', SERIF); g.fillStyle = '#0a0908'; g.fillRect(x - 3, y - 3, w + 6, 17); b.lag = lerp(b.lag === undefined ? 1 : b.lag, b.hp / b.max, 0.06); g.fillStyle = '#d9d1c6'; g.fillRect(x, y, w * clamp(b.lag, 0, 1), 11); g.fillStyle = b.inv > 0 ? '#aaa49a' : '#d42a44'; g.fillRect(x, y, w * clamp(b.hp / b.max, 0, 1), 11); g.fillStyle = '#0a0908'; g.fillRect(x + w * 0.33 - 1, y, 2.5, 11); g.fillRect(x + w * 0.66 - 1, y, 2.5, 11); poiseBar(b, x, y + 17, w); if (b.guard) guardPips(b, x, y, w); });
  eventHud(cx, 40, Math.min(300, vw * 0.4));
  // banners
  toasts.forEach((t, i) => { g.globalAlpha = Math.min(1, t.t * 2.5, (t.m - t.t) * 8); label(t.txt, cx, (run.intro > 0 ? vh * 0.27 + 72 : 118) + i * 28, 20, t.col, 'center', SERIF); }); g.globalAlpha = 1;
  if (run.intro > 0) { g.globalAlpha = clamp(Math.min(run.intro, 3.2 - run.intro) * 2, 0, 1); label(at[0], cx, vh * 0.27, PIX() ? 40 : 56, '#eae7e3', 'center', SERIF, 400); label(at[1], cx, vh * 0.27 + 32, 19, '#b6aea2', 'center', SERIF, 400); g.globalAlpha = 1; }
  if (F && F.item) comparePanel(F.item.it, vw, vh);
  if (!Input.usingPad && run.state === 'play') { const x = Input.mx / u, y = Input.my / u; g.lineWidth = 4; for (const [c, w] of [['#0a0908', 4.5], [C.col, 2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.stroke(); } oval(x, y, 2, 2, '#fff', 0); }
}
