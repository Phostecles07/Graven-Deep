/* =====================================================================
   9j. FILMS: the prologue and one opening for each chapter.
   Shot fields: d seconds, stage or paint, cam(t, k) -> [x, y, zoom], act(t, k, S),
   say [from, to, words, colour], ev [time, sound], amb the darkness of the place.
   ===================================================================== */
const KING_COL = '#ffb45a';
const pan = (a, b, e = smooth) => (t, k) => a.map((v, i) => lerp(v, b[i], e(k)));
const FN = -Math.PI / 2, FW = Math.PI, FC = Math.PI / 4;   // facing the north wall, the west wall, the camera
/** Steps heard while someone walks. */
const steps = (a, b, gap = 0.36, v = 0.5) => every(a, b, gap, () => Score.step(v));

const FILMS = {
  intro: () => { const hero = Save.d.cls; return {
    title: 'Graven Deep',
    score: [...chords(0, 6.5, [DM, BB, GM, AM, DM, BB, GM, AM, DM]), ...tuneAt(7.2, 1.25, n => Score.bell(n, 0.07, 3.4)), ...tuneAt(27, 1.3, n => Score.bow(n - 12, 1.7, 0.03)), [50.6, () => Score.toll(0.7)], ...tuneAt(61, 0.95, n => Score.bell(n, 0.06, 3)), [0, () => Score.rain(24, 0.05)], [0, () => Score.wind(8, 160, 0.09)], [38, () => Score.rain(34, 0.06)]],
    shots: [
      { d: 7.5, inn: 2, paint: (t, k) => PAINT.deep(t, lerp(0, 1.5, k * k * (2 - k))), say: [[1.8, 6.8, 'In Varrow, dying was only half of it.']] },
      { d: 9.5, stage: 'wall', amb: '#2c313d', cam: pan([560, 150, 1.6], [512, 84, 2.1]), say: [[0.6, 4.7, 'When someone was gone, a mason climbed down into the Graven Deep'], [5, 9.2, 'and cut their name into the wall,']],
        ev: every(0.9, 9, 0.75, () => Score.chisel()),
        act(t, k, S) {
          const c = ((t - 0.9) / 0.75 % 1 + 1) % 1, hit = t > 0.9 && c < 0.3; S.put('mason', 'npc_hessel', 500, 40, FN + 0.25, { wind: c > 0.45 ? (c - 0.45) * 1.8 : 0, strike: hit ? 1 - c * 2 : 0, cast: 0.7, hold: 0.7 }); if (t > 0.9) S.spray(503, 6, 44, c * 0.75, '#ffd894', 9, 70, 0.4, 2);
          S.put('bier', 'cs_bier', 590, 108, 0.5); S.put('m1', 'npc_tobin', 660, 80, 2.7, { nod: 0.35 }); S.put('m2', 'npc_pim', 640, 142, -2.5, { nod: 0.3 }); S.put('m3', 'npc_edrin', 570, 178, -1.7, { nod: 0.35, hold: 0.1 });
          S.light(500, 50, 260, '#ffc878', 0.9); S.light(590, 110, 240, '#ffe0b0', 0.7); S.put('l1', 'brazier', 440, 62, 0);
        } },
      { d: 6.5, stage: 'wall', amb: '#252c3c', cam: pan([600, 118, 2.3], [610, 100, 2.6]), say: [[0.7, 5.4, 'and then they could stop.']], ev: [[1.2, () => Score.bell(24, 0.06, 4)], [2.4, () => Score.bell(19, 0.05, 4)], [3.4, () => Score.bell(12, 0.05, 5)]],
        act(t, k, S) {
          S.put('bier', 'cs_bier', 590, 108, 0.5); S.light(590, 110, 260, '#c8dcf0', 0.9); S.light(590, 110, 110, '#ffffff', 0.4 + 0.4 * smooth(span(t, 0.8, 2))); S.put('m2', 'npc_pim', 650, 150, -2.5, { nod: 0.2 - smooth(span(t, 1.4, 2.4)) * 0.6 });
          const up = smooth(span(t, 0.7, 3)), gone = smooth(span(t, 3, 5.4)); if (gone < 0.95) S.put('soul', 'npc_wren', 594, 104, FC, { mat: Mat.ghost('#a8d0e8', 0.62 * up * (1 - gone)), h: 8 + up * 16 + gone * 46, scale: 1.05, nod: -0.25, hold: 0.1 });
          for (let i = 0; i < 26; i++) { const a = t - 2.8 - hash2(i, 2) * 1.6; if (a > 0 && a < 2.4) S.air(594 + (hash2(i, 3) - 0.5) * 30, 104, 40 + hash2(i, 4) * 40 + a * 42, (X, Y) => { g.globalAlpha = 1 - a / 2.4; fillRect(g, i % 2 ? '#dff2ff' : '#8fdff0', X + Math.sin(a * 3 + i) * 6, Y, 3, 3); g.globalAlpha = 1; }); }
        } },
      { d: 10.5, stage: 'hall', amb: '#2c2f3e', cam: pan([410, 140, 1.35], [312, 92, 1.75]), say: [[0.8, 3.6, 'King Osmer had a daughter.'], [4, 9.6, 'When she died he would not give the mason her name.']], ev: [[4.9, () => Score.step(1)], [5.3, () => Score.step(1)], [6.1, () => Snd.play('seal')], ...steps(0.6, 2.2, 0.5, 0.5)],
        act(t, k, S) {
          S.put('stone', 'cs_stone', 260, 70, FC, {}); S.put('bier', 'cs_bier', 250, 190, 0.2, { scale: 0.72 }); S.light(280, 120, 380, '#d8cbb0', 0.95); S.light(250, 190, 150, '#f0e4d0', 0.75); for (const [x, y] of [[190, 170], [330, 60]]) { S.put('br' + x, 'brazier', x, y, 0); S.light(x, y, 240, '#ffd894', 0.8); }
          const st = smooth(span(t, 6.2, 7.4)); S.walk('mason', 'npc_hessel', t, [[0, 500, 150], [2.4, 385, 128], [6.3, 385, 128], [7.4, 430, 140]], { face: t > 7.4 ? -2.9 : undefined, wind: t > 3.4 && t < 6.1 ? 0.6 * smooth(span(t, 3.4, 4)) : 0, cast: t < 6.1 ? 0.6 : 0, nod: st * 0.45 });
          S.walk('king', 'cs_king', t, [[4.2, 250, 146], [5.6, 318, 116]], { face: 0.25, cast: smooth(span(t, 5.4, 6)) * 1.0, hold: 0.4 + smooth(span(t, 5.4, 6)) * 0.9, nod: t < 4.2 ? 0.5 : 0 });
        } },
      { d: 5.5, stage: 'wall', amb: '#2c303c', cam: pan([330, 100, 1.7], [600, 100, 1.7], k => k), say: [[0.4, 5.3, 'He sent men down with scrapers instead,']], ev: [...every(0.2, 5, 0.52, () => Score.scrape(0.8)), ...every(0.45, 5, 0.61, () => Score.scrape(0.5))],
        act(t, k, S) { for (let i = 0; i < 8; i++) { const x = 170 + i * 100, y = 38, c = (t * 0.95 + i * 0.37) % 1; S.put('sc' + i, 'cs_scraper', x, y, FN + 0.2, { wind: c > 0.55 ? (c - 0.55) * 2 : 0, strike: c < 0.55 ? Math.sin(c / 0.55 * Math.PI) : 0, cast: 0.8, hold: 0.8 }); S.puff(x + 4, 8, 50, c * 1.05, '#cfc8ba', 1.05, 20); S.light(x, 62, 170, i % 2 ? '#ffb868' : '#e8dcc8', 0.6); for (let j = 0; j < 3; j++) { const f = (t * 1.3 + j / 3 + i * 0.2) % 1; S.air(x + (j - 1) * 9, 10, 60 * (1 - f * f), (X, Y) => fillRect(g, '#d8d2c2', X, Y, 3, 3)); } } } },
      { d: 8, paint: (t, k) => PAINT.names(t, 0.03 + k * 0.72), say: [[0.4, 7.4, 'and they began to take the wall back, one name at a time.']], ev: every(0.1, 7.6, 0.47, () => Score.scrape(1)) },
      { d: 10.5, stage: 'graves', inn: 1, amb: t => (t > 0.5 && t < 0.62) || (t > 0.72 && t < 0.86) || (t > 8.7 && t < 8.85) ? '#c8d4e8' : '#283142', cam: pan([560, 330, 1.25], [530, 300, 1.75]), say: [[4.4, 9.4, 'The dead have been getting up ever since.']], ev: [[0.5, () => Score.thunder(0.9)], [3.2, () => Snd.play('rouse')], [4.6, () => Snd.play('rouse')], [5.7, () => Snd.play('rouse')], [6.6, () => Snd.play('rouse')], [8.7, () => Score.thunder(1)]],
        act(t, k, S) {
          for (let i = 0; i < 11; i++) { const x = 260 + (i % 4) * 145 + (i > 3 ? 40 : 0) + (i > 7 ? 60 : 0), y = 130 + Math.floor(i / 4) * 140 + (i % 2) * 24; S.put('g' + i, 'epiread', x - 26, y - 26, FC); const a = 2.9 + hash2(i, 21) * 3.4, up = smooth(span(t, a, a + 1.5)), full = t > a + 1.5; S.put('d' + i, ['ghoul', 'archer', 'ghoul', 'shield', 'ghoul', 'wraith'][i % 6], x + 8, y + 8, full ? 0.785 : 0.4 + hash2(i, 4) * 0.8, { lie: 1 - up, wind: full ? 0 : up * 0.6 * (1 - up) * 3, h: -7 * (1 - up), hold: 0.2, look: full ? Math.sin(t + i) * 0.2 : 0 }); S.light(x, y, 130, '#ffb45a', 0.22 + 0.4 * up); }
          S.light(540, 300, 560, '#8fa8c8', 0.42);
        } },
      { d: 13.5, stage: 'rim', inn: 1.4, out: 0.8, amb: t => (t > 2.3 && t < 2.42) || (t > 2.5 && t < 2.66) ? '#d0dcf0' : '#2a3446', cam: (t, k) => { const e = smooth(span(t, 0, 5)), f = smooth(span(t, 7.5, 13)); return [lerp(lerp(556, 560, e), 520, f), lerp(lerp(372, 366, e), 330, f), lerp(lerp(3.1, 2.7, e), 1.35, f)]; }, say: [[0.9, 3.9, 'You wake on the rim, in the rain.'], [4.3, 7.6, 'There is a chisel in your hand.'], [8.3, 12.6, 'You do not know what you are called.']], ev: [[2.3, () => Score.thunder(1)], [4.2, () => Score.step(0.8)], [4.4, () => Score.chisel(0.6)], [5.8, () => Score.step(1)]],
        act(t, k, S) {
          const up = smooth(span(t, 3.6, 6)); S.put('hero', hero, 560, 370, lerp(0.35, FC, up), { lie: 1 - up, hold: 0.45, nod: up > 0.95 ? smooth(span(t, 6, 6.6)) * (1 - smooth(span(t, 8.4, 9.4))) * 0.5 : 0, look: t > 9.4 ? Math.sin((t - 9.4) * 1.1) * 0.5 : 0 }); S.light(560, 370, 250, '#c8d8f0', 0.8); S.light(560, 370, 130, CLASSES[hero].col, 0.45); if (up < 0.6) { S.put('chisel', 'cs_chisel', 590, 392, 0.4); S.light(590, 392, 60, '#ffffff', 0.6); if (t > 2.3 && t < 3.6) S.air(596, 394, 4, (X, Y) => { const r = Math.sin(span(t, 2.3, 3.6) * Math.PI) * 9; line([X - r, Y, X + r, Y], '#ffffff', 1.6); line([X, Y - r, X, Y + r], '#ffffff', 1.6); }); }
          S.put('ns', 'rest', 440, 250, FC); S.light(460, 270, 220, '#ffd89a', 0.85); for (let i = 0; i < 5; i++) S.put('e' + i, 'epiread', 300 + i * 150, 190 + (i % 2) * 260, FC + (hash2(i, 3) - 0.5) * 0.3);
        } },
      { d: 6.5, inn: 1, out: 1.4, paint: (t, k) => { PAINT.deep(t + 40, 1 + k * 0.5); g.fillStyle = 'rgba(5,5,9,.55)'; g.fillRect(0, 0, 800, 600); }, title: ['', 'Graven Deep'], ev: [[0.8, () => Score.toll(1)]] }
    ] }; },

  ch1: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[0].t, score: [...chords(0, 5.6, [DM, GM, BB, AM, DM]), ...tuneAt(1.2, 1.35, n => Score.bell(n - 12, 0.07, 3)), [0, () => Score.rain(27, 0.06)], [14, () => Score.wind(12, 120, 0.12)]],
    shots: [
      { d: 8.5, inn: 1.2, paint: (t, k) => PAINT.deep(t + 11, 1.6 + k * 1.1, { walker: [3, lerp(4.05, 4.75, k)] }), say: [[0.9, 4.6, 'The Deep goes down in steps, and every step is a wall of names.'], [4.9, 8.1, 'Masons cut them for nine hundred years.']] },
      { d: 9, stage: 'wall', amb: '#2c3341', cam: pan([420, 135, 1.6], [760, 105, 2.05]), say: [[0.4, 3.8, 'Most of the names are gone now.'], [4.1, 8.7, 'Where each one was, there is a pale scratched patch the size of a hand.']], ev: steps(0.2, 4.5, 0.42, 0.7),
        act(t, k, S) { S.walk('hero', hero, t, [[0, 330, 96], [4.6, 740, 84], [5.3, 748, 46]], { face: FN + 0.25, cast: smooth(span(t, 5.4, 6.2)) * 1.1, hold: 0.4 + smooth(span(t, 5.4, 6.2)) * 0.6 }); const hx = lerp(330, 740, span(t, 0, 4.6)); S.light(hx, 80, 270, '#e0e8f4', 0.75); for (let i = 0; i < 5; i++) S.put('u' + i, i % 2 ? 'epiread' : 'urn', 220 + i * 190, 38, i % 2 ? Math.PI / 2 : i);
          if (t > 5) S.air(752, 2, 48, (X, Y) => { g.globalAlpha = 0.9 * smooth(span(t, 4.6, 5.6)); for (let i = 0; i < 44; i++) { const a = (hash2(i, 5) - 0.5) * 42, b = (hash2(i, 8) - 0.5) * 24; fillRect(g, i % 3 ? '#cfcabc' : '#8e9094', X + a, Y + b + a * 0.5, 9, 1.6); } g.globalAlpha = 1; }); } },
      { d: 8, stage: 'wall', amb: '#202736', cam: (t, k) => t < 4.4 ? [1100, 340, lerp(1.7, 2, k)] : [1038, 270, lerp(3.5, 4.1, span(t, 4.4, 8))], say: [[1, 6.6, 'Something with a blank face is climbing up to meet you.']], ev: [...every(0.6, 4.4, 0.62, () => Score.step(1.4)), [4.4, () => { Snd.play('rouse'); Score.pad(-23, 4, 0.09, 'sawtooth', 500); }]],
        act(t, k, S) { const e = span(t, 0.4, 4.6), x = lerp(1270, 1080, e), y = lerp(500, 312, e); S.put('dead', 'ghoul', t < 4.4 ? x : 1080, t < 4.4 ? y : 312, t < 4.4 ? -2.35 : FC + smooth(span(t, 4.4, 5)) * 0, { walk: t < 4.4 ? e * 24 : 0, move: t < 4.4 ? 0.7 : 0, look: t > 5.6 ? 0.5 * Math.sin((t - 5.6) * 1.6) : 0, nod: t > 4.4 ? 0.3 - 0.45 * smooth(span(t, 4.9, 5.5)) : 0.3 }); const r = t < 4.4 ? 0 : 1; S.light(t < 4.4 ? x : 1080, t < 4.4 ? y : 312, 190 + r * 60, r ? '#ffd0a0' : '#ffb45a', 0.55 + r * 0.3); S.put('d2', 'ghoul', 1330, 420, -2.6, { h: 0 }); S.put('d3', 'archer', 1250, 540, -2.4); S.light(1000, 200, 260, '#5a7a9a', 0.6); } },
      { d: 6, inn: 0.8, out: 1.4, paint: (t, k) => { PAINT.deep(t + 60, 3 + k * 0.4); g.fillStyle = 'rgba(5,5,9,.5)'; g.fillRect(0, 0, 800, 600); }, title: [CHAPTERS[0].n, CHAPTERS[0].t], ev: [[0.7, () => Score.toll(0.9)]] }
    ] }; },

  ch2: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[1].t, score: [...chords(0, 6, [FM, GM, DM, BB, AM]), ...tuneAt(1, 1.5, n => Score.bow(n, 1.9, 0.022)), ...tuneAt(16, 1.2, n => Score.bell(n, 0.045, 3)), [0, () => Score.wind(30, 300, 0.06, 'bandpass', 1.5, 520)]],
    shots: [
      { d: 9.5, inn: 1.4, paint: t => PAINT.orchard(t), say: [[1, 5, 'When the walls were full, they buried people under trees instead,'], [5.3, 9.1, 'and hung a lamp in the branches for each one.']] },
      { d: 8, stage: 'orchard', amb: '#2c2a2c', cam: pan([420, 420, 1.45], [560, 400, 1.6]), say: [[0.5, 3.9, 'Nobody has trimmed the lamps in years.'], [4.2, 7.4, 'They still burn.']], ev: steps(0.2, 6.8, 0.42, 0.5),
        act(t, k, S) { const x = lerp(280, 650, span(t, 0, 7)); S.walk('hero', hero, t, [[0, 280, 420], [7, 650, 390]], { face: -0.9, look: Math.sin(t * 0.8) * 0.3 }); S.light(x, 410, 230, '#e0e4e8', 0.6); FILMS.trees(t, S); S.put('p1', 'pod', 360, 250, 0.6); S.put('p2', 'pod', 760, 330, 0.9); S.light(360, 250, 130, '#ffc46a', 0.6); S.light(760, 330, 130, '#ffc46a', 0.6); } },
      { d: 9, stage: 'orchard', amb: '#201d1e', cam: pan([690, 470, 2.3], [672, 445, 2.75]), say: [[0.5, 4, 'The trees have grown around the people,'], [4.4, 8.6, 'and the people have not stopped growing either.']], ev: [[4.6, () => Snd.play('rouse')]],
        act(t, k, S) { FILMS.trees(t, S); const w = smooth(span(t, 4.4, 5.8)); for (const [i, x, y, f, h] of [[0, 640, 452, 0.9, -16], [1, 705, 420, 0.6, -20], [2, 742, 494, 1.0, -26], [3, 600, 520, 0.5, -30]]) { S.put('r' + i, i % 2 ? 'archer' : 'ghoul', x, y, f, { h, lean: 0.12 * Math.sin(t * 0.7 + i), nod: 0.55 - w * 0.75, look: w * 0.25 * Math.sin(t * 1.3 + i), hold: 0.3 + w * 0.8, cast: w * 0.7, scale: 1.06 }); S.put('rt' + i, 'pod', x - 13, y - 13, f + i, { h: -34, scale: 1.05 }); } S.light(670, 460, 320, '#ffc878', 0.75); } },
      { d: 7.5, stage: 'orchard', amb: '#262429', cam: pan([890, 450, 1.35], [884, 440, 1.5]), ev: [[1.6, () => Snd.play('steam')], [3.6, () => { Score.pad(-24, 4.5, 0.1, 'sawtooth', 420); Snd.play('dash'); }], [5.2, () => Score.bell(12, 0.08, 4)]],
        act(t, k, S) { FILMS.trees(t, S, t < 1.6 ? 1 : t < 5.1 ? 0.12 : 1); const o = smooth(span(t, 2.4, 4.4)), lit = smooth(span(t, 5.1, 5.6)); S.put('moth', 'boss_moth', 900, 420, FC, { cast: 0.3 + o * 0.6, hold: 0.4 + o * 0.5, nod: 0.3 - o * 0.4, wind: Math.sin(t * 1.4) * 0.1 + 0.1 }); S.light(900, 460, 210 + o * 200, '#8fdcc0', 0.42 + o * 0.45 + lit * 0.2); S.light(900, 460, 300, '#ffc878', lit * 0.7); S.put('hero', hero, 1000, 584, -2.35); S.light(1000, 584, 150, '#e0e4e8', 0.5); } },
      { d: 6, inn: 0.8, out: 1.4, paint: t => { PAINT.orchard(t + 6); g.fillStyle = 'rgba(5,5,9,.5)'; g.fillRect(0, 0, 800, 600); }, title: [CHAPTERS[1].n, CHAPTERS[1].t], ev: [[0.7, () => Score.toll(0.9)]] }
    ] }; },
  /** Lanterns hanging from the orchard's trees. */
  trees(t, S, on = 1) { STAGES.orchard.pillars.forEach(([x, y], i) => { const f = on * (0.9 + Math.sin(t * 6 + i * 3) * 0.08); S.light((x + 0.8) * T, (y + 0.8) * T, 220, '#ffb45a', 0.85 * f); S.air(x * T + 40, y * T + 33, 56, (X, Y) => { g.globalCompositeOperation = 'lighter'; glow(X, Y, 24 * f + 2, '#ffb45a', 0.6 * f); g.globalCompositeOperation = 'source-over'; }); }); },

  ch3: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[2].t, score: [...chords(0, 5.5, [GM, DM, BB, AM, DM]), ...tuneAt(1.5, 1.1, n => { Score.ok() && Snd.tone(Score.hz(n), Score.hz(n), 0.5, 'triangle', 0.06, 0, Score.bus); }), ...tuneAt(11.5, 0.9, n => { Score.ok() && Snd.tone(Score.hz(n + 12), Score.hz(n + 12), 0.35, 'triangle', 0.035, 0, Score.bus); })],
    shots: [
      { d: 9.5, inn: 1.2, paint: (t, k) => PAINT.ledger(t, 0.02 + k * 0.9), say: [[0.9, 4, 'Before a name could be cut, it had to be written.'], [4.4, 9.1, 'Before it could be scraped out, someone had to strike the line.']], ev: every(0.55, 9, 1.508, () => { if (Score.ok()) { Snd.noise(0.75, 3600, 5200, 0.09, 'bandpass', 2.4, 0, Score.bus); } }) },
      { d: 8, stage: 'ledgers', amb: '#2c2624', cam: pan([420, 400, 1.3], [560, 330, 1.45]), say: [[0.6, 4, 'The clerks of Varrow were careful people.'], [4.3, 7.8, 'They kept a record of everything']], ev: every(0.2, 7.8, 0.24, () => { if (Score.ok()) Snd.noise(0.07, 4200, 5600, 0.045, 'bandpass', 2, 0, Score.bus); }), act(t, k, S) { FILMS.clerks(t, S, 0); } },
      { d: 9, stage: 'ledgers', amb: '#241f20', cam: (t, k) => t < 5.2 ? [lerp(850, 800, k), lerp(620, 580, k), 1.6] : [530, 300, lerp(2.0, 2.25, span(t, 5.2, 9))], say: [[0.3, 4.2, 'they were told to destroy.']], ev: [...every(0, 3.2, 0.24, () => { if (Score.ok()) Snd.noise(0.07, 4200, 5600, 0.045, 'bandpass', 2, 0, Score.bus); }), ...steps(0.3, 2.8, 0.45, 0.8), [3.3, () => Snd.play('seal')], [5.3, () => { Score.pad(-23, 4, 0.08, 'sawtooth', 520); Score.pad(-17, 4, 0.05, 'sawtooth', 700); }]], act(t, k, S) { FILMS.clerks(t, S, smooth(span(t, 3.3, 3.8)), 3.3); S.walk('hero', hero, t, [[0, 960, 740], [3, 850, 640]], { face: -2.35 }); S.light(850, 640, 260, '#e8e0d4', 0.75); } },
      { d: 6, inn: 0.8, out: 1.4, paint: t => { PAINT.ledger(t + 8, 0.93); g.fillStyle = 'rgba(5,5,9,.62)'; g.fillRect(0, 0, 800, 600); }, title: [CHAPTERS[2].n, CHAPTERS[2].t], ev: [[0.7, () => Score.toll(0.9)]] }
    ] }; },
  /** Rows of desks, a clerk at each. turn: 0 writing, 1 all looking at whoever came in. */
  clerks(t, S, turn, stop = 1e9) {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, x = 300 + c * 145, y = 190 + r * 130, w = Math.sin((Math.min(t, stop) * 9 + i) % TAU); S.put('desk' + i, 'cs_desk', x + 26, y, 0); S.put('clerk' + i, 'cultist', x - 14, y, lerp(0.05, 0.72, turn), { nod: 0.55 * (1 - turn), hold: 0.75 - turn * 0.4, cast: 0.35 * (1 - turn), strike: (1 - turn) * (w > 0.3 ? 0.25 : 0), still: turn > 0.5 }); S.light(x + 26, y + 16, 145, '#ffcf7a', 0.8); }
    S.put('quill', 'boss_quill', 190, 320, lerp(0.05, 0.6, turn), { nod: 0.3 * (1 - turn), cast: 0.4 }); S.light(230, 330, 280, '#e0b0a0', 0.55);
  },

  ch4: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[3].t, score: [...chords(0, 5.4, [AM, DM, BB, GM, DM, AM]), ...every(0.4, 9.4, 1.8, () => { if (Score.ok()) { Snd.tone(58, 34, 0.7, 'sine', 0.3, 0, Score.bus); Snd.noise(0.2, 420, 140, 0.12, 'lowpass', 1, 0, Score.bus); } }), ...tuneAt(19.5, 1.05, n => Score.bell(n, 0.06, 3.6)), [0, () => Score.wind(19, 95, 0.2, 'lowpass', 0.8, 150)], [18.6, () => Score.wind(16, 380, 0.05, 'bandpass', 1, 600)]],
    shots: [
      { d: 9, inn: 1.2, stage: 'kiln', amb: '#342b29', cam: pan([540, 260, 1.12], [380, 150, 1.28]), say: [[0.8, 3.4, 'Scraped stone makes dust.'], [3.7, 6.2, 'Dust, burned, makes lime.'], [6.4, 8.8, 'Lime makes plaster,']], ev: [...every(0.2, 8.8, 0.45, () => Score.step(1.1)), [4.5, () => Snd.play('boom')]],
        act(t, k, S) { FILMS.fire(t, S, 4.5); for (let i = 0; i < 6; i++) { const u = ((t + i * 2.3) % 13.8) / 13.8, x = lerp(980, 330, u), y = lerp(420, 190, u) + 20; S.put('b' + i, 'cs_bearer', x, y, Math.atan2(-230, -650), { walk: u * 73, move: 0.7, hold: 0.9, nod: 0.3 }); S.light(x, y, 90, '#ffcfa0', 0.35); } S.puff(330, 200, 20, (t % 2.3), '#e8e2d2', 2.3, 34); } },
      { d: 10.5, paint: (t, k) => PAINT.face(t, span(t, 1.2, 7), span(t, 8, 8.7)), say: [[0.5, 5, 'and plaster makes a wall smooth again,'], [5.5, 9.6, 'or a face.']], ev: [...every(1.2, 6.9, 0.527, () => { if (Score.ok()) Snd.noise(0.36, 900, 1500, 0.13, 'bandpass', 1.6, 0, Score.bus); }), [8, () => { Score.scrape(1.4); Score.pad(-23, 2.6, 0.09, 'sawtooth', 600); }]] },
      { d: 11, inn: 1.2, out: 0.8, paint: t => PAINT.city(t), say: [[0.9, 3.9, 'All those names had to go somewhere.'], [4.3, 6.9, 'They went up the chimney,'], [7.2, 10.6, 'and came down on the city like snow.']] },
      { d: 6, stage: 'kiln', amb: '#2e2523', cam: pan([404, 256, 1.4], [396, 246, 1.52]), ev: [[0.3, () => Snd.play('slam')], [1.3, () => Snd.play('slam')], [2.8, () => { Snd.play('roar'); Snd.play('boom'); }]], jolt: t => (t > 0.3 && t < 0.55) || (t > 1.3 && t < 1.55) ? 3 : t > 2.8 && t < 3.9 ? 4 : 0,
        act(t, k, S) { FILMS.fire(t, S, 2.8); const r = S.walk('bran', 'boss_cinder', t, [[0, 330, 205], [1.8, 400, 250]], { face: FC, both: 1, wind: t > 2.2 && t < 3 ? smooth(span(t, 2.2, 2.8)) * 0.8 : 0 }); S.light(400, 260, 330, '#ffb070', 0.8); S.put('hero', hero, 560, 400, -2.35, { lean: t > 2.8 && t < 3.8 ? 0.12 : 0 }); S.light(560, 400, 160, '#f0e4d8', 0.6); } },
      { d: 6, inn: 0.8, out: 1.4, paint: t => { PAINT.city(t + 8); g.fillStyle = 'rgba(5,5,9,.55)'; g.fillRect(0, 0, 800, 600); }, title: [CHAPTERS[3].n, CHAPTERS[3].t], ev: [[0.7, () => Score.toll(0.9)]] }
    ] }; },
  /** The great kiln, breathing. It flares at time f. */
  fire(t, S, f) {
    const b = 0.75 + Math.sin(t * 5) * 0.08 + Math.sin(t * 13) * 0.05 + (t > f ? Math.exp(-(t - f) * 1.3) : 0); S.put('kiln', 'cs_kiln', 190, 110, FC); S.light(290, 210, 460 * Math.min(1.3, b), '#ff9a4a', b); S.light(270, 190, 190, '#ffe0a0', b);
    for (let i = 0; i < 30; i++) { const a = (t * (0.5 + hash2(i, 3) * 0.5) + hash2(i, 6)) % 1; S.air(250 + (hash2(i, 4) - 0.5) * 60, 170 + (hash2(i, 4) - 0.5) * -60, 20 + a * 170 * (t > f && t < f + 1.4 ? 1.4 : 1), (X, Y) => { g.globalAlpha = 1 - a; fillRect(g, i % 3 ? '#ffb45a' : '#ffe9b8', X + Math.sin(a * 9 + i) * 9 + a * 24, Y, 3, 3); g.globalAlpha = 1; }); } S.air(262, 182, 30, (X, Y) => { g.globalCompositeOperation = 'lighter'; glow(X, Y, 78 * b, '#ff9a4a', 0.55); g.globalCompositeOperation = 'source-over'; });
    for (const [x, y] of [[640, 90], [860, 150], [150, 480]]) { S.put('bl' + x, 'barrel', x, y, 0); S.put('bm' + x, 'barrel', x + 34, y + 16, 1); }
  },

  ch5: () => { const hero = Save.d.cls; return {
    title: CHAPTERS[4].t, score: [...chords(0, 5.2, [DM, AM]), [10.3, () => { [-12, -5, 4, 9].forEach(n => Score.pad(n - 2 + 2, 6, 0.045)); }], [15.4, () => { [-14, -2, 5, 9].forEach(n => Score.pad(n, 4.6, 0.04)); }], ...tuneAt(10.6, 0.95, n => Score.bell(n + 12, 0.055, 2.6), TUNE_SPRING), [10.2, () => Score.wind(9.4, 1500, 0.03, 'bandpass', 0.7, 2600)], ...tuneAt(21.6, 1.5, n => Score.bow(n - 12, 1.9, 0.034)), ...chords(20.6, 5, [BB, GM, DM]), [0, () => Score.wind(10, 110, 0.1)], [19.8, () => Score.wind(17, 110, 0.1)]],
    shots: [
      { d: 10, inn: 1.6, out: 1.2, tint: undefined, stage: 'hall', amb: '#2e3240', cam: pan([560, 400, 1.0], [340, 190, 1.28]), say: [[1.2, 5, 'At the bottom there is new stone, black and polished,'], [5.3, 9.3, 'with nothing on it at all.']], ev: steps(0.8, 7.6, 0.55, 0.9),
        act(t, k, S) { S.put('stone', 'cs_stone', 260, 110, FC, { scale: 1.15 }); S.light(300, 160, 330, '#ffe0a0', 0.75); const e = span(t, 0.6, 7.8); S.walk('hero', hero, t, [[0.6, 820, 640], [7.8, 430, 290]], { face: -2.35 }); S.light(lerp(820, 430, e), lerp(640, 290, e), 230, '#e4e8f4', 0.8); } },
      { d: 10.4, inn: 1.3, out: 1, tint: '#f6f2e8', paint: (t, k) => PAINT.boat(t, smooth(span(t, 7.6, 9.6))), say: [[1, 4.7, '"...and in the spring we shall have the boats out,'], [5, 9.6, 'and you shall have the green one, and in the spring..."']], ev: every(1, 9, 1.75 * 2, () => { if (Score.ok()) Snd.noise(0.7, 700, 1700, 0.05, 'bandpass', 1.2, 0, Score.bus); }) },
      { d: 9.5, stage: 'hall', amb: '#282b39', cam: pan([255, 110, 1.9], [360, 200, 1.32]), say: [[0.6, 4.2, 'King Osmer had it laid for his daughter.'], [4.5, 9.2, 'He has been sitting beside it ever since, talking,']],
        act(t, k, S) { FILMS.vigil(t, S, 0); } },
      { d: 8.5, out: 0.8, stage: 'hall', amb: t => t < 5.2 ? '#282b39' : '#191b26', cam: (t, k) => t < 5.2 ? [lerp(540, 525, k), lerp(310, 300, k), 2.8] : [265, 135, lerp(1.35, 1.5, span(t, 5.2, 8.5))], say: [[0.4, 4.8, 'so that it will never be quiet enough to cut.']], ev: [[5.2, () => { Score.pad(-24, 4, 0.11, 'sawtooth', 380); Score.pad(-23, 4, 0.06, 'sawtooth', 380); }], [6.4, () => Snd.play('seal')]],
        act(t, k, S) { FILMS.vigil(t, S, t < 5.2 ? 0 : smooth(span(t, 5.6, 6.6))); } },
      { d: 6, inn: 0.8, out: 1.8, stage: 'hall', amb: '#1a1c26', cam: pan([270, 120, 1.3], [270, 120, 1.36]), title: [CHAPTERS[4].n, CHAPTERS[4].t], ev: [[0.7, () => Score.toll(1)]], act(t, k, S) { S.put('stone', 'cs_stone', 260, 110, FC, { scale: 1.15 }); S.light(300, 160, 300, '#ffe0a0', 0.45); } }
    ] }; },
  /** The king beside the blank stone, and the girl nobody is listening to. turn: he stops talking and looks up. */
  vigil(t, S, turn) {
    S.put('stone', 'cs_stone', 260, 110, FC, { scale: 1.15 }); S.light(300, 160, 330, '#ffe0a0', 0.75 - turn * 0.35); const n = Math.sin(t * 5) * Math.sin(t * 1.7);
    if (turn < 0.05) S.put('king', 'cs_king', 335, 205, -2.7, { h: -20, nod: 0.25 + n * 0.12, look: -0.2, hold: 0.7 + n * 0.12, cast: 0.3 }); else S.put('eye', 'boss_eye', 300, 170, FC, { h: -40 * (1 - turn) }); S.light(335, 205, 210, '#ffd8b0', 0.7);
    S.put('wren', 'npc_wren', 560, 330, -2.6, { h: -9, nod: 0.3, hold: 0.2 }); S.light(575, 345, 170, '#c4dcec', 0.95); S.floor.push(() => { g.fillStyle = 'rgba(120,160,184,.13)'; g.beginPath(); g.ellipse(L.ox + 560, L.oy + 330, 34, 30, 0, 0, TAU); g.fill(); }); const d = (t * 0.9) % 1; S.air(560, 332, 26 * (1 - d * d), (X, Y) => fillRect(g, '#a8d8e8', X + 7, Y, 2, 3));
  }
};
