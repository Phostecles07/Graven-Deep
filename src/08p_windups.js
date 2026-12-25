/* =====================================================================
   8p. WIND-UPS: how each foe's body says what is coming. Every shape is different on its own, because in a Silence Zone the
   bright outlines are gone. Joints: arms hang down at 0 and point forward at 1.57; the body leans forward below 0.
   ===================================================================== */
const WINDS = {
  // Drops on all fours, arms swept back, about to spring
  ghoul(j, w) { j.body.position.y -= 7 * w; j.body.rotation.y *= 1 - w; j.body.rotation.z = lerp(j.body.rotation.z, -0.95, w); j.head.rotation.z += 0.8 * w; j.armR.rotation.set(-0.5 * w, 0, lerp(j.armR.rotation.z, -1.5, w)); j.armL.rotation.set(0.5 * w, 0, lerp(j.armL.rotation.z, -1.5, w)); j.foreR.rotation.z = j.foreL.rotation.z = 0.15; j.legR.rotation.z = lerp(j.legR.rotation.z, 1.1, w); j.legL.rotation.z = lerp(j.legL.rotation.z, -0.5, w); j.shinR.rotation.z = lerp(j.shinR.rotation.z, -1.5, w); j.shinL.rotation.z = lerp(j.shinL.rotation.z, -1, w); },
  // Rears up on its back legs
  mite(j, w) { j.body.rotation.z += w; j.body.position.y += 13 * w; j.body.scale.setScalar(1 + 0.2 * w); for (const k of ['leg0', 'leg1', 'leg2', 'leg3']) if (j[k]) j[k].rotation.x += (k === 'leg0' || k === 'leg2' ? -1 : 1) * 0.7 * w; },
  // Stands tall and side-on, bow arm out, string at the ear
  archer(j, w) { j.body.position.y += 2 * w; j.body.rotation.y = 0.9 * w; j.body.rotation.z += 0.12 * w; j.head.rotation.y = -0.8 * w; },
  // Both arms and the slab straight up
  brute(j, w) { j.body.rotation.y *= 1 - w; j.body.rotation.z += 0.3 * w; j.body.position.y += 3 * w; j.armR.rotation.set(-0.1, 0, lerp(j.armR.rotation.z, 2.75, w)); j.armL.rotation.set(0.1, 0, lerp(j.armL.rotation.z, 2.75, w)); j.foreR.rotation.z = lerp(j.foreR.rotation.z, 0.2, w); j.foreL.rotation.z = lerp(j.foreL.rotation.z, 0.2, w); },
  // Leaves the ground with its arms wide, and the pages fly out
  cultist(j, w) { j.body.position.y += 13 * w; j.body.rotation.y *= 1 - w; j.armR.rotation.set(-1.45 * w, 0, 0.2); j.armL.rotation.set(1.45 * w, 0, 0.2); j.foreR.rotation.z = j.foreL.rotation.z = 0.2; j.orbit.scale.setScalar(1 + 0.75 * w); },
  // Swells to half its size again, limbs pushed out
  bloat(j, w) { j.body.scale.multiplyScalar(1 + 0.3 * w); j.armR.rotation.set(-1.3 * w, 0, 0.3); j.armL.rotation.set(1.3 * w, 0, 0.3); j.head.rotation.z += 0.5 * w; },
  // Swings the door wide open and draws the spear back past the hip
  shield(j, w) { j.body.position.y -= 3 * w; j.body.rotation.y = 0.75 * w; j.head.rotation.y = -0.7 * w; j.armL.rotation.set(lerp(j.armL.rotation.x, 1.15, w), 0, lerp(j.armL.rotation.z, 0.5, w)); j.armR.rotation.set(-0.35, 0, lerp(j.armR.rotation.z, -1.05, w)); j.foreR.rotation.z = lerp(j.foreR.rotation.z, 1.15, w); if (j.legR) { j.legR.rotation.z = lerp(j.legR.rotation.z, -0.7, w); j.legL.rotation.z = lerp(j.legL.rotation.z, 0.7, w); } },
  // The stem leans back and the flower opens to twice its size
  pod(j, w) { j.stalk.rotation.z += 0.45 * w; j.eye.rotation.z = -0.5 * w; j.eye.scale.setScalar(1 + 0.85 * w); },
  // Rises, long, with both arms reaching at you
  wraith(j, w) { j.body.position.y += 11 * w; j.body.rotation.y *= 1 - w; j.body.rotation.z += 0.3 * w; j.body.scale.set(1 - 0.12 * w, 1 + 0.22 * w, 1 - 0.12 * w); j.armR.rotation.set(-0.12, 0, lerp(j.armR.rotation.z, 1.5, w)); j.armL.rotation.set(0.12, 0, lerp(j.armL.rotation.z, 1.5, w)); j.foreR.rotation.z = j.foreL.rotation.z = lerp(0.6, 0.05, w); },
  // Bows its head and holds the bell out high to one side
  necro(j, w) { j.body.rotation.y *= 1 - w; j.body.rotation.z -= 0.45 * w; j.head.rotation.z -= 0.4 * w; j.armR.rotation.set(-0.9 * w, 0, lerp(j.armR.rotation.z, 2, w)); j.armL.rotation.set(0.9 * w, 0, lerp(j.armL.rotation.z, 2, w)); j.foreR.rotation.z = lerp(j.foreR.rotation.z, 0.3, w); j.foreL.rotation.z = 0.3; if (j.bell) j.bell.rotation.z = -1.6 * w + (1 - w) * j.bell.rotation.z; }
};
