/* =====================================================================
   8e. FACES: small live portraits, and the scene where a hero gets up
   ===================================================================== */
/** Whose model speaks for a name in the dialogue. */
const FACE_OF = { you: 'hero', You: 'hero', hessel: 'npc_hessel', wren: 'npc_wren', edrin: 'npc_edrin', Edrin: 'npc_edrin', pim: 'npc_pim', tobin: 'npc_tobin', osmer: 'boss_eye', 'King Osmer': 'boss_eye', Marrec: 'boss_bone', 'Mother Graft': 'boss_brood', 'The Six Clerks': 'boss_choir', Brannoc: 'boss_cinder', Ysolde: 'boss_moth', 'Aldous Quill': 'boss_quill', Halloran: 'boss_door' };
const faceOf = who => { const f = FACE_OF[who]; return f === 'hero' ? lookOf(Save.d.cls) : f || null; };
const faceRigs = {}, faceCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
/** Bounds of a posed model: [centre, size]. */
function boundsOf(o) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], v = new THREE.Vector3(); o.traverse(m => { const q = m.geometry && m.geometry.attributes.position; if (q) for (let i = 0; i < q.count; i += 2) { v.set(q.getX(i), q.getY(i), q.getZ(i)).applyMatrix4(m.matrixWorld); [v.x, v.y, v.z].forEach((n, k) => { lo[k] = Math.min(lo[k], n); hi[k] = Math.max(hi[k], n); }); } });
  return [new THREE.Vector3(...lo.map((n, k) => (n + hi[k]) / 2)), new THREE.Vector3(...lo.map((n, k) => hi[k] - n))];
}
/** Set up a model once and work out how to frame it: people by the head, everything else whole. */
function faceRig(k, whole) {
  const key = k + (whole ? '+' : ''); let f = faceRigs[key]; if (f) return f; const r = new Rig(k), man = !whole && r.kind === 'human' && r.j.head; r.material(Mat.std); r.root.position.set(0, 0, 0); r.root.rotation.y = -0.24; r.pose({ walk: 0, move: 0, wind: 0, strike: 0, t: 0, hold: 0.3 }); r.root.updateMatrixWorld(true);
  const [c, s] = boundsOf(man ? r.j.head : r.root); let half;
  if (man) { const size = r.tilt.scale.y; c.setFromMatrixPosition(r.j.head.matrixWorld); half = clamp(Math.max(s.y, s.x) * 0.62, size * 9, size * 13.5); c.y += half * 0.12; }
  else { half = Math.max(s.y * 0.56, Math.hypot(s.x, s.z) * 0.42); if (r.kind !== 'prop' && !whole) { half *= 0.78; c.y += s.y * 0.1; } }
  return faceRigs[key] = { r, c, half, man };
}
/** Draw every portrait on the open menu. Each is rendered into a corner of the GL canvas and copied out. */
function drawFaces(t) {
  if (!gl) return; const list = uiEl.querySelectorAll('canvas[data-face]'); if (!list.length) return; const step = Math.floor(t * 10);
  list.forEach((cv2, n) => {
    if (cv2.step === step || (cv2.step !== undefined && list.length > 3 && (step + n) % 6)) return; cv2.step = step; const k = cv2.dataset.face, whole = !!cv2.dataset.whole, f = faceRig(k, whole), r = f.r;
    pScene.add(r.root); r.pose({ walk: 0, move: 0, wind: 0, strike: 0, t: t + n, hold: 0.3, cast: 0 }); if (r.kind === 'prop') r.root.rotation.y = -0.6; if (whole) r.root.rotation.y = -0.1 + Math.sin(t * 0.5) * 0.35; if (f.man) r.j.head.rotation.y += Math.sin(t * 0.7 + n) * 0.16;
    faceCam.position.set(f.c.x + 200, f.c.y + (f.man ? 34 : 90), f.c.z + 120); faceCam.lookAt(f.c); faceCam.left = faceCam.bottom = -f.half; faceCam.right = faceCam.top = f.half; faceCam.updateProjectionMatrix();
    const px = PIX(), w = Math.min(px ? cv2.width / 2 : cv2.width, LW, LH); U.lmOn.value = 0; gl.setRenderTarget(null); gl.setViewport(0, 0, w, w); gl.setClearColor('#000000', 0);
    if (px) { postRT.viewport.set(0, 0, w, w); gl.setRenderTarget(postRT); gl.clear(); gl.render(pScene, faceCam); gl.setRenderTarget(null); gl.clear(); gl.setViewport(0, 0, LW, LH); postMat.uniforms.fxOn.value = 0; gl.render(postScene, postCam); postMat.uniforms.fxOn.value = 1; postRT.viewport.set(0, 0, LW, LH); } else { gl.clear(); gl.render(pScene, faceCam); }
    const x = cv2.getContext('2d'), S = cv2.width, C = CLASSES[k.split('.')[0]], col = C ? C.col : /^boss|eye/.test(k) ? '#a04a3a' : '#8c7c62', bg = x.createRadialGradient(S * 0.62, S * 0.36, S * 0.05, S / 2, S / 2, S * 0.78); bg.addColorStop(0, rgba(col, 0.55)); bg.addColorStop(0.55, rgba(col, 0.16)); bg.addColorStop(1, 'rgba(8,7,6,1)');
    if (whole) x.clearRect(0, 0, S, S); else { x.fillStyle = '#14110d'; x.fillRect(0, 0, S, S); x.fillStyle = bg; x.fillRect(0, 0, S, S); } x.imageSmoothingEnabled = !px; x.drawImage(glCv, 0, glCv.height - w, w, w, 0, 0, S, S); pScene.remove(r.root);
  });
}

