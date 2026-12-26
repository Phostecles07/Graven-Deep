/* =====================================================================
   9m. TITLE: night on the rim of the Deep. A stone king with no face stands in the pit,
   the six wait at their fire, and now and then a name burns out of the wall.
   The view is 600 units tall and as wide as the window. Still layers are painted once.
   ===================================================================== */
const TITLE_NAMES = ['JOAN TARROW', 'CORIN AUNE', 'BESS HOLLOWAY', 'ELLIS MARSH', 'ANSA', 'PETRA VOSS', 'OLD TAM', 'HANNE REED', 'JORY WICK', 'ILSE BARROW', 'THE MILLER', 'EDDA FENN', 'WILL ASHBY', 'NAN', 'AMSEL DORE', 'LITTLE LAMP', 'GARETH POOL', 'OTTILIE', 'HOB', 'SISTER MAUD'];
/** Room round every painted layer, so it can drift without showing its edge. */
const TPAD = 40;
const Title = {
  born: null, key: '', w: 800, cx: 560, S: 1, px: 0, py: 0, layers: {}, lights: [], rigs: null, cast: null, castAt: -1, on: false, bed: 0,

  /* ---------- Painting tools ---------- */
  /** A soft oval of light or shadow. */
  soft(x, X, Y, rx, ry, c, a) { x.save(); x.translate(X, Y); x.scale(1, ry / rx); halo(x, 0, 0, rx, c, a); x.restore(); },
  path(x, pts, c) { x.beginPath(); pts.forEach((p, i) => p.length === 2 ? i ? x.lineTo(...p) : x.moveTo(...p) : x.bezierCurveTo(...p)); if (c) { x.fillStyle = c; x.fill(); } },
  grad(x, a, b, c, d, stops) { const q = x.createLinearGradient(a, b, c, d); stops.forEach(s => q.addColorStop(s[0], s[1])); return q; },
  layer(k, fn, w = this.w + TPAD * 2, h = 600 + TPAD * 2) {
    const S = Math.min(this.S, 2), c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const x = c.getContext('2d'); x.setTransform(S, 0, 0, S, TPAD * S, TPAD * S); fn(x); this.layers[k] = c;
  },
  /** Height on the far wall: it is round, so its ledges climb towards the sides. */
  bend(X, d) { const u = (X - this.cx) / 520; return 430 + d * (1 + 0.42 * u * u); },

  /* ---------- Still layers ---------- */
  paint() {
    this.layers = {}; this.lights = []; const W2 = this.w, cx = this.cx, a0 = -TPAD, a1 = W2 + TPAD;
    this.layer('wall', x => {
      wash(x, -TPAD, 640, [[0, '#46566a'], [0.16, '#55677a'], [0.34, '#2d3843'], [1, '#0b0e13']], a1); x.fillStyle = this.grad(x, 0, -40, 0, 640, [[0, '#46566a'], [0.16, '#55677a'], [1, '#0b0e13']]); x.fillRect(a0, -TPAD, a1 - a0, 680);
      for (let i = 0; i < 60; i++) this.soft(x, a0 + hash2(i, 1) * (a1 - a0), -20 + hash2(i, 2) * 110, 70 + hash2(i, 3) * 120, 12 + hash2(i, 4) * 20, i % 3 ? '#232d39' : '#8ea2b4', i % 3 ? 0.5 : 0.24);
      this.soft(x, cx - 70, 40, 300, 170, '#c4d6e2', 0.62); this.soft(x, cx - 96, 18, 60, 46, '#f2f6f4', 0.75);
      const tops = [-352, -300, -248, -198, -148, -98, -48, 4, 60, 120, 190];
      for (let b = 0; b < tops.length - 1; b++) {
        const d0 = tops[b], d1 = tops[b + 1], fog = b / 10, face = mixc('#66747f', '#161c24', fog), dark = mixc('#2c353f', '#07090d', fog), edge = X => this.bend(X, d0) + (b ? 0 : (hash2(Math.floor(X / 23), 6) - 0.5) * 16);
        x.beginPath(); x.moveTo(a0, edge(a0)); for (let X = a0; X <= a1; X += 6) x.lineTo(X, edge(X)); x.lineTo(a1, 660); x.lineTo(a0, 660); x.closePath(); x.fillStyle = this.grad(x, 0, this.bend(cx, d0), 0, this.bend(cx, d1) + 14, [[0, dark], [0.3, face], [1, dark]]); x.fill();
        // piers between the tablets
        for (let X = cx - Math.ceil((cx - a0) / 118) * 118 + 59; X < a1; X += 118) { const t0 = this.bend(X, d0), t1 = this.bend(X, d1); x.fillStyle = mixc('#7d8a94', '#1a212a', fog); x.fillRect(X - 5, t0, 5, t1 - t0); x.fillStyle = mixc('#1d242c', '#05070a', fog); x.fillRect(X, t0, 6, t1 - t0); }
        // cut names, and the pale scars where they were
        x.textBaseline = 'top'; for (let r = 0; r < 3; r++) { let X = a0 + hash2(b, r) * 40, n = 0; while (X < a1) { const s = TITLE_NAMES[Math.floor(hash2(b * 7 + r, n++) * TITLE_NAMES.length)], u = (X - cx) / 520, k = 1 + 0.42 * u * u, d = lerp(d0, d1, 0.24 + r * 0.24); x.font = `${8 * k}px Tidemark`; const l = x.measureText(s).width; x.save(); x.translate(X, this.bend(X, d)); x.rotate(Math.atan(d * 0.84 * (X + l / 2 - cx) / 270400));
          if (hash2(n * 3 + b, r + 9) > 0.62) for (let i = 0; i < l / 2.2; i++) { x.fillStyle = rgba('#b9c2c4', (0.1 + hash2(i, n) * 0.26) * (1 - fog * 0.8)); x.fillRect(hash2(i, n + 3) * l, -1 + hash2(n, i) * 10 * k, 4 + hash2(i, 8) * 9, 0.8); } else { x.fillStyle = mixc('#93a1ab', '#1c232c', fog); x.fillText(s, 0.8, 0.9); x.fillStyle = mixc('#151b22', '#040609', fog); x.fillText(s, 0, 0); } x.restore(); X += l + 9 + hash2(n, 4) * 12; } }
        // the ledge, and who left a candle on it
        x.lineWidth = 3.5; x.strokeStyle = mixc('#a3b0b9', '#1f2730', fog); x.beginPath(); for (let X = a0; X <= a1; X += 6) x.lineTo(X, edge(X)); x.stroke(); x.lineWidth = 5; x.strokeStyle = 'rgba(4,6,10,.55)'; x.beginPath(); for (let X = a0; X <= a1; X += 6) x.lineTo(X, edge(X) + 5); x.stroke();
        if (b) for (let i = 0; i < W2 / 60; i++) if (hash2(i, b * 3) > 0.34) { const g0 = a0 + hash2(i, b) * (a1 - a0), m = 1 + Math.floor(hash2(b, i) * 4); for (let j = 0; j < m; j++) { const X = g0 + j * (4 + hash2(j, i) * 5); this.lights.push([X, this.bend(X, d0) - 3, hash2(i * 9 + j, b), 1 - fog * 0.45, 0]); } }
        // stairs
        const sx = cx + (b % 2 ? 1 : -1) * (190 + b * 23), dir = b % 2 ? 1 : -1; for (let i = 0; i < 12; i++) { const X = sx + dir * i * 5, Y = this.bend(X, lerp(d0, d1, i / 12)); fillRect(x, mixc('#a9b4bb', '#202832', fog), X, Y, 6, 1.6); fillRect(x, mixc('#12171d', '#040608', fog), X, Y + 1.6, 6, 5); }
      }
      // moonlight on one side, night on the other
      x.globalCompositeOperation = 'multiply'; const q = x.createRadialGradient(cx - 90, 90, 40, cx - 20, 170, Math.max(460, W2 * 0.62)); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#9aa6b4'); q.addColorStop(1, '#262c3a'); x.fillStyle = q; x.fillRect(a0, -TPAD, a1 - a0, 680); x.globalCompositeOperation = 'source-over';
    });
    this.layer('king', x => { x.translate(cx, 0); this.king(x); });
    this.layer('crack', x => {
      x.translate(cx, 0); x.lineJoin = 'round'; const C = [[[-34, 96], [-24, 122], [-31, 146], [-12, 172], [-20, 204], [-6, 232], [-13, 262], [2, 300]], [[-12, 172], [16, 184], [30, 176], [52, 196]], [[-20, 204], [-44, 214], [-56, 236]], [[-31, 146], [-54, 152], [-66, 144]]];
      for (const [w, c] of [[9, 'rgba(255,120,40,.10)'], [5, 'rgba(255,140,50,.22)'], [1.6, '#ffc070']]) { x.lineWidth = w; x.strokeStyle = c; for (const l of C) { x.beginPath(); l.forEach(p => x.lineTo(...p)); x.stroke(); } }
    });
    this.layer('fog', x => { for (let i = 0; i < 150; i++) { const X = hash2(i, 11) * 1200, Y = 60 + hash2(i, 12) * 170, r = 60 + hash2(i, 13) * 130; for (const o of [-1200, 0, 1200]) if (X + o > -r - TPAD && X + o < 1200 + r) this.soft(x, X + o, Y, r, r * (0.18 + hash2(i, 14) * 0.2), i % 4 ? '#7d90a0' : '#aab8c0', 0.16); } }, 1200, 380);
    this.layer('front', x => this.front(x));
    this.layer('shade', x => {
      const wide = W2 > 600; if (wide) { x.fillStyle = this.grad(x, a0, 0, cx - 60, 0, [[0, 'rgba(4,6,10,.86)'], [0.5, 'rgba(4,6,10,.6)'], [1, 'rgba(4,6,10,0)']]); x.fillRect(a0, -TPAD, cx, 680); } else { x.fillStyle = this.grad(x, 0, 250, 0, 480, [[0, 'rgba(4,6,10,0)'], [1, 'rgba(4,6,10,.8)']]); x.fillRect(a0, 250, a1 - a0, 400); }
      x.fillStyle = this.grad(x, 0, 540, 0, 610, [[0, 'rgba(3,4,7,0)'], [1, 'rgba(3,4,7,.85)']]); x.fillRect(a0, 540, a1 - a0, 110); x.fillStyle = this.grad(x, 0, -40, 0, 90, [[0, 'rgba(3,4,7,.75)'], [1, 'rgba(3,4,7,0)']]); x.fillRect(a0, -TPAD, a1 - a0, 130); x.fillStyle = this.grad(x, W2 - 110, 0, W2 + 20, 0, [[0, 'rgba(3,4,7,0)'], [1, 'rgba(3,4,7,.5)']]); x.fillRect(W2 - 110, -TPAD, 160, 680);
    });
  },
  /** King Osmer in stone, crowned, his face plastered smooth. Drawn round x = 0. */
  king(x) {
    const S = '#7f8d98', D = '#1c232b';
    // the broken crown stands behind the hood like a dead sun
    for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.27, l = [46, 74, 58, 92, 30, 112, 86, 40, 82, 62, 40][i], c = Math.cos(a), s = Math.sin(a), px = -s, py = c, r0 = 96, X = r => c * r * 0.98, Y = r => 178 + s * r * 1.12, w = 11; this.path(x, [[X(r0) - px * w, Y(r0) - py * w], [X(r0 + l) - px * (l < 50 ? 8 : 2), Y(r0 + l) - py * 2], [X(r0 + l * 0.94) + px * 4, Y(r0 + l * 0.94) + py * 4], [X(r0) + px * w, Y(r0) + py * w]], this.grad(x, X(r0) - px * w, 0, X(r0) + px * w + 1, 0, i < 6 ? [[0, '#a9b6bf'], [0.4, '#56636f'], [1, D]] : [[0, D], [0.5, '#3f4b56'], [1, '#69767f']])); }
    x.lineWidth = 13; x.strokeStyle = '#2d3740'; x.beginPath(); x.ellipse(0, 178, 104, 119, 0, Math.PI * 1.02, TAU * 0.99); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#91a0aa'; x.beginPath(); x.ellipse(-2, 176, 108, 123, 0, Math.PI * 1.04, Math.PI * 1.62); x.stroke();
    // shoulders and robe
    this.path(x, [[-52, 268], [-92, 312, -190, 318, -232, 372], [-268, 430, -270, 540, -280, 660], [280, 660], [270, 540, 268, 430, 232, 372], [190, 318, 92, 312, 52, 268]], this.grad(x, -250, 260, 200, 520, [[0, '#8a98a3'], [0.35, '#48545f'], [0.7, '#1f272f'], [1, '#0c1015']]));
    x.save(); x.clip(); for (let i = 0; i < 26; i++) { const u = (i - 12.5) / 12.5, X = u * 250, w = 5 + hash2(i, 3) * 8; for (const [o, c] of [[0, 'rgba(8,11,16,.5)'], [-w * 0.8, 'rgba(176,192,203,.2)']]) { x.strokeStyle = c; x.lineWidth = w * (o ? 0.45 : 1); x.beginPath(); x.moveTo(u * 62 + o, 276 + Math.abs(u) * 14); x.bezierCurveTo(X * 0.62 + o, 340, X * 0.95 + o, 420, X * 1.08 + o, 660); x.stroke(); } } x.restore();
    x.fillStyle = this.grad(x, 0, 330, 0, 500, [[0, 'rgba(8,11,16,0)'], [1, 'rgba(8,11,16,.82)']]); x.save(); x.globalCompositeOperation = 'source-atop'; x.fillRect(-330, 330, 660, 340); x.restore();
    // collar of tablets
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, X = u * 132, Y = 336 - u * u * 26; x.save(); x.translate(X, Y); x.rotate(-u * 0.42); x.fillStyle = this.grad(x, -14, 0, 15, 0, [[0, i < 5 ? '#93a1ab' : '#4d5963'], [1, '#1f272f']]); x.fillRect(-14, -21, 28, 42); x.fillStyle = 'rgba(10,13,18,.65)'; for (let r = 0; r < 5; r++) x.fillRect(-9, -14 + r * 7, 9 + hash2(i, r) * 9, 1.8); x.restore(); }
    // hood
    this.path(x, [[0, 58], [-66, 56, -104, 116, -98, 190], [-94, 244, -92, 296, -76, 322], [-40, 344, 40, 344, 76, 322], [92, 296, 94, 244, 98, 190], [104, 116, 66, 56, 0, 58]], this.grad(x, -100, 60, 100, 290, [[0, '#a2b0b9'], [0.3, '#5b6873'], [0.65, '#252d36'], [1, '#12171d']])); for (let i = 0; i < 7; i++) { x.strokeStyle = i % 2 ? 'rgba(200,214,222,.2)' : 'rgba(6,9,13,.4)'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 192, 95 - i * 3, 130 - i * 4, 0, Math.PI * 0.8, TAU * 1.1); x.stroke(); }
    this.path(x, [[0, 78], [-48, 78, -78, 114, -79, 160], [-79, 220, -52, 300, 0, 322], [52, 300, 79, 220, 79, 160], [78, 114, 48, 78, 0, 78]], '#07090d');
    // the plaster: every feature is there, but only as a swelling under it
    this.path(x, [[0, 86], [-40, 86, -68, 116, -70, 158], [-71, 184, -66, 206, -61, 226], [-55, 256, -30, 300, 0, 305], [30, 300, 55, 256, 61, 226], [66, 206, 71, 184, 70, 158], [68, 116, 40, 86, 0, 86]], this.grad(x, -66, 110, 66, 230, [[0, '#cdd0c8'], [0.34, '#a3a9a6'], [0.6, '#68727a'], [1, '#20272f']]));
    x.save(); x.clip(); const so = (...q) => this.soft(x, ...q);
    so(66, 230, 52, 130, '#0b1016', 0.9); so(0, 96, 80, 26, '#1a222a', 0.5); so(-32, 128, 34, 22, '#ffffff', 0.4);
    // brow, sockets, lids
    so(-31, 176, 29, 19, '#10161d', 0.95); so(-29, 172, 22, 11, '#0c1117', 0.75); so(31, 176, 28, 19, '#05080c', 0.95); so(30, 172, 22, 11, '#05080c', 0.8); so(-33, 154, 29, 8, '#f6f6ee', 0.75); so(27, 154, 24, 7, '#b9c0c1', 0.5); so(-31, 184, 15, 7, '#aab2b2', 0.55); so(31, 184, 13, 6, '#59646d', 0.55);
    // cheekbones, hollow cheeks
    so(-41, 208, 21, 13, '#f8f8f0', 0.6); so(38, 208, 15, 10, '#8d989e', 0.4); so(-38, 244, 17, 26, '#1f2830', 0.7); so(36, 246, 18, 28, '#070a0e', 0.8);
    // nose: a lit ridge, a dark side, the shadow it throws
    this.path(x, [[1, 158], [5, 190, 13, 210, 15, 224], [13, 232, 5, 235, 0, 236], [2, 214, 0, 186, 1, 158]], this.grad(x, 0, 0, 17, 0, [[0, 'rgba(24,31,39,.75)'], [1, 'rgba(24,31,39,.25)']])); so(16, 214, 14, 30, '#0c1218', 0.65); so(-4, 194, 6, 42, '#ffffff', 0.85); so(-3, 224, 9, 9, '#ffffff', 0.7); so(1, 241, 19, 7, '#0a0e13', 0.9);
    // a mouth sealed over
    so(-1, 257, 22, 5, '#0c1117', 0.8); so(-6, 250, 15, 5, '#e6e8e2', 0.4); so(-5, 266, 15, 6, '#e6e8e2', 0.5); so(0, 275, 17, 5, '#10161c', 0.7); so(-7, 287, 15, 9, '#eceee8', 0.5); so(0, 308, 40, 14, '#080b0f', 0.9);
    // rain has run down from where the eyes were
    for (let i = 0; i < 20; i++) { const e = i % 2 ? 31 : -30, X = e + (hash2(i, 21) - 0.5) * 24, l = 40 + hash2(i, 22) * 90, w = 0.7 + hash2(i, 23) * 1.3; x.fillStyle = this.grad(x, 0, 184, 0, 184 + l, [[0, 'rgba(14,18,24,.0)'], [0.15, 'rgba(14,18,24,.42)'], [1, 'rgba(14,18,24,0)']]); x.fillRect(X, 184, w, l); }
    for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,250,.10)' : 'rgba(20,26,32,.13)'; x.fillRect(-70 + hash2(i, 31) * 140, 88 + hash2(i, 32) * 216, 2 + hash2(i, 33) * 9, 1); }
    // a corner fallen away
    this.path(x, [[74, 104], [38, 92], [43, 108], [34, 120], [52, 134], [50, 150], [80, 158]], '#0a0d12'); this.path(x, [[38, 92], [43, 108], [34, 120], [38, 120], [47, 108], [43, 93]], '#8d989f'); x.lineJoin = 'round'; x.strokeStyle = 'rgba(18,22,28,.8)'; x.lineWidth = 2.6; for (const l of [[[-34, 96], [-24, 122], [-31, 146], [-12, 172], [-20, 204], [-6, 232], [-13, 262], [2, 300]], [[-12, 172], [16, 184], [30, 176], [52, 196]], [[-20, 204], [-44, 214], [-56, 236]], [[-31, 146], [-54, 152], [-66, 144]]]) { x.beginPath(); l.forEach(p => x.lineTo(...p)); x.stroke(); } x.restore();
    // candles left on his shoulders
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, u = hash2(i, 51), X = s * (104 + u * 122), Y = 316 + Math.pow(u, 2.2) * 48; fillRect(x, '#cfc6b2', X - 1, Y - 5 - hash2(i, 52) * 4, 2.4, 9); this.lights.push([this.cx + X, Y - 8, hash2(i, 53), 1.15, 1]); }
  },
  /** The ledge the heroes stand on, black against the pit. */
  front(x) {
    const W2 = this.w, cx = this.cx, a0 = -TPAD, a1 = W2 + TPAD, lip = X => 497 + Math.sin(X * 0.021) * 4 + (hash2(Math.floor(X / 19), 3) - 0.5) * 9;
    x.beginPath(); x.moveTo(a0, 660); for (let X = a0; X <= a1; X += 19) { x.lineTo(X, lip(X)); x.lineTo(X + 18, lip(X)); } x.lineTo(a1, 660); x.closePath(); x.fillStyle = this.grad(x, 0, 490, 0, 620, [[0, '#39424b'], [0.2, '#22282f'], [1, '#090b0e']]); x.fill(); x.save(); x.clip();
    // flagstones, in rows that widen towards the eye
    let y0 = 490; for (let r = 0; r < 7; r++) { const h = 9 + r * 7, y1 = y0 + h; x.fillStyle = 'rgba(3,4,7,.85)'; x.fillRect(a0, y1 - 1.5, a1 - a0, 2 + r * 0.4); for (let i = -14; i < 15; i++) { const w = 46 + r * 15, X = cx + (i + (r % 2) * 0.5 + (hash2(i, r) - 0.5) * 0.3) * w, sl = (X - cx) * 0.03 * r; x.strokeStyle = 'rgba(3,4,7,.85)'; x.lineWidth = 1.6 + r * 0.3; x.beginPath(); x.moveTo(X, y0); x.lineTo(X + sl, y1); x.stroke(); x.fillStyle = hash2(i + 9, r) > 0.5 ? 'rgba(140,156,168,.09)' : 'rgba(0,0,0,.2)'; x.fillRect(X, y0, w, h); this.soft(x, X + w * 0.5, y0 + 3, w * 0.4, 3, '#93a5b2', 0.2 * hash2(i, r + 20)); } y0 = y1; }
    x.restore(); x.strokeStyle = 'rgba(160,178,190,.55)'; x.lineWidth = 1.4; for (let X = a0; X <= a1; X += 19) { x.beginPath(); x.moveTo(X, lip(X)); x.lineTo(X + 18, lip(X)); x.stroke(); }
    // stones set for the ones who fell, and dead grass
    const dark = '#0c0f13'; for (let i = 0; i < 12; i++) { const X = cx + (i % 2 ? 1 : -1) * (228 + (i >> 1) * 48 + hash2(i, 61) * 22), h = 26 + hash2(i, 62) * 34, w = 15 + hash2(i, 63) * 9; x.save(); x.translate(X, 512 + hash2(i, 65) * 14); x.rotate((hash2(i, 64) - 0.5) * 0.36); x.beginPath(); x.moveTo(-w / 2, 4); x.lineTo(-w / 2, -h); x.arc(0, -h, w / 2, Math.PI, 0); x.lineTo(w / 2, 4); x.closePath(); x.fillStyle = this.grad(x, -w / 2, 0, w / 2, 0, i % 2 ? [[0, '#3a3a38'], [0.35, dark], [1, dark]] : [[0, '#2a333b'], [0.3, dark], [1, '#2f2a24']]); x.fill(); x.restore(); }
    x.lineWidth = 1.2; for (let i = 0; i < W2 / 5; i++) { const X = a0 + hash2(i, 71) * (a1 - a0); if (Math.abs(X - cx) < 60) continue; const Y = lip(X) + 2 + hash2(i, 72) * 20, h = 6 + hash2(i, 73) * 14; x.strokeStyle = i % 3 ? '#0b0e11' : '#3b4146'; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X, Y - h * 0.6, X + (hash2(i, 74) - 0.3) * 9, Y - h); x.stroke(); }
  },

  /* ---------- The seven, seen from the ground ---------- */
  company(t, wide) {
    if (!this.rigs) {
      const s = new THREE.Scene(), key = new THREE.DirectionalLight('#ff9a48', 5.2), sky = new THREE.HemisphereLight('#6f8cb0', '#1a1410', 0.62), back = new THREE.DirectionalLight('#9cc0e0', 1.5); back.position.set(-90, 60, -30); s.add(key, key.target, sky, back, back.target); this.rigs = { s, key, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000), fire: new Rig('brazier') }; for (const k of Object.keys(CLASSES)) this.rigs[k] = new Rig(k); for (const k of ['fire', ...Object.keys(CLASSES)]) { this.rigs[k].material(Mat.std); s.add(this.rigs[k].root); }
    }
    for (const k of Object.keys(CLASSES)) if (this.rigs[k].type !== lookOf(k)) { this.rigs.s.remove(this.rigs[k].root); this.rigs[k] = new Rig(lookOf(k)); this.rigs[k].material(Mat.std); this.rigs.s.add(this.rigs[k].root); }
    const R = this.rigs, me = Save.d.cls, rest = ['bell', 'chrono', 'warden', 'cutter', 'scriv', 'blight', 'lamp'].filter(k => k !== me), spots = [[-212, 14], [-158, -14], [-108, -26], [66, -22], [128, 2], [196, 16]], put = (k, sx, d, a) => { R[k].root.position.set((sx + d) * R2, 0, (d - sx) * R2); R[k].root.rotation.y = -a; R[k].root.visible = true; }, U3 = 1.5; // one model unit is U3 units of the picture
    put('fire', 0, 6, 0); put(me, -56 / U3, 14, 0.42); rest.forEach((k, i) => { put(k, spots[i][0] / U3, spots[i][1], 0.785 - Math.sign(spots[i][0]) * (0.3 + Math.abs(spots[i][0]) * 0.0021)); R[k].root.visible = wide; });
    for (const k of [me, ...rest]) { const n = k.charCodeAt(0); R[k].pose({ walk: 0, move: 0, wind: 0, strike: 0, t: t * 0.8 + n, cast: k === 'blight' ? 0.3 : 0, hold: 0.42 }); if (R[k].j.head) { R[k].j.head.rotation.y += Math.sin(t * 0.31 + n) * 0.22; R[k].j.head.rotation.z -= 0.06 + Math.sin(t * 0.23 + n * 2) * 0.05; } }
    const f = 1 + Math.sin(t * 11) * 0.07 + Math.sin(t * 27) * 0.05 + Math.sin(t * 5.3) * 0.05; R.key.intensity = 5.2 * f;
    // 540 by 180 units of the picture, with the ground line 150 down
    const S = Math.min(this.S, 2, LW / 540), w = Math.floor(540 * S), h = Math.floor(180 * S), c = R.cam; c.left = -270 / U3; c.right = 270 / U3; c.top = 150 / U3; c.bottom = -30 / U3; c.position.set(600, 190, 600); c.lookAt(0, 0, 0); c.updateProjectionMatrix();
    U.lmOn.value = 0; U.pix.value = PIX() ? 1 : 0; U.time.value = t; gl.setRenderTarget(null); gl.setViewport(0, 0, w, h); gl.setClearColor('#000000', 0); gl.clear();
    // the bundled 3D library has no point lights, so each figure is drawn alone with the light aimed from the fire
    const all = ['fire', me, ...(wide ? rest : [])]; for (const k of all) R[k].root.visible = false;
    for (const k of all) { const o = R[k].root, p = o.position; o.visible = true; R.key.target.position.set(p.x, 30, p.z); R.key.position.set(16, 46, 16); if (k === 'fire') R.key.position.set(30, 60, 30); gl.render(R.s, c); o.visible = false; } U.lmOn.value = 1;
    const q = this.cast || (this.cast = document.createElement('canvas')); if (q.width !== w || q.height !== h) { q.width = w; q.height = h; } const x = q.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(glCv, 0, glCv.height - h, w, h, 0, 0, w, h);
  },

  /* ---------- One frame ---------- */
  /** How bright the sky is: a strike, a second one just behind it, then the glow dying away. */
  flash(t) { const n = Math.floor(t / 21), a = t - n * 21 - 8 - hash2(n, 77) * 8; if (a < 0 || a > 1.6) return 0; return Math.min(1, a / 0.05) * Math.exp(-a * 5) * 0.7 + (a > 0.24 ? Math.min(1, (a - 0.24) / 0.06) * Math.exp(-(a - 0.24) * 3.2) : 0); },
  draw(t) {
    const px = PIX(), cw = px ? LW : cv.width, ch = px ? LH : cv.height, still = this.still = this.still || matchMedia('(prefers-reduced-motion:reduce)'), ready = document.fonts.check('16px Tidemark'), key = cw + 'x' + ch + ready; if (this.born === null) this.born = t; const T0 = t - this.born;
    if (key !== this.key) { this.key = key; this.S = ch / 600; this.w = cw / this.S; this.cx = this.w > 600 ? Math.max(this.w - 252, this.w * 0.68) : this.w / 2; this.castAt = -1; this.paint(); const r = document.documentElement.style; r.setProperty('--tw', W * Frame.s + 'px'); r.setProperty('--th', H * Frame.s + 'px'); }
    const S = this.S, cx = this.cx, wide = this.w > 600, beat = px ? 12 : 30, f = 1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 27) * 0.04 + Math.sin(t * 3.1) * 0.05, fl = this.flash(t) * (still.matches ? 0.35 : 1);
    if (Math.floor(t * beat) !== this.castAt) { this.castAt = Math.floor(t * beat); this.company(t, wide); }
    if (px && (ptCv.width !== cw || ptCv.height !== ch)) { ptCv.width = cw; ptCv.height = ch; ptTex.dispose(); }
    // the eye leans a little towards the pointer
    const mx = Input.touch || still.matches ? 0 : clamp(Input.mx / W * 2 - 1, -1, 1), my = Input.touch || still.matches ? 0 : clamp(Input.my / H * 2 - 1, -1, 1); this.px += ((mx || 0) - this.px) * 0.04; this.py += ((my || 0) - this.py) * 0.04; const ox = this.px + Math.sin(t * 0.11) * 0.5, oy = this.py * 0.5 + Math.sin(t * 0.17) * 0.3, rise = Math.pow(1 - clamp(T0 / 5, 0, 1), 3) * (still.matches ? 0 : 1);
    const x = g = px ? ptG : mainG, snap = v => px ? Math.round(v * S) / S : v, at = d => { x.setTransform(S, 0, 0, S, 0, 0); x.translate(snap(-ox * d), snap(-oy * d + rise * d * 1.4)); }, lay = k => x.drawImage(this.layers[k], -TPAD, -TPAD, this.w + TPAD * 2, 600 + TPAD * 2), glowAt = (X, Y, r, c, a) => { if (a <= 0) return; x.globalAlpha = Math.min(1, a); x.drawImage(glowOf(c), X - r, Y - r, r * 2, r * 2); };
    const fog = (y, h, v, a) => { const o = snap((t * v) % 1200), F = this.layers.fog; x.globalAlpha = a; for (let i = -1; i < 2; i++) x.drawImage(F, o + i * 1200 - TPAD, y, 1200, h); x.globalAlpha = 1; };
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = !px;
    at(5); lay('wall'); if (fl > 0.01) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, fl); lay('wall'); x.globalAlpha = 1; } const candle = who => { x.globalCompositeOperation = 'lighter'; for (const [X, Y, s, b, w] of this.lights) if (w === who) { const k = b * (0.72 + Math.sin(t * (6 + s * 5) + s * 90) * 0.14 + Math.sin(t * 0.4 + s * 50) * 0.2); glowAt(X, Y, 13 * b, '#ff9a48', k * 0.62); x.globalAlpha = Math.min(1, k + 0.15); x.fillStyle = '#ffe6b0'; x.fillRect(snap(X - 0.7), snap(Y - 1.2), 1.5, 2.6); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
    candle(0); this.burn(t, x, glowAt); at(8); fog(330, 330, 5, 0.75);
    at(9); x.globalCompositeOperation = 'source-over'; lay('king'); if (fl > 0.01) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, fl * 0.42); lay('king'); } x.globalCompositeOperation = 'lighter'; x.globalAlpha = clamp(0.42 + Math.sin(t * 0.7) * 0.3 + Math.sin(t * 7) * 0.03, 0, 1) * smooth(span(T0, 2, 6)); lay('crack'); x.globalAlpha = 1; candle(1);
    // moonlight falling through the rain
    x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { x.save(); x.translate(cx - 60 + i * 44, 170); x.rotate(-0.34 - i * 0.05); x.scale(0.11 + i * 0.03, 1); glowAt(0, 0, 330, '#b0cee4', 0.11 + 0.06 * Math.sin(t * 0.23 + i * 2.1)); x.restore(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    fog(300, 340, -9, 0.9); this.rain(t, x, 0, 70, 0.26); fog(380, 260, 17, 1);
    // the warm air round the fire, then the ledge and the people on it
    const fy = 466; x.globalCompositeOperation = 'lighter'; glowAt(cx, fy, 210 * f, '#ff8a3c', 0.34); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    at(16); lay('front'); x.globalCompositeOperation = 'lighter'; x.save(); x.beginPath(); x.rect(-TPAD, 497, this.w + 80, 143); x.clip(); x.translate(cx, 524); x.scale(1, 0.24); glowAt(0, 0, 330 * f, '#ff9440', 0.62); glowAt(0, 0, 130 * f, '#ffd8a0', 0.55); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; this.drops(t, x);
    if (this.cast) { const c = this.cast; x.save(); x.translate(cx, 519); x.scale(1, -0.55); x.globalAlpha = 0.2; x.drawImage(c, -270, -150, 540, 180); x.restore(); for (const [X, k] of [[-196, wide], [-126, wide], [-56, 1], [66, wide], [128, wide], [196, wide]]) if (k) this.shadow(x, cx + X); x.drawImage(c, cx - 270, 519 - 150, 540, 180); }
    this.fire(t, x, cx, fy, f, glowAt); this.lamp(t, x, glowAt);
    at(24); fog(486, 190, 30, 0.5); this.rain(t, x, 1, 60, 0.34); this.rain(t, x, 2, 22, 0.3);
    x.setTransform(S, 0, 0, S, 0, 0); lay('shade'); const dark = 1 - smooth(clamp(T0 / 2.6, 0, 1)); if (dark > 0) { x.globalAlpha = dark; x.fillStyle = '#030406'; x.fillRect(0, 0, this.w, 600); } x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0);
    this.show(px);
  },
  /** Send the finished picture through the pixel pass, without drawing the empty dungeon behind it. */
  show(px) {
    if (!px) return; mainG.setTransform(1, 0, 0, 1, 0, 0); mainG.clearRect(0, 0, cv.width, cv.height); const u = postMat.uniforms; ptTex.needsUpdate = true; u.ptOn.value = 1; u.dim.value = 1; u.fxOn.value = 0; u.rip.value.set(0, 0, 0); u.gr.value.set(1.12, 1.08, 1.05); u.gw.value.set(0.03, 0.04, 0.15);
    gl.setClearColor('#000000', 1); gl.setRenderTarget(outRT); gl.render(postScene, postCam); gl.setRenderTarget(null); gl.setViewport(0, 0, glCv.width, glCv.height); gl.clear(); gl.render(outScene, postCam); u.fxOn.value = 1; u.ptOn.value = 0;
  },
  shadow(x, X) { x.globalAlpha = 1; this.soft(x, X, 520, 26, 5, '#000000', 0.6); },
  rain(t, x, d, n, a) { const v = [0.9, 1.6, 2.6][d], l = [13, 24, 46][d]; x.strokeStyle = `rgba(178,198,214,${a})`; x.lineWidth = [0.8, 1.1, 1.8][d]; x.beginPath(); for (let i = 0; i < n * this.w / 800; i++) { const s = hash2(i, d + 3), q = (t * v * (0.75 + s * 0.4) + hash2(i, 9 + d)) % 1, X = hash2(i, 5 + d) * (this.w + 160) - q * 74, Y = q * 720 - 60; x.moveTo(X, Y); x.lineTo(X - l * 0.11, Y + l); } x.stroke(); },
  /** Rings where drops land on the ledge. */
  drops(t, x) { x.lineWidth = 0.9; for (let i = 0; i < 34; i++) { const u = t * 1.5 + hash2(i, 81), n = Math.floor(u), k = u - n, X = hash2(i, n + 5) * this.w, Y = 506 + hash2(n, i) * 84, r = k * (5 + (Y - 500) * 0.12), warm = Math.abs(X - this.cx) < 150; if (k > 0.8) continue; x.strokeStyle = `rgba(${warm ? '255,196,130' : '160,182,198'},${(0.8 - k) * 0.6})`; x.beginPath(); x.ellipse(X, Y, r, r * 0.3, 0, 0, TAU); x.stroke(); } },
  fire(t, x, X, Y, f, glowAt) {
    x.globalCompositeOperation = 'lighter'; glowAt(X, Y, 74 * f, '#ff9440', 0.6); glowAt(X, Y, 30 * f, '#ffe0a8', 0.75); x.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const o = (i - 4) * 3.1, h = (22 - Math.abs(i - 4) * 3) * (0.8 + 0.35 * Math.sin(t * (7 + i) + i * 2)), sw = Math.sin(t * 5 + i) * 3; for (const [w, k, c] of [[4.6, 1, 'rgba(255,112,34,.5)'], [2.6, 0.66, 'rgba(255,206,120,.7)']]) { x.fillStyle = c; x.beginPath(); x.moveTo(X + o - w, Y + 7); x.quadraticCurveTo(X + o - w, Y - h * k * 0.3, X + o + sw * k, Y - h * k); x.quadraticCurveTo(X + o + w, Y - h * k * 0.3, X + o + w, Y + 7); x.fill(); } }
    // sparks climb past the stone face
    for (let i = 0; i < 46; i++) { const s = hash2(i, 91), k = (t * (0.09 + s * 0.12) + hash2(i, 92)) % 1, r = k * (200 + s * 210), a = (1 - k) * (0.6 + 0.4 * Math.sin(t * 13 + i)), q = 1.1 + s * 1.3; x.globalAlpha = Math.max(0, a); x.fillStyle = k < 0.3 ? '#ffe2a4' : '#ff8c3a'; x.fillRect(X + (hash2(i, 93) - 0.5) * 24 + Math.sin(t * 0.9 + i * 1.7) * (6 + k * 46) + k * 34, Y - r, q, q); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  },
  /** A lamp on a long chain at the edge of the picture, swinging. */
  lamp(t, x, glowAt) {
    if (this.w < 600) return; const a = Math.sin(t * 0.8) * 0.045 + Math.sin(t * 0.53) * 0.025, L0 = 236, X = this.w - 34, tip = [X + Math.sin(a) * L0, -30 + Math.cos(a) * L0]; x.save(); x.translate(X, -30); x.rotate(-a); for (let i = 0; i < L0 / 7; i++) { x.strokeStyle = i % 2 ? '#1a1f25' : '#4a535b'; x.lineWidth = 1.6; x.strokeRect(-(i % 2 ? 1.8 : 0.6), i * 7, i % 2 ? 3.6 : 1.2, 7.5); }
    x.translate(0, L0); this.path(x, [[-11, 8], [0, -4], [11, 8]], '#15191e'); x.fillStyle = '#ffc67c'; x.fillRect(-7, 8, 14, 19); x.fillStyle = '#fff0cc'; x.fillRect(-2.5, 14, 5, 9); x.fillStyle = '#15191e'; for (const q of [-9, -1, 7]) x.fillRect(q, 8, 2, 19); x.fillRect(-11, 26, 22, 5); x.restore(); x.globalCompositeOperation = 'lighter'; glowAt(tip[0], tip[1] + 18, 84, '#ff9a48', 0.5 + Math.sin(t * 9) * 0.03); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  },
  /** Every few seconds one name on the wall burns gold, then comes away as dust. */
  burn(t, x, glowAt) {
    const n = Math.floor(t / 6.5), k = t - n * 6.5, s = TITLE_NAMES[Math.floor(hash2(n, 101) * TITLE_NAMES.length)], left = hash2(n, 102) > 0.6; x.font = '16px Tidemark'; x.textBaseline = 'top'; const l = x.measureText(s).width, lo = left ? 30 : this.cx + 140, hi = left ? this.cx - 130 - l : this.w - 60 - l, X = Math.round(lerp(Math.min(lo, hi), hi, hash2(n, 103))), Y = Math.round(left ? 40 + hash2(n, 104) * 60 : 140 + hash2(n, 104) * 120); if (this.w < 600) return;
    const up = smooth(span(k, 0.3, 1.8)), gone = span(k, 2.6, 5); x.globalCompositeOperation = 'lighter'; glowAt(X + l / 2, Y + 8, l * 0.75, '#ff9a48', up * (1 - gone) * 0.5); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    if (up > 0 && gone < 1) { x.save(); x.beginPath(); x.rect(X + l * gone, Y - 4, l + 4, 28); x.clip(); x.globalAlpha = up; x.fillStyle = '#ffc878'; x.fillText(s, X, Y); x.restore(); }
    for (let i = 0; i < 70; i++) { const b = hash2(i, 105), a = k - lerp(2.6, 5, b); if (a < 0 || a > 1.5) continue; x.globalAlpha = 1 - a / 1.5; x.fillStyle = a < 0.4 ? '#ffd89a' : '#b9b4a6'; x.fillRect(X + b * l + a * (10 + hash2(i, 106) * 20), Y + hash2(i, 107) * 14 + a * a * 34, 1.6, 1.6); } x.globalAlpha = 1;
  },

  /* ---------- What it sounds like ---------- */
  /** Rain and wind for as long as the title is up, with a far bell and the girl's tune when there is no recorded music. */
  sound(t, on) {
    if (!on) { if (this.on) { this.on = false; if (this.heard) Score.close(); this.heard = false; this.layers = {}; this.key = ''; this.born = null; } return; }
    this.on = true; if (!Snd.ac || Snd.ac.state !== 'running') return; if (!this.heard) { this.heard = true; this.bed = 0; this.rang = Math.floor(t / 13); this.struck = Math.floor(t / 21); Score.open(); }
    if (t > this.bed) { this.bed = t + 22; Score.rain(24, 0.035); Score.wind(24, 190, 0.1, 'bandpass', 1.1, 420); if (!Music.live('title')) { chords(0, 5.6, [DM, GM, BB, AM], 0.022).forEach(([s, fn]) => this.later(s, fn)); tuneAt(3, 1.5, n => Score.bell(n - 12, 0.03, 4)).forEach(([s, fn]) => this.later(s, fn)); } }
    const b = Math.floor(t / 13); if (b !== this.rang) { this.rang = b; if (b % 2) { if (!Music.live('title')) Score.toll(0.3); } else Score.chisel(0.16); }
    const n = Math.floor(t / 21); if (n !== this.struck && t > n * 21 + 9.1 + hash2(n, 77) * 8) { this.struck = n; Score.thunder(0.55); }
  },
  later(s, fn) { const bus = Score.bus; setTimeout(() => { if (Score.bus === bus && this.on) fn(); }, s * 1000); }
};
/** The first press anywhere on the title lets the storm be heard. Browsers allow no sound before one. */
uiEl.addEventListener('pointerdown', () => { if (UI.open === 'title') Snd.init(); });
SCREENS.title = () => {
  const wait = Cloud.state === 'wait', since = Title.born === null ? 0 : performance.now() / 1000 - Title.born; // redrawing the menu must not replay its entrance
  return `<div class="titlebox" style="--since:${-since.toFixed(2)}s"><h1><span>Graven</span><span>Deep</span></h1><i class="cut"></i><p>Every name in Varrow was cut into the Deep. Then someone began to scrape them out.</p><nav><button class="go" data-act="hub" data-main ${wait ? 'disabled' : ''}>${wait ? 'Loading progress…' : beginText()}</button>${!wait && Save.any() ? '<button class="quiet" data-act="files">Save files</button>' : ''}${Updates.link()}${window.isDesktop ? '<button class="quiet" data-act="quit">Quit</button>' : ''}</nav><claude-share></claude-share></div>`;
};
