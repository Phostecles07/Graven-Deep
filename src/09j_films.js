/* =====================================================================
   9j. FILMS: the prologue and one opening for each chapter.
   Shot fields: d seconds, stage or paint, cam(t, k) -> [x, y, zoom], act(t, k, S),
   say [from, to, words, colour], ev [time, sound], amb the darkness of the place,
   cut how it takes over (see CUTS), from and to [x, y, zoom, seconds] a detail to pull out of or push into, look the painting's grade.
   ===================================================================== */
const KING_COL = '#ffb45a';
/** Nearly even, so the camera is still moving when a shot ends. */
const glide = k => 0.85 * k + 0.15 * smooth(k);
const pan = (a, b, e = glide) => (t, k) => a.map((v, i) => lerp(v, b[i], e(k)));
const FN = -Math.PI / 2, FW = Math.PI, FC = Math.PI / 4;   // facing the north wall, the west wall, the camera
/** Steps heard while someone walks. */
const steps = (a, b, gap = 0.36, v = 0.5) => every(a, b, gap, () => Score.step(v));

/** Where to look so that the face of the king's stone fills the picture. */
const STONE = [168, 18];

const FILMS = {
  intro: () => { const hero = Save.d.cls; return {
    title: 'Graven Deep',
    score: [...chords(0, 6.1, [DM, BB, GM, AM, DM, BB, GM, AM, DM]), ...tuneAt(7.2, 1.25, n => Score.bell(n, 0.07, 3.4)), ...tuneAt(26, 1.25, n => Score.bow(n - 12, 1.7, 0.03)), [47.1, () => Score.toll(0.7)], ...tuneAt(56.5, 0.95, n => Score.bell(n, 0.06, 3)), [0, () => Score.rain(22, 0.05)], [0, () => Score.wind(8, 160, 0.09)], [32, () => Score.rain(43, 0.06)]],
    shots: [
      { d: 7.5, inn: 2, to: [165, 160, 3], look: 'deep', paint: (t, k) => PAINT.deep(t, lerp(0, 1.5, k * k * (2 - k))), say: [[1.8, 6.8, 'In Varrow, dying was only half of it.']] },
      // the mason at work, and then what the work was for: one unbroken move
      { d: 15, stage: 'wall', cut: 'match', from: [440, 40, 3.4], amb: t => t < 8.4 ? '#2c313d' : '#282f3d', cam: (t, k) => { const e = glide(span(t, 0, 8.4)), f = smooth(span(t, 7.6, 11)); return [lerp(lerp(560, 520, e), 606, f), lerp(lerp(150, 92, e), 112, f), lerp(1.6, 2.05, e) + 0.35 * f + 0.15 * span(t, 11, 15)]; }, say: [[0.6, 4.6, 'When someone was gone, a mason climbed down into the Graven Deep'], [4.9, 8.7, 'and cut their name into the wall,'], [9.3, 14.2, 'and then they could stop.']],
        ev: [...every(0.9, 8.3, 0.75, () => Score.chisel()), [9.7, () => Score.bell(24, 0.06, 4)], [10.9, () => Score.bell(19, 0.05, 4)], [11.9, () => Score.bell(12, 0.05, 5)]],
        act(t, k, S) {
          const work = t > 0.9 && t < 8.4, c = work ? ((t - 0.9) / 0.75) % 1 : 0.5, u = t - 8.5, ease = smooth(span(t, 8.4, 9.4)); S.put('mason', 'npc_hessel', 500, 40, FN + 0.25, { wind: work && c > 0.45 ? (c - 0.45) * 1.8 : 0, strike: work && c < 0.3 ? 1 - c * 2 : 0, cast: 0.7 * (1 - ease), hold: 0.7 - ease * 0.5, nod: ease * 0.4 }); if (work) S.spray(503, 6, 44, c * 0.75, '#ffd894', 9, 70, 0.4, 2);
          S.put('bier', 'cs_bier', 590, 108, 0.5); S.put('m1', 'npc_tobin', 660, 80, 2.7, { nod: 0.35 }); S.put('m2', 'npc_pim', 640, 142, -2.5, { nod: 0.3 - smooth(span(u, 1.4, 2.4)) * 0.7 }); S.put('m3', 'npc_edrin', 556, 184, -1.5, { nod: 0.35, hold: 0.1 });
          S.light(500, 50, 260, '#ffc878', 0.9 - ease * 0.5); S.light(590, 110, 240, '#ffe0b0', 0.7 * (1 - ease)); S.light(590, 110, 260, '#c8dcf0', 0.9 * ease); S.light(590, 110, 110, '#ffffff', (0.4 + 0.4 * smooth(span(u, 0.8, 2))) * ease); S.put('l1', 'brazier', 440, 62, 0); if (u < 0) return;
          const up = smooth(span(u, 0.7, 3)), gone = smooth(span(u, 3, 5.4)); if (gone < 0.95) S.put('soul', 'npc_wren', 594, 104, FC, { mat: Mat.ghost('#a8d0e8', 0.62 * up * (1 - gone)), h: 8 + up * 16 + gone * 46, scale: 1.05, nod: -0.25, hold: 0.1 });
          for (let i = 0; i < 26; i++) { const a = u - 2.8 - hash2(i, 2) * 1.6; if (a > 0 && a < 2.4) S.air(594 + (hash2(i, 3) - 0.5) * 30, 104, 40 + hash2(i, 4) * 40 + a * 42, (X, Y) => { g.globalAlpha = 1 - a / 2.4; fillRect(g, i % 2 ? '#dff2ff' : '#8fdff0', X + Math.sin(a * 3 + i) * 6, Y, 3, 3); g.globalAlpha = 1; }); }
        } },
      { d: 9.5, cut: 'dip', stage: 'hall', amb: '#2c2f3e', cam: pan([410, 140, 1.35], [312, 92, 1.75]), say: [[0.6, 3.2, 'King Osmer had a daughter.'], [3.5, 9.1, 'When she died he would not give the mason her name.']], ev: [[4.9, () => Score.step(1)], [5.3, () => Score.step(1)], [6.1, () => Snd.play('seal')], ...steps(0.6, 2.2, 0.5, 0.5)],
        act(t, k, S) {
          S.put('stone', 'cs_stone', 260, 70, FC, {}); S.put('bier', 'cs_bier', 250, 190, 0.2, { scale: 0.72 }); S.light(280, 120, 380, '#d8cbb0', 0.95); S.light(250, 190, 150, '#f0e4d0', 0.75); for (const [x, y] of [[190, 170], [330, 60]]) { S.put('br' + x, 'brazier', x, y, 0); S.light(x, y, 240, '#ffd894', 0.8); }
          const st = smooth(span(t, 6.2, 7.4)); S.walk('mason', 'npc_hessel', t, [[0, 500, 150], [2.4, 385, 128], [6.3, 385, 128], [7.4, 430, 140]], { face: t > 7.4 ? -2.9 : undefined, wind: t > 3.4 && t < 6.1 ? 0.6 * smooth(span(t, 3.4, 4)) : 0, cast: t < 6.1 ? 0.6 : 0, nod: st * 0.45 });
          S.walk('king', 'cs_king', t, [[4.2, 250, 146], [5.6, 318, 116]], { face: 0.25, cast: smooth(span(t, 5.4, 6)) * 1.0, hold: 0.4 + smooth(span(t, 5.4, 6)) * 0.9, nod: t < 4.2 ? 0.5 : 0 });
        } },
      { d: 5, stage: 'wall', to: [614, -44, 4.6, 1.1], amb: '#2c303c', cam: pan([330, 100, 1.7], [575, 100, 1.75], k => k), say: [[0.2, 4.8, 'He sent men down with scrapers instead,']], ev: [...every(0.2, 4.7, 0.52, () => Score.scrape(0.8)), ...every(0.45, 4.7, 0.61, () => Score.scrape(0.5))],
        act(t, k, S) { for (let i = 0; i < 8; i++) { const x = 170 + i * 100, y = 38, c = (t * 0.95 + i * 0.37) % 1; S.put('sc' + i, 'cs_scraper', x, y, FN + 0.2, { wind: c > 0.55 ? (c - 0.55) * 2 : 0, strike: c < 0.55 ? Math.sin(c / 0.55 * Math.PI) : 0, cast: 0.8, hold: 0.8 }); S.puff(x + 4, 8, 50, c * 1.05, '#cfc8ba', 1.05, 20); S.light(x, 62, 170, i % 2 ? '#ffb868' : '#e8dcc8', 0.6); for (let j = 0; j < 3; j++) { const f = (t * 1.3 + j / 3 + i * 0.2) % 1; S.air(x + (j - 1) * 9, 10, 60 * (1 - f * f), (X, Y) => fillRect(g, '#d8d2c2', X, Y, 3, 3)); } } } },
      { d: 7, cut: 'match', from: [400, 250, 2.6], look: 'names', paint: (t, k) => PAINT.names(t, 0.403 + k * 0.53), say: [[0.3, 6.6, 'and they began to take the wall back, one name at a time.']], ev: every(-0.2, 6.8, 0.47, () => Score.scrape(1)) },
      { d: 9.5, cut: 'hold', stage: 'graves', amb: t => (t > 0.5 && t < 0.62) || (t > 0.72 && t < 0.86) || (t > 9.2 && t < 9.35) ? '#c8d4e8' : '#283142', cam: pan([560, 330, 1.25], [530, 300, 1.75]), say: [[4.2, 9, 'The dead have been getting up ever since.']], ev: [[0.5, () => Score.thunder(0.9)], [3.2, () => Snd.play('rouse')], [4.6, () => Snd.play('rouse')], [5.7, () => Snd.play('rouse')], [6.6, () => Snd.play('rouse')], [9.3, () => Score.thunder(1)]],
        act(t, k, S) {
          for (let i = 0; i < 11; i++) { const x = 260 + (i % 4) * 145 + (i > 3 ? 40 : 0) + (i > 7 ? 60 : 0), y = 130 + Math.floor(i / 4) * 140 + (i % 2) * 24; S.put('g' + i, 'epiread', x - 26, y - 26, FC); const a = 2.9 + hash2(i, 21) * 3.4, up = smooth(span(t, a, a + 1.5)), full = t > a + 1.5; S.put('d' + i, ['ghoul', 'archer', 'ghoul', 'shield', 'ghoul', 'wraith'][i % 6], x + 8, y + 8, full ? 0.785 : 0.4 + hash2(i, 4) * 0.8, { lie: 1 - up, wind: full ? 0 : up * 0.6 * (1 - up) * 3, h: -7 * (1 - up), hold: 0.2, look: full ? Math.sin(t + i) * 0.2 : 0 }); S.light(x, y, 130, '#ffb45a', 0.22 + 0.4 * up); }
          S.light(540, 300, 560, '#8fa8c8', 0.42);
        } },
      { d: 13.5, cut: 'flash', stage: 'rim', amb: t => (t > 2.3 && t < 2.42) || (t > 2.5 && t < 2.66) ? '#d0dcf0' : '#2a3446', cam: (t, k) => { const e = span(t, 0, 8.6), f = smooth(span(t, 6.8, 13.5)); return [lerp(lerp(546, 566, e), 520, f), lerp(lerp(384, 362, e), 330, f), lerp(lerp(3.2, 2.6, e), 1.35, f)]; }, say: [[0.9, 3.9, 'You wake on the rim, in the rain.'], [4.3, 7.6, 'There is a chisel in your hand.'], [8.3, 12.6, 'You do not know what you are called.']], ev: [[2.3, () => Score.thunder(1)], [4.2, () => Score.step(0.8)], [4.4, () => Score.chisel(0.6)], [5.8, () => Score.step(1)]],
        act(t, k, S) {
          const up = smooth(span(t, 3.6, 6)); S.put('hero', hero, 560, 370, lerp(0.35, FC, up), { lie: 1 - up, hold: 0.45, nod: up > 0.95 ? smooth(span(t, 6, 6.6)) * (1 - smooth(span(t, 8.4, 9.4))) * 0.5 : 0, look: t > 9.4 ? Math.sin((t - 9.4) * 1.1) * 0.5 : 0 }); S.light(560, 370, 250, '#c8d8f0', 0.8); S.light(560, 370, 130, CLASSES[hero].col, 0.45); if (up < 0.6) { S.put('chisel', 'cs_chisel', 590, 392, 0.4); S.light(590, 392, 60, '#ffffff', 0.6); if (t > 2.3 && t < 3.6) S.air(596, 394, 4, (X, Y) => { const r = Math.sin(span(t, 2.3, 3.6) * Math.PI) * 9; line([X - r, Y, X + r, Y], '#ffffff', 1.6); line([X, Y - r, X, Y + r], '#ffffff', 1.6); }); }
          S.put('ns', 'rest', 440, 250, FC); S.light(460, 270, 220, '#ffd89a', 0.85); for (let i = 0; i < 5; i++) S.put('e' + i, 'epiread', 300 + i * 150, 190 + (i % 2) * 260, FC + (hash2(i, 3) - 0.5) * 0.3);
        } },
      { d: 8, look: 'deep', paint: (t, k) => PAINT.deep(t + 40, 1 + k * 0.5), title: ['', 'Graven Deep'], ev: [[0.4, () => Score.toll(1)]] }
    ] }; },

  ch1: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[0].t, score: [...chords(0, 5.6, [DM, GM, BB, AM, DM]), ...tuneAt(1.2, 1.35, n => Score.bell(n - 12, 0.07, 3)), [0, () => Score.rain(27, 0.06)], [14, () => Score.wind(12, 120, 0.12)]],
    shots: [
      { d: 8.5, inn: 1.2, to: [418, 118, 3.2], look: 'deep', paint: (t, k) => PAINT.deep(t + 11, 1.6 + k * 1.1, { walker: [3, lerp(4.05, 4.75, k)] }), say: [[0.9, 4.6, 'The Deep goes down in steps, and every step is a wall of names.'], [4.9, 8.1, 'Masons cut them for nine hundred years.']] },
      { d: 9, cut: 'match', from: [334, 100, 3], stage: 'wall', amb: '#2c3341', cam: pan([420, 135, 1.6], [760, 105, 2.05]), say: [[0.4, 3.8, 'Most of the names are gone now.'], [4.1, 8.7, 'Where each one was, there is a pale scratched patch the size of a hand.']], ev: steps(0.2, 4.5, 0.42, 0.7),
        act(t, k, S) { S.walk('hero', hero, t, [[0, 330, 96], [4.6, 740, 84], [5.3, 748, 46]], { face: FN + 0.25, cast: smooth(span(t, 5.4, 6.2)) * 1.1, hold: 0.4 + smooth(span(t, 5.4, 6.2)) * 0.6 }); const hx = lerp(330, 740, span(t, 0, 4.6)); S.light(hx, 80, 270, '#e0e8f4', 0.75); for (let i = 0; i < 5; i++) S.put('u' + i, i % 2 ? 'epiread' : 'urn', 220 + i * 190, 38, i % 2 ? Math.PI / 2 : i);
          if (t > 5) S.air(752, 2, 48, (X, Y) => { g.globalAlpha = 0.9 * smooth(span(t, 4.6, 5.6)); for (let i = 0; i < 44; i++) { const a = (hash2(i, 5) - 0.5) * 42, b = (hash2(i, 8) - 0.5) * 24; fillRect(g, i % 3 ? '#cfcabc' : '#8e9094', X + a, Y + b + a * 0.5, 9, 1.6); } g.globalAlpha = 1; }); } },
      { d: 8, stage: 'wall', amb: '#202736', cam: (t, k) => t < 4.4 ? [1100, 340, lerp(1.7, 2, k)] : [1038, 270, lerp(3.5, 4.1, span(t, 4.4, 8))], say: [[1, 6.6, 'Something with a blank face is climbing up to meet you.']], ev: [...every(0.6, 4.4, 0.62, () => Score.step(1.4)), [4.4, () => { Snd.play('rouse'); Score.pad(-23, 4, 0.09, 'sawtooth', 500); }]],
        act(t, k, S) { const e = span(t, 0.4, 4.6), x = lerp(1270, 1080, e), y = lerp(500, 312, e); S.put('dead', 'ghoul', t < 4.4 ? x : 1080, t < 4.4 ? y : 312, t < 4.4 ? -2.35 : FC + smooth(span(t, 4.4, 5)) * 0, { walk: t < 4.4 ? e * 24 : 0, move: t < 4.4 ? 0.7 : 0, look: t > 5.6 ? 0.5 * Math.sin((t - 5.6) * 1.6) : 0, nod: t > 4.4 ? 0.3 - 0.45 * smooth(span(t, 4.9, 5.5)) : 0.3 }); const r = t < 4.4 ? 0 : 1; S.light(t < 4.4 ? x : 1080, t < 4.4 ? y : 312, 190 + r * 60, r ? '#ffd0a0' : '#ffb45a', 0.55 + r * 0.7); if (r) S.light(1088, 320, 90, '#ffe8c8', 0.5); S.put('d2', 'ghoul', 1330, 420, -2.6, { h: 0 }); S.put('d3', 'archer', 1250, 540, -2.4); S.light(1000, 200, 260, '#5a7a9a', 0.6); } },
      { d: 8, look: 'deep', paint: (t, k) => PAINT.deep(t + 60, 3 + k * 0.4), title: [CHAPTERS[0].n, CHAPTERS[0].t], ev: [[0.4, () => Score.toll(0.9)]] }
    ] }; },

  ch2: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[1].t, score: [...chords(0, 6, [FM, GM, DM, BB, AM]), ...tuneAt(1, 1.5, n => Score.bow(n, 1.9, 0.022)), ...tuneAt(16, 1.2, n => Score.bell(n, 0.045, 3)), [0, () => Score.wind(30, 300, 0.06, 'bandpass', 1.5, 520)]],
    shots: [
      { d: 9.5, inn: 1.4, to: [452, 372, 3.2], look: 'orchard', paint: t => PAINT.orchard(t), say: [[1, 5, 'When the walls were full, they buried people under trees instead,'], [5.3, 9.1, 'and hung a lamp in the branches for each one.']] },
      { d: 8, cut: 'match', from: [177, 385, 3.4], stage: 'orchard', amb: '#2c2a2c', cam: pan([420, 420, 1.45], [560, 400, 1.6]), say: [[0.5, 3.9, 'Nobody has trimmed the lamps in years.'], [4.2, 7.4, 'They still burn.']], ev: steps(0.2, 6.8, 0.42, 0.5),
        act(t, k, S) { const x = lerp(280, 650, span(t, 0, 7)); S.walk('hero', hero, t, [[0, 280, 420], [7, 650, 390]], { face: -0.9, look: Math.sin(t * 0.8) * 0.3 }); S.light(x, 410, 230, '#e0e4e8', 0.6); FILMS.trees(t, S); S.put('p1', 'pod', 360, 250, 0.6); S.put('p2', 'pod', 760, 330, 0.9); S.light(360, 250, 130, '#ffc46a', 0.6); S.light(760, 330, 130, '#ffc46a', 0.6); } },
      { d: 9, stage: 'orchard', amb: '#201d1e', cam: pan([690, 470, 2.3], [672, 445, 2.75]), say: [[0.5, 4, 'The trees have grown around the people,'], [4.4, 8.6, 'and the people have not stopped growing either.']], ev: [[4.6, () => Snd.play('rouse')]],
        act(t, k, S) { FILMS.trees(t, S); const w = smooth(span(t, 4.4, 5.8)); for (const [i, x, y, f, h] of [[0, 640, 452, 0.9, -16], [1, 705, 420, 0.6, -20], [2, 742, 494, 1.0, -26], [3, 600, 520, 0.5, -30]]) { S.put('r' + i, i % 2 ? 'archer' : 'ghoul', x, y, f, { h, lean: 0.12 * Math.sin(t * 0.7 + i), nod: 0.55 - w * 0.75, look: w * 0.25 * Math.sin(t * 1.3 + i), hold: 0.3 + w * 0.8, cast: w * 0.7, scale: 1.06 }); S.put('rt' + i, 'pod', x - 13, y - 13, f + i, { h: -34, scale: 1.05 }); } S.light(670, 460, 320, '#ffc878', 0.75); } },
      { d: 7.5, stage: 'orchard', amb: '#262429', cam: pan([890, 450, 1.35], [884, 440, 1.5]), ev: [[1.6, () => Snd.play('steam')], [3.6, () => { Score.pad(-24, 4.5, 0.1, 'sawtooth', 420); Snd.play('dash'); }], [5.2, () => Score.bell(12, 0.08, 4)]],
        act(t, k, S) { FILMS.trees(t, S, t < 1.6 ? 1 : t < 5.1 ? 0.12 : 1.35); const o = smooth(span(t, 2.4, 4.4)), lit = smooth(span(t, 5.1, 5.6)); S.put('moth', 'boss_moth', 900, 420, FC, { cast: 0.3 + o * 0.6, hold: 0.4 + o * 0.5, nod: 0.3 - o * 0.4, wind: Math.sin(t * 1.4) * 0.1 + 0.1 }); S.light(900, 460, 210 + o * 200, '#8fdcc0', 0.42 + o * 0.45 + lit * 0.2); S.light(900, 460, 300, '#ffc878', lit * 0.7); S.put('hero', hero, 1000, 584, -2.35); S.light(1000, 584, 150, '#e0e4e8', 0.5); } },
      { d: 8, look: 'orchard', paint: t => PAINT.orchard(t + 6, { bare: 1 }), title: [CHAPTERS[1].n, CHAPTERS[1].t], ev: [[0.4, () => Score.toll(0.9)]] }
    ] }; },
  /** Lanterns hanging from the orchard's trees. */
  trees(t, S, on = 1) { STAGES.orchard.pillars.forEach(([x, y], i) => { const f = on * (0.9 + Math.sin(t * 6 + i * 3) * 0.08); S.light((x + 0.8) * T, (y + 0.8) * T, 220, '#ffb45a', 0.85 * f); S.air(x * T + 40, y * T + 33, 56, (X, Y) => { g.globalCompositeOperation = 'lighter'; glow(X, Y, (24 + (on > 1 ? 14 : 0)) * f + 2, '#ffb45a', Math.min(1, 0.6 * f)); g.globalCompositeOperation = 'source-over'; }); }); },

  ch3: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[2].t, score: [...chords(0, 5.5, [GM, DM, BB, AM, DM]), ...tuneAt(1.5, 1.1, n => { Score.ok() && Snd.tone(Score.hz(n), Score.hz(n), 0.5, 'triangle', 0.06, 0, Score.bus); }), ...tuneAt(11.5, 0.9, n => { Score.ok() && Snd.tone(Score.hz(n + 12), Score.hz(n + 12), 0.35, 'triangle', 0.035, 0, Score.bus); })],
    shots: [
      { d: 9.5, inn: 1.2, cam: (t, k) => [400, lerp(255, 330, glide(k)), 1.14 + k * 0.08], to: [400, 420, 2.6], look: 'ledger', paint: (t, k) => PAINT.ledger(t, 0.02 + k * 0.9), say: [[0.9, 4, 'Before a name could be cut, it had to be written.'], [4.4, 9.1, 'Before it could be scraped out, someone had to strike the line.']], ev: every(0.55, 9, 1.508, () => { if (Score.ok()) { Snd.noise(0.75, 3600, 5200, 0.09, 'bandpass', 2.4, 0, Score.bus); } }) },
      { d: 8, cut: 'match', from: [446 - 38, 452 - 38, 4.6, 2.5], stage: 'ledgers', amb: '#2c2624', cam: pan([420, 400, 1.3], [560, 330, 1.45]), say: [[0.6, 4, 'The clerks of Varrow were careful people.'], [4.3, 7.8, 'They kept a record of everything']], ev: every(0.2, 7.8, 0.24, () => { if (Score.ok()) Snd.noise(0.07, 4200, 5600, 0.045, 'bandpass', 2, 0, Score.bus); }), act(t, k, S) { FILMS.clerks(t, S, 0); } },
      { d: 9, stage: 'ledgers', amb: '#241f20', cam: (t, k) => t < 5.2 ? [lerp(850, 800, k), lerp(620, 580, k), 1.6] : [530, 300, lerp(2.0, 2.25, span(t, 5.2, 9))], say: [[0.3, 4.2, 'they were told to destroy.']], ev: [...every(0, 3.2, 0.24, () => { if (Score.ok()) Snd.noise(0.07, 4200, 5600, 0.045, 'bandpass', 2, 0, Score.bus); }), ...steps(0.3, 2.8, 0.45, 0.8), [3.3, () => Snd.play('seal')], [5.3, () => { Score.pad(-23, 4, 0.08, 'sawtooth', 520); Score.pad(-17, 4, 0.05, 'sawtooth', 700); }]], act(t, k, S) { FILMS.clerks(t, S, smooth(span(t, 3.3, 3.8)), 3.3); S.walk('hero', hero, t, [[0, 960, 740], [3, 850, 640]], { face: -2.35 }); S.light(850, 640, 260, '#e8e0d4', 0.75); } },
      { d: 8, look: 'ledger', paint: t => PAINT.ledger(t, 0.93, true), title: [CHAPTERS[2].n, CHAPTERS[2].t], ev: [[0.4, () => Score.toll(0.9)]] }
    ] }; },
  /** Rows of desks, a clerk at each. turn: 0 writing, 1 all looking at whoever came in. */
  clerks(t, S, turn, stop = 1e9) {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, x = 300 + c * 145, y = 190 + r * 130, w = Math.sin((Math.min(t, stop) * 9 + i) % TAU); S.put('desk' + i, 'cs_desk', x + 26, y, 0); S.put('clerk' + i, 'cultist', x - 14, y, lerp(0.05, 0.72, turn), { nod: 0.55 * (1 - turn), hold: 0.75 - turn * 0.4, cast: 0.35 * (1 - turn), strike: (1 - turn) * (w > 0.3 ? 0.25 : 0), still: turn > 0.5 }); S.light(x + 26, y + 16, 145, '#ffcf7a', 0.8); }
    S.put('quill', 'boss_quill', 190, 320, lerp(0.05, 0.6, turn), { nod: 0.3 * (1 - turn), cast: 0.4 }); S.light(230, 330, 280, '#e0b0a0', 0.55);
  },

  ch4: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[3].t, score: [...chords(0, 5.4, [AM, DM, BB, GM, DM, AM]), ...every(0.4, 9.4, 1.8, () => { if (Score.ok()) { Snd.tone(58, 34, 0.7, 'sine', 0.3, 0, Score.bus); Snd.noise(0.2, 420, 140, 0.12, 'lowpass', 1, 0, Score.bus); } }), ...tuneAt(19.5, 1.05, n => Score.bell(n, 0.06, 3.6)), [0, () => Score.wind(19, 95, 0.2, 'lowpass', 0.8, 150)], [18.6, () => Score.wind(16, 380, 0.05, 'bandpass', 1, 600)]],
    shots: [
      { d: 9, inn: 1.2, to: [205, 125, 4.6, 1.5], stage: 'kiln', amb: '#342b29', cam: pan([540, 260, 1.12], [380, 150, 1.28]), say: [[0.8, 3.4, 'Scraped stone makes dust.'], [3.7, 6.2, 'Dust, burned, makes lime.'], [6.4, 8.8, 'Lime makes plaster,']], ev: [...every(0.2, 8.8, 0.45, () => Score.step(1.1)), [4.5, () => Snd.play('boom')], [8.5, () => Snd.play('boom')]],
        act(t, k, S) { FILMS.fire(t, S, t < 8.4 ? 4.5 : 8.4); for (let i = 0; i < 6; i++) { const u = ((t + i * 2.3) % 13.8) / 13.8, x = lerp(980, 330, u), y = lerp(420, 190, u) + 20; S.put('b' + i, 'cs_bearer', x, y, Math.atan2(-230, -650), { walk: u * 73, move: 0.7, hold: 0.9, nod: 0.3 }); S.light(x, y, 90, '#ffcfa0', 0.35); } S.puff(330, 200, 20, (t % 2.3), '#e8e2d2', 2.3, 34); } },
      { d: 10.5, stage: 'kiln', amb: '#2a211f', cam: (t, k) => { const e = smooth(span(t, 4.7, 6.3)); return [lerp(476 + t * 1.4, 547 + t * 0.3, e), lerp(312 + t * 0.4, 236 - t * 0.3, e), lerp(5.4 + t * 0.06, 7.4 + (t - 5) * 0.14, e)]; }, to: [550, 235, 22, 0.9], say: [[0.5, 4.7, 'and plaster makes a wall smooth again,'], [5.5, 9.6, 'or a face.']], ev: [...[0.7, 1.75, 2.8, 3.85, 6.3, 7, 7.7].map(a => [a, () => { if (Score.ok()) Snd.noise(0.5, 900, 1500, 0.13, 'bandpass', 1.6, 0, Score.bus); }]), [8.7, () => { Score.scrape(1.4); Score.pad(-23, 2.6, 0.09, 'sawtooth', 600); }]],
        act(t, k, S) { FILMS.bench(t, S); } },
      { d: 11, cut: 'match', from: [500, 178, 5], look: 'city', paint: t => PAINT.city(t), say: [[0.9, 3.9, 'All those names had to go somewhere.'], [4.3, 6.9, 'They went up the chimney,'], [7.2, 10.6, 'and came down on the city like snow.']] },
      { d: 6, stage: 'kiln', amb: '#2e2523', cam: pan([412, 264, 1.36], [392, 240, 1.56]), ev: [[0, () => Snd.play('slam')], [1.3, () => Snd.play('slam')], [2.8, () => { Snd.play('roar'); Snd.play('boom'); }]], jolt: t => (t < 0.25) || (t > 1.3 && t < 1.55) ? 3 : t > 2.8 && t < 3.9 ? 4 : 0,
        act(t, k, S) { FILMS.fire(t, S, 2.8); const r = S.walk('bran', 'boss_cinder', t, [[0, 330, 205], [1.8, 400, 250]], { face: FC, both: 1, wind: t > 2.2 && t < 3 ? smooth(span(t, 2.2, 2.8)) * 0.8 : 0 }); S.light(400, 260, 330, '#ffb070', 0.8); S.put('hero', hero, 560, 400, -2.35, { lean: t > 2.8 && t < 3.8 ? 0.12 : 0 }); S.light(560, 400, 160, '#f0e4d8', 0.6); } },
      { d: 8, look: 'city', paint: t => PAINT.city(t + 8, { empty: 1 }), title: [CHAPTERS[3].n, CHAPTERS[3].t], ev: [[0.4, () => Score.toll(0.9)]] }
    ] }; },
  /** Two benches by the kiln. The same float goes over a tablet of names, then over a man. */
  bench(t, S) {
    const at = (x, y, u) => [x + u * R2, y - u * R2], A = [540, 372], B = at(...A, 104), fl = 0.86 + Math.sin(t * 7) * 0.07 + Math.sin(t * 17) * 0.04; S.put('benchA', 'cs_bench', ...A, FC); S.put('benchB', 'cs_bench', ...B, FC); S.put('tab', 'cs_tablet', ...A, FC, { h: 46 });
    S.light(A[0] - 50, A[1] + 20, 230, '#ff9a4a', 0.55 * fl); S.light(B[0] - 10, B[1] - 60, 200, '#ff9a4a', 0.6 * fl); S.light(A[0] + 26, A[1] + 26, 130, '#e8e4dc', 0.5); S.light(B[0] + 14, B[1] + 34, 110, '#ffe8cc', 0.8 * smooth(span(t, 4.4, 6)));
    // the tablet: four passes, left to right and back, each one covering a band of names
    const row = clamp((t - 0.6) / 1.05, 0, 3.999), R = Math.floor(row), f = smooth(span(row - R, 0.05, 0.85)), dir = R % 2 ? -1 : 1; let hand = null;
    if (t > 0.6) for (let r0 = 0; r0 <= R; r0++) for (let c = 0; c < 8; c++) { const u = -24 + c * 6.9, d = r0 % 2 ? -1 : 1, on = r0 < R || (d > 0 ? u < -28 + 56 * f : u > 28 - 56 * f); if (!on) continue; const v = 13.5 - r0 * 8.8, [x, y] = at(...A, u + (hash2(r0, c) - 0.5) * 2), o = 2.6 - v * 0.58; S.put('db' + r0 + c, 'cs_daub', x + o * R2, y + o * R2, FC, { h: 46 + v * 0.81 + 1.4 + (hash2(c, r0) - 0.5) * 1.6, scale: 1.12 + hash2(c, r0 + 4) * 0.3 }); }
    if (t < 4.9) { const v = 13.5 - R * 8.8, lift = smooth(span(t, 4.7, 4.9)), u = dir * (-27 + 54 * f), o = 5 - v * 0.58 + (t < 0.6 ? (0.6 - t) * 30 : 0) + lift * 14; hand = [A, u, o, 46 + v * 0.81 + 2]; }
    // the man: three passes from the brow down, and then there is nobody there
    const M = clamp((t - 6.2) / 0.72, 0, 3), m = Math.min(2, Math.floor(M)), q = smooth(M - m), C = [B[0] - 14 * R2, B[1] - 14 * R2]; S.put('man', 'cs_sitter', ...C, FC); if (t <= 8.2) S.put('looks', 'cs_features', ...C, FC);
    if (t > 6.2 && t < 8.4) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const p = Math.min(2, i); if (p > m || (p === m && (m % 2 ? 4 - j : j) > q * 5)) continue; const u = -6 + j * 3, v = 56.4 - i * 4.2, [x, y] = at(...C, u), o = 8.6 - u * u * 0.09 - (i === 0 ? 1.6 : i === 3 ? 0.6 : 0); S.put('dm' + i + j, 'cs_dab', x + o * R2, y + o * R2, FC, { h: v, scale: 1 + hash2(i, j) * 0.2 }); }
    if (t > 8.2) S.put('blank', 'cs_blank', ...C, FC);
    if (t > 6 && t < 8.9) { const away = smooth(span(t, 8.4, 8.9)), come = 1 - smooth(span(t, 6, 6.2)); hand = [C, (m % 2 ? 1 : -1) * (-8 + 16 * q), 12 + (away + come) * 16, 56 - m * 5.4 - away * 12]; }
    if (hand) { const [x, y] = at(...hand[0], hand[1]); S.put('float', 'cs_float', x + hand[2] * R2, y + hand[2] * R2, FC, { h: hand[3] }); }
    if (t > 8.7) { const e = smooth(span(t, 8.7, 9.1)); S.put('crack', 'cs_crack', ...C, FC); S.light(C[0] + 10, C[1] + 10, 90, '#ff9a4a', 0.5 * e); S.air(C[0] + 7, C[1] + 7, 50, (X, Y) => { g.globalCompositeOperation = 'lighter'; glow(X, Y, 8 * e, '#ff9a4a', 0.4 * e); g.globalCompositeOperation = 'source-over'; }); }
  },
  /** The great kiln, breathing. It flares at time f. */
  fire(t, S, f) {
    const b = 0.75 + Math.sin(t * 5) * 0.08 + Math.sin(t * 13) * 0.05 + (t > f ? Math.exp(-(t - f) * 1.3) : 0); S.put('kiln', 'cs_kiln', 190, 110, FC); S.light(290, 210, 460 * Math.min(1.3, b), '#ff9a4a', b); S.light(270, 190, 190, '#ffe0a0', b);
    for (let i = 0; i < 30; i++) { const a = (t * (0.5 + hash2(i, 3) * 0.5) + hash2(i, 6)) % 1; S.air(250 + (hash2(i, 4) - 0.5) * 60, 170 + (hash2(i, 4) - 0.5) * -60, 20 + a * 170 * (t > f && t < f + 1.4 ? 1.4 : 1), (X, Y) => { g.globalAlpha = 1 - a; fillRect(g, i % 3 ? '#ffb45a' : '#ffe9b8', X + Math.sin(a * 9 + i) * 9 + a * 24, Y, 3, 3); g.globalAlpha = 1; }); } S.air(262, 182, 30, (X, Y) => { g.globalCompositeOperation = 'lighter'; glow(X, Y, 78 * b, '#ff9a4a', 0.55); g.globalCompositeOperation = 'source-over'; });
    for (const [x, y] of [[640, 90], [860, 150], [150, 480]]) { S.put('bl' + x, 'barrel', x, y, 0); S.put('bm' + x, 'barrel', x + 34, y + 16, 1); }
  },

  ch5: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[4].t, score: [...chords(0, 5.2, [DM, AM]), [10.3, () => { [-12, -5, 4, 9].forEach(n => Score.pad(n - 2 + 2, 6, 0.045)); }], [15.4, () => { [-14, -2, 5, 9].forEach(n => Score.pad(n, 4.6, 0.04)); }], ...tuneAt(10.6, 0.95, n => Score.bell(n + 12, 0.055, 2.6), TUNE_SPRING), [10.2, () => Score.wind(9.4, 1500, 0.03, 'bandpass', 0.7, 2600)], ...tuneAt(21.6, 1.5, n => Score.bow(n - 12, 1.9, 0.034)), ...chords(20.6, 5, [BB, GM, DM]), [0, () => Score.wind(10, 110, 0.1)], [19.8, () => Score.wind(17, 110, 0.1)]],
    shots: [
      { d: 10, inn: 1.6, to: [...STONE, 9.4], stage: 'hall', amb: '#2e3240', cam: pan([560, 400, 1.0], [340, 190, 1.28]), say: [[1.2, 5, 'At the bottom there is new stone, black and polished,'], [5.3, 9.3, 'with nothing on it at all.']], ev: steps(0.8, 7.6, 0.55, 0.9),
        act(t, k, S) { S.put('stone', 'cs_stone', 260, 110, FC, { scale: 1.15 }); S.light(300, 160, 330, '#ffe0a0', 0.75); const e = span(t, 0.6, 7.8); S.walk('hero', hero, t, [[0.6, 820, 640], [7.8, 430, 290]], { face: -2.35 }); S.light(lerp(820, 430, e), lerp(640, 290, e), 230, '#e4e8f4', 0.8); } },
      { d: 10.4, stage: 'hall', dry: true, ripple: 2.2, amb: t => mixc('#07080c', '#2b3440', smooth(span(t, 0.3, 2.4)) * (1 - smooth(span(t, 8.8, 10.2)))).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, a, b, c) => '#' + [a, b, c].map(v => (+v).toString(16).padStart(2, '0')).join('')), cam: pan([526, 460, 3.3], [550, 436, 3.7]), say: [[1, 4.7, '"...and in the spring we shall have the boats out,'], [5, 9.6, 'and you shall have the green one, and in the spring..."']], ev: every(1, 9, 1.75 * 2, () => { if (Score.ok()) Snd.noise(0.7, 700, 1700, 0.05, 'bandpass', 1.2, 0, Score.bus); }),
        act(t, k, S) { FILMS.boat(t, S); }, over: (t, w, h, m) => FILMS.pane(t, w, h, m) },
      { d: 9.5, from: [...STONE, 9.4], stage: 'hall', amb: '#282b39', cam: pan([255, 110, 1.9], [360, 200, 1.32]), say: [[0.6, 4.2, 'King Osmer had it laid for his daughter.'], [4.5, 9.2, 'He has been sitting beside it ever since, talking,']],
        act(t, k, S) { FILMS.vigil(t, S, 0); } },
      { d: 8.5, stage: 'hall', amb: t => t < 5.2 ? '#282b39' : '#191b26', cam: (t, k) => t < 5.2 ? [lerp(548, 520, k), lerp(320, 294, k), 2.6 + k * 0.4] : [265, 135, lerp(1.35, 1.5, span(t, 5.2, 8.5))], say: [[0.4, 4.8, 'so that it will never be quiet enough to cut.']], ev: [[5.2, () => Score.hush(0.6)], [5.8, () => { Score.pad(-24, 4, 0.11, 'sawtooth', 380); Score.pad(-23, 4, 0.06, 'sawtooth', 380); }], [6.4, () => Snd.play('seal')]],
        act(t, k, S) { FILMS.vigil(t, S, t < 5.2 ? 0 : smooth(span(t, 5.6, 6.6))); } },
      { d: 8, dry: true, stage: 'hall', amb: '#15171f', cam: pan([285, 120, 1.24], [270, 105, 1.36]), title: [CHAPTERS[4].n, CHAPTERS[4].t], ev: [[0.4, () => Score.toll(1)]], act(t, k, S) { S.put('stone', 'cs_stone', 260, 110, FC, { scale: 1.15 }); S.light(300, 160, 300, '#ffe0a0', 0.32); } }
    ] }; },
  /** What Osmer keeps promising, seen in the black stone: the two of them out on the water. Then she is not there. */
  boat(t, S) {
    const gone = smooth(span(t, 7.4, 8.8)), x = 530 + t * 2.2, y = 470 - t * 2.2, bob = Math.sin(t * 1.5) * 1.2, at = u => [x + u * R2, y - u * R2], f = -FC, row = Math.sin(t * 1.8), warm = smooth(span(t, 0.4, 2)) * (1 - smooth(span(t, 8.6, 10.2)));
    S.floor.push(() => { g.fillStyle = '#0a0f16'; g.fillRect(L.ox + 100, L.oy + 60, 900, 760); for (let i = 0; i < 90; i++) { const a = 330 + hash2(i, 31) * 420, b = 270 + hash2(i, 32) * 420, w = 5 + hash2(i, 33) * 16, s = Math.sin(t * 1.3 + i * 2.1); if (s < -0.2) continue; g.save(); g.translate(L.ox + a, L.oy + b); g.rotate(-FC); g.fillStyle = i % 4 ? `rgba(74,104,120,${0.3 * warm})` : `rgba(236,214,160,${0.42 * warm})`; g.fillRect(-w / 2 + s * 3, 0, w, 1.6); g.restore(); }
      for (let i = 0; i < 4; i++) { const u = (t * 0.32 + i / 4) % 1; g.strokeStyle = `rgba(170,200,206,${(1 - u) * 0.4 * warm})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(L.ox + x, L.oy + y, 50 + u * 44, 20 + u * 34, -FC, 0, TAU); g.stroke(); } });
    S.put('boat', 'cs_boat', x, y, f, { h: bob }); { const [a, b] = at(-20); S.put('king', 'cs_king', a, b, f + 0.35, { h: bob - 13, hold: 0.7 + row * 0.18, cast: 0.45 + row * 0.12, nod: 0.12 + gone * 0.35, scale: 0.9 }); }
    if (gone < 1) { const [a, b] = at(24); S.put('girl', 'npc_wren', a, b, f + Math.PI - 0.5, { h: bob - 6, hold: 0.25, nod: -0.1, look: Math.sin(t * 0.8) * 0.3, mat: gone > 0 ? Mat.ghost('#c4dcec', 0.7 * (1 - gone)) : undefined }); }
    { const [a, b] = at(-4); S.put('oar', 'cs_oar', a + 14 * R2, b + 14 * R2, f + row * 0.35, { h: bob + 13 }); }
    S.light(x, y, 190, '#ffe6b0', 0.95 * warm); S.light(at(24)[0], at(24)[1], 80, '#fff4dc', 0.6 * warm * (1 - gone)); S.light(at(-20)[0], at(-20)[1], 90, '#c8d4e4', 0.35);
    for (let i = 0; i < 26; i++) { const u = (t * (0.05 + hash2(i, 3) * 0.05) + hash2(i, 5)) % 1; S.air(x + (hash2(i, 7) - 0.5) * 260 + u * 40, y + (hash2(i, 8) - 0.5) * 260, 90 * (1 - u), (X, Y) => { g.globalAlpha = 0.7 * warm * Math.sin(u * Math.PI); fillRect(g, i % 2 ? '#d8b0b4' : '#b88a92', X + Math.sin(t * 2 + i) * 3, Y, 1.4, 1); g.globalAlpha = 1; }); }
  },
  /** The edges of the stone around that picture. They slide away as the eye goes in, and close again. */
  pane(t, w, h, m) {
    const e = smooth(span(t, 0.3, 2.6)) * (1 - smooth(span(t, 8.7, 10.3))), hw = lerp(196, 372, e) * m, c = w / 2; for (const s of [-1, 1]) { const x = c + s * hw, o = (a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(s > 0 ? x + a * m : x - b * m), 0, Math.ceil((b - a) * m), h); }; o(0, 900, '#050509'); o(0, 44, '#17181e'); o(4, 9, '#a8884e'); o(9, 11, '#4a3c24'); o(40, 44, '#26282f'); }
    g.fillStyle = 'rgba(150,164,180,.05)'; for (const [a, b] of [[-0.7, 70], [-0.2, 26], [0.45, 46]]) { const x = c + a * hw * 1.2 + t * 3 * m; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + b * m, 0); g.lineTo(x + b * m - 150 * m, h); g.lineTo(x - 150 * m, h); g.fill(); }
  },
  /** The king beside the blank stone, and the girl nobody is listening to. turn: he stops talking and looks up. */
  vigil(t, S, turn) {
    S.put('stone', 'cs_stone', 260, 110, FC, { scale: 1.15 }); S.light(300, 160, 330, '#ffe0a0', 0.75 - turn * 0.35); const n = Math.sin(t * 5) * Math.sin(t * 1.7);
    if (turn < 0.05) S.put('king', 'cs_king', 335, 205, -2.7, { h: -20, nod: 0.25 + n * 0.12, look: -0.2, hold: 0.7 + n * 0.12, cast: 0.3 }); else S.put('eye', 'boss_eye', 300, 170, FC, { h: -40 * (1 - turn) }); S.light(335, 205, 210, '#ffd8b0', 0.7);
    S.put('wren', 'npc_wren', 560, 330, -2.6, { h: -9, nod: 0.3, hold: 0.2 }); S.light(575, 345, 170, '#c4dcec', 0.95); S.floor.push(() => { g.fillStyle = 'rgba(120,160,184,.13)'; g.beginPath(); g.ellipse(L.ox + 560, L.oy + 330, 34, 30, 0, 0, TAU); g.fill(); }); const d = (t * 0.9) % 1; S.air(560, 332, 26 * (1 - d * d), (X, Y) => fillRect(g, '#a8d8e8', X + 7, Y, 2, 3));
  }
};