/* ---------- Who gets up: seven graves round a fire. The chosen hero rises, the rest lie where they fell. ---------- */
const Wake = { up: {}, at: {}, t: 0, x: null, y: null, hit: 0 };
const GRAVES = { bell: [-200, 78, 0.95], chrono: [-158, -20, 0.9], warden: [-88, -84, 0.84], cutter: [0, -112, 0.78], scriv: [88, -84, 0.72], blight: [158, -20, 0.66], lamp: [200, 78, 0.6] };
function drawWake(t, r, zoom) {
  const dt = clamp(t - Wake.t, 0, 0.1), cls = Save.d.cls, tall = H > W, spotAt = k => { const [sx, d] = GRAVES[k]; return { x: r.px + (d + sx) / 1.6, y: r.py + (d - sx) / 1.6 }; }; Wake.t = t;
  const s = spotAt(cls), z = Cam.zoom = zoom * (tall ? 1.7 : H < 500 ? 1.75 : 1.85), drop = H * (tall ? 0.2 : 0.17) / z / R2, tx = s.x * 0.86 + r.px * 0.14 + drop, ty = s.y * 0.86 + r.py * 0.14 + drop, e = 1 - Math.exp(-dt * 5);
  if (Wake.x === null) { Wake.x = tx; Wake.y = ty; } Wake.x += (tx - Wake.x) * e; Wake.y += (ty - Wake.y) * e; Cam.x = Wake.x; Cam.y = Wake.y;
  const f = 1 + Math.sin(t * 11) * 0.03 + Math.sin(t * 27) * 0.02; beginLights('#1b1d26'); light(r.px, r.py, 330 * f, '#ffb45e', 0.95); light(r.px, r.py, 170 * f, '#fff0d8', 0.7); torchLights(t); rigFor(menuKeys.fire, 'brazier').place(r.px, r.py, 0, 0);
  for (const k in GRAVES) {
    const p = spotAt(k), on = k === cls, u = Wake.up[k] = clamp((Wake.up[k] === undefined ? +on : Wake.up[k]) + (on ? dt * 1.7 : -dt * 2.4), 0, 1), q = ease(u), rig = rigFor(menuKeys[k], lookOf(k)), C = CLASSES[k], hs = rig.def.dim.hip * rig.def.scale, out = 1 - q;
    if (u > 0) { light(p.x, p.y, 210, C.col, 0.75 * q); light(p.x, p.y, 120, '#fff4e0', 0.5 * q); } if (on && u >= 1 && Wake.last !== k) { Wake.last = k; Wake.hit = t; }
    const flour = on ? clamp(1 - (t - Wake.hit) * 1.5, 0, 1) : 0; rig.material(out > 0.85 ? Mat.dead : Mat.std); rig.place(p.x, p.y, 0, lerp(2.4 + GRAVES[k][2], 0.785 + Math.sin(t * 0.6) * 0.1, q)); rig.pose({ walk: 0, move: out * 0.4, wind: flour > 0.6 ? 0.8 : 0, strike: flour > 0 && flour <= 0.6 ? flour * 1.6 : 0, t: t + p.x, cast: k === 'blight' ? 0.3 : 0, hold: 0.45 });
    rig.tilt.rotation.z = 1.46 * out; rig.tilt.position.set(hs * out, 7 * rig.def.scale * out, 0); const g0 = menuKeys['g' + k] || (menuKeys['g' + k] = {}), st = rigFor(g0, 'epi'); st.place(p.x - 34, p.y - 34, 0, Math.PI / 4);
    Wake.at[k] = [W / 2 + (IX(p.x, p.y) - IX(Cam.x, Cam.y)) * z, H / 2 + (IY(p.x, p.y, 26) - IY(Cam.x, Cam.y)) * z];
    if (on && u < 1 && chance(0.4)) burst(p.x, p.y, C.col, 1, 60, 3, 0.8, -60);
  }
}
/** Clicking a figure chooses it. */
function wakeClick(e) { if (e.target.closest('button,.plate')) return; const [x, y] = Frame.at(e.clientX, e.clientY); let b = null, bd = 95 * Math.max(1, H / 600); for (const k in Wake.at) { const d = hypot(Wake.at[k][0] - x, Wake.at[k][1] - y); if (d < bd) { bd = d; b = k; } } if (b && b !== Save.d.cls) ACT.cls(b); }
