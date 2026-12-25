/* =====================================================================
   8x. BASES IN THE WORLD: the staff's ruled line, the lantern's cone, and gear for the new places on the ground
   ===================================================================== */
ZONE.ruled = z => { for (const e of foes) if (awake(e) && segDist(e.x, e.y, z.x1, z.y1, z.x2, z.y2) < BASE.staff.w + e.r) e.ruled = gameT + 0.1; };
ZDRAW.ruled = z => {
  const a = Math.min(1, z.t * 2), k = Math.min(1, z.age * 7), x = lerp(z.x1, z.x2, k), y = lerp(z.y1, z.y2, k), n = Math.floor(z.r * 2 * k / 26), d = z.r * 2 || 1, ux = (z.x2 - z.x1) / d, uy = (z.y2 - z.y1) / d;
  line([z.x1, z.y1, x, y], rgba('#7fc6ff', 0.14 * a), BASE.staff.w * 2); line([z.x1, z.y1, x, y], rgba('#d9ecff', 0.85 * a), 2.5); for (let i = 0; i <= n; i++) { const X = z.x1 + ux * i * 26, Y = z.y1 + uy * i * 26, h = i % 4 ? 7 : 15; line([X - uy * h, Y + ux * h, X + uy * h, Y - ux * h], rgba('#a9d6ff', 0.8 * a), 2); }
};
ZCOL.ruled = '#7fc6ff';
/** The Glass Lantern's cone. Gloom and dim maps do not shorten it. */
function lightCone() {
  if (!holds('lantern') || P.dead) return; const B = BASE.lantern, r = 620 * B.r, n = 14, p = [P.x, P.y]; for (let i = 0; i <= n; i++) { const a = P.aim + lerp(-B.half, B.half, i / n), d = Math.min(r, rayDist(P.x, P.y, a, r) + 30); p.push(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d); }
  polyLight(p, P.x, P.y, r, '#ffe2a8', 0.75);
}
Object.assign(MODEL, {
  glovesI: () => prop(mirror(s => [slab([0, 5, s * 6], [8, 8, 7], LEATH, 0.5), limb([3, 9, s * 6], [5, 15, s * 6], 3, 2.4, LEATH, 0.5, 7), limb([-3, 9, s * 6], [-7, 12, s * 6], 1.6, 1.3, LEATH, 0.5, 6), limb([0, 0, s * 6], [0, 2, s * 6], 5, 5, IRON, 0.8, 8)])),
  bootsI: () => prop(mirror(s => [limb([-3, 3, s * 5], [-3, 14, s * 5], 3.4, 4, LEATH, 0.5, 8), slab([2, 2, s * 5], [12, 4, 6.4], LEATH, 0.5), limb([-3, 12, s * 5], [-3, 14, s * 5], 4.4, 4.4, IRON, 0.8, 8)])),
  offhandI: () => prop(limb([0, 0, 0], [0, 2, 0], 6, 6, GOLD, 0.8, 8), ball([0, 8, 0], [4, 6, 4], '#ffe0a0', 1.8), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(p => limb([p[0] * 4, 2, p[1] * 4], [p[0] * 4, 14, p[1] * 4], 0.7, 0.7, GOLD, 0.8, 4)), limb([0, 14, 0], [0, 18, 0], 6, 1, GOLD, 0.8, 8))
});
