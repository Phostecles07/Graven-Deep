// Labelled pictures of the endgame keepers: bash build.sh, then node tools/shoot-endgame.js [sheet]
const { chromium } = require('playwright'); const fs = require('fs');
const S = [
 ['guardians', 'Atlas Guardians', [['The Ink-Drinker','Drinks your buffs and spits them back',2,['boss_ink']],['The Hollow Bell-Ringer','Count the tolls, then dodge',0,['boss_ringer']],['The Ore-Golem','Break the plates to hurt it',3,['boss_ore']]]],
 ['lords-1', 'The Erased Lords', [['Lord Hale, the Unhorsed','Charges on a horse of rain',0,['boss_hale']],['Lady Corvane, the Late Hour','Only open when the clock hand points at her',2,['boss_corvane']]]],
 ['lords-2', 'The Erased Lords', [['Lord Isham, Who Drew the Map','Erases the floor, farthest from him first',1,['boss_isham']],['Lady Merrow, the Long Winter','The cold drains you away from the fires',4,['boss_merrow']]]],
 ['unwritten', 'The final boss', [['The Unwritten','The thing that is still erasing names',4,['boss_unwritten']],['The Unwritten, Uber form','Wears what it took from all four Lords',4,['boss_unwritten2']]]],
 ['monsters', 'New monsters', [['The Remnant','Your own fallen hero, one look per class',4,['chrono','warden','blight','bell','lamp','scriv'].map(k=>'remnant_'+k)],['Ghost Riders','Cross the hall in Lord Hale\'s fight',0,['ghost_rider','ghost_rider','ghost_rider']]]]];
const only = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type()==='error') console.log('C', m.text().slice(0,300)); });
  await p.addInitScript(() => { window.requestAnimationFrame = () => 1; });
  await p.goto('file://' + require('path').resolve(__dirname, '../game/graven-deep.html') + ''); await p.evaluate(() => document.fonts.load('16px Tidemark'));
  for (const s of S) { if (only && !only.split(',').includes(s[0])) continue;
    const u = await p.evaluate(([id, title, L0]) => {
      UI.open = 'film'; if (!run) { startStory(); UI.open = 'film'; }
      const areas = [1, 2, 4, 6, 9], n = L0.length, c = document.createElement('canvas'); c.width = 24 + n * 816; c.height = 780; const x = c.getContext('2d'); x.fillStyle = '#0d0c0b'; x.fillRect(0, 0, c.width, 780); x.imageSmoothingEnabled = false; x.textBaseline = 'top';
      const T = (t, X, Y, s, col) => { x.fillStyle = col; x.font = s + 'px Tidemark'; x.fillText(t, X, Y); }; T(title, 22, 18, 44, '#ffd27a');
      L0.forEach(([name, sub, bi, types], i) => {
        run.area = areas[bi]; enterLevel(99 + bi, { area: AREAS[run.area], b: bi }); foes.length = 0; const r = L.boss || L.rooms.find(q => q.type === 'boss'), many = types.length > 1, big = types.length > 3; window.__r = r;
        L.seen.fill(1); buildLevel(); L.props = L.props.filter(q => q.room !== r); P.x = P.y = -4000; P.dead = true; parts.length = 0; Cam.shake = 0; gameT = 3.3;
        const z0 = Cam.zoom, t0 = types[0], ZL = { boss_ink: [2.5, 84], boss_ringer: [2.2, 100], boss_ore: [2.2, 100], boss_hale: [2.35, 96], boss_corvane: [2.15, 100], boss_isham: [2.45, 84], boss_merrow: [2.15, 96], boss_unwritten: [2.2, 122], boss_unwritten2: [1.85, 130], remnant_chrono: [2.5, 46], ghost_rider: [2.05, 66] }[t0]; Cam.zoom = ZL[0]; const lift = ZL[1]; Cam.x = r.px - lift; Cam.y = r.py - lift;
        const sa = syncActors; frameNo++;
        types.forEach((t, k) => {
          const q = new Rig(t), sp = big ? [(k % 3 - 1) * 100, k > 2 ? 84 : -84] : many ? [(k - 1) * 118, (k - 1) * 78] : [0, 0], X = r.px + (sp[1] * 1 + sp[0]) * 0.7071, Y = r.py + (sp[1] - sp[0]) * 0.7071;
          q.root.traverse(o => { o.renderOrder = 3; }); q.material(t === 'ghost_rider' ? Mat.tint('#8fdff0') : t.startsWith('remnant') ? Mat.tint('#d8d2e0') : Mat.std); q.place(X, Y, 0, t.includes('rider') || t === 'boss_hale' ? 0.42 : big ? 0.785 : t === 'boss_ringer' ? 0.45 : 0.62); q.pose({ walk: 0, move: 0, wind: t.includes('hale') || t.includes('rider') ? 0.25 : 0, strike: 0, t: 1.3 + k * 0.3, cast: 0.35, hold: t === 'boss_ringer' || t === 'boss_corvane' ? 0.15 : t.startsWith('remnant') ? 0.3 : 0.5 }); actorG.add(q.root); (window.__q = window.__q || []).push(q);
        });
        clearOverlay(); paintLights(); lg.globalCompositeOperation = 'lighter'; light(r.px + 90, r.py + 90, 420, '#ffe6c0', 0.75); light(r.px, r.py, 260, '#cfd8ff', 0.3);
        snapCam(() => { beginGround(); overlayT(); motes(gameT); draw3D(gameT); });
        x.drawImage(glCv, 24 + i * 816, 74, 800, 600); T(name, 24 + i * 816, 686, 40, '#f4efe4'); T(sub, 24 + i * 816, 730, 22, '#a89c86');
        for (const q of window.__q) actorG.remove(q.root); window.__q = []; Cam.zoom = z0;
      }); return c.toDataURL('image/png');
    }, s); fs.writeFileSync(s[0] + '.png', Buffer.from(u.split(',')[1], 'base64')); console.log(s[0]); }
  await b.close();
})();
