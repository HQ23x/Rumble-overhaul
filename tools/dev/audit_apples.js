// Dev audit (not shipped): for every LVX level, classify each pickup.
//   eval(await (await fetch('/overhaul/tools/dev/audit_apples.js')).text()); await __auditApples(['1-1',...])
// ok      = within 1.6 m (xz) of a walkable zone and 0..4.2 m above its top
// pastGoal= closer to the route after the goal than before it, or beyond the goal gate
// stray   = not near any walkable zone (floating in the air / inside props)
window.__auditApples = async function (keys) {
  const out = {};
  keys = keys || Object.keys(LVX.defs).sort();
  for (const k of keys) {
    const i = LEVELS.findIndex(l => l.name.startsWith(k)); if (i < 0) continue;
    Game.start(i); await new Promise(r => setTimeout(r, 1800));
    const Z = LVX.zones, R = LVX.route, g = World.goal, gx = g.mesh ? g.mesh.position.x : 0, gz = g.z;
    const res = { total: 0, ok: 0, pastGoal: 0, stray: 0, relic: 0, mystery: 0, strayAt: [], pastAt: [] };
    // goal direction: from the second-to-last waypoint to the goal
    const a = R[Math.max(0, R.length - 3)], b = R[R.length - 1];
    const v = (w, f) => typeof w[f] === 'function' ? w[f]() : w[f];
    const dx = v(b, 'x') - v(a, 'x'), dz = v(b, 'z') - v(a, 'z'), dl = Math.hypot(dx, dz) || 1;
    for (const c of World.collectibles) {
      const p = c.mesh ? c.mesh.position : c.pos; if (!p) continue;
      if (c.kind === 'relic') { res.relic++; continue; }
      res.total++;
      const near = Z.some(z => p.x > z.x0 - 1.6 && p.x < z.x1 + 1.6 && p.z > z.z0 - 1.6 && p.z < z.z1 + 1.6 && p.y > z.y - .5 && p.y < z.y + 4.2);
      const past = ((p.x - gx) * dx + (p.z - gz) * dz) / dl > 1.5 && Math.hypot(p.x - gx, p.z - gz) < 30;
      if (past) { res.pastGoal++; res.pastAt.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]); }
      else if (!near) { res.stray++; if (res.strayAt.length < 8) res.strayAt.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]); }
      else res.ok++;
    }
    res.mystery = World.crates.filter(c => c.type === 'mystery').length;
    res.totalLumens = Game.totalLumens;
    out[k] = res;
  }
  return out;
};
