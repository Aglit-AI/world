// Movement team (TEAMS.md): the follow camera's boom, kept out of walls.
// Pure helpers: the world and ground height come in as arguments, so node can test them.

export const BOOM = {
  step: 0.4,      // metres between probes along the boom
  probe: 0.22,    // probe radius: wider than half a step, so even a paper-thin wall is caught
  from: 0.5,      // first probe, just behind the hero
  margin: 0.35,   // how far in front of a wall the camera stops
  min: 0.6,       // the camera never comes closer than this
  big: 0.9,       // a push this long is a wall or boulder whichever way it points
  across: 0.25,   // a push this much along the boom (either way) means it crossed a solid; sideways is a post beside it
  over: 3.8,      // a probe this high above the ground is over walls; only a roof can block it
  hold: 0.3,      // seconds to stay pulled in before easing back out, so fences of posts do not pump
  out: 5,         // ease-out rate
};

const _p = { x: 0, z: 0, hit: false };

/**
 * Distance along the boom (from ox,oy,oz going dx,dy,dz) at which the camera must stop, or `dist`.
 * Walls and boulders block; a post or trunk off to one side only nudges the probe sideways and is ignored.
 */
export function boomClear(world, heightAt, ox, oy, oz, dx, dy, dz, dist) {
  if (!world || !world.resolveCircle) return dist;
  const hl = Math.hypot(dx, dz) || 1, hx = dx / hl, hz = dz / hl;
  for (let t = BOOM.from; t <= dist + 1e-6; t += BOOM.step) {
    const x = ox + dx * t, z = oz + dz * t, y = oy + dy * t;
    if (y - heightAt(x, z) > BOOM.over && !(world.builtAt && world.builtAt(x, z, y))) continue;       // over the trees; walls and roofs have their own height (climb/)
    _p.x = x; _p.z = z; _p.hit = false;
    world.resolveCircle(x, z, BOOM.probe, _p, y);
    if (!_p.hit) continue;
    const px = _p.x - x, pz = _p.z - z, len = Math.hypot(px, pz);
    const along = len > 1e-4 ? (px * hx + pz * hz) / len : 0;
    if (len > BOOM.big || along < -BOOM.across) return stopAt(t);     // ran into the near face
    if (along > BOOM.across) return stopAt(t - BOOM.probe);            // inside a thin wall, thrown out its far side
  }
  return dist;
}
const stopAt = (t) => Math.max(BOOM.min, t - BOOM.margin);

/** Snap in at once, wait a moment, then ease back out. `s` keeps { dist, holdT }. Returns the new distance. */
export function boomEase(s, want, dt) {
  if (want < s.dist - 1e-3) { s.dist = want; s.holdT = BOOM.hold; return s.dist; }
  s.holdT = (s.holdT || 0) - dt;
  if (s.holdT > 0) return s.dist;
  s.dist += (want - s.dist) * (1 - Math.exp(-BOOM.out * dt));
  return s.dist;
}
