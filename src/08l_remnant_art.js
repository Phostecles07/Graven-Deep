/* =====================================================================
   8l. REMNANT ART: the hero who fell, in the same clothes, with plaster where the face was
   ===================================================================== */
for (const k in CLASSES) MODEL['remnant_' + k] = () => { const m = MODEL[k](), part = n => m.joints.find(j => j.name === n).parts; part('head').push(mask(4.2, 4.2, 5, '#ff4a5e', 0.5)); part('body').push(tatter(10, 2, 22, '#24212e', 10)); return m; };
