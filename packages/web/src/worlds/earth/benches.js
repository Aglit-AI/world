import { G, C, clamp, heightAt } from '../../core.js';

// The same backless 2.78 m kit bench is merged into villages and instanced
// on streets. Keep just its seating line, keyed to the owning mesh batch.
const seats = new Map();
function removeBatch({ target }) {
  seats.delete(target.id);
  target.removeEventListener('removed', removeBatch);
}
export function addBench(owner, matrix, origin, room = null) {
  if (!seats.has(owner.id)) {
    seats.set(owner.id, []);
    owner.addEventListener('removed', removeBatch);
  }
  const e = matrix.elements, scale = Math.hypot(e[0], e[2]);
  seats.get(owner.id).push({
    x: e[12] + (origin?.x || 0), y: e[13] + (origin?.y || 0), z: e[14] + (origin?.z || 0),
    h: .52 * e[5], yaw: Math.atan2(-e[2], e[0]), c: e[0] / scale, s: -e[2] / scale,
    half: Math.max(0, 1.39 * scale - .29), owner: owner.id, room,
  });
}

let nearest;
const sit = { id: 'bench-sit', kind: 'seat', prompt: 'Sit', label: 'Bench', radius: .4, enabled: true, use };
const up = { id: 'bench-up', kind: 'seat', prompt: 'Stand up', label: '', enabled: true, use: stand };
function canSit(p) {
  return p.state === 'ground' && p.grounded && !p.seat && !p.deck && !p.action && !p.climb?.on;
}
function along(b, p) { return clamp((p.x - b.x) * b.c - (p.z - b.z) * b.s, -b.half, b.half); }
// Called at the same 5 Hz as pickup/NPC proximity. A streamed tile may
// replace the seat while occupied, so reattach at the same physical spot.
export function nearbyBench() {
  nearest = null;
  const player = G.player, p = player.pos, seat = player.seat?.bench && player.seat;
  if (!seat && !canSit(player)) return;
  let best = 2.1 ** 2;
  for (const batch of seats.values()) for (const b of batch) {
    if (Math.abs(p.x - b.x) > 4 || Math.abs(p.z - b.z) > 4 || Math.abs(p.y - b.y) > 1.05) continue;
    // Room access is a predicate. Check it only for nearby seat candidates.
    if (b.room && !b.room.inside) continue;
    const t = along(b, p), x = b.x + b.c * t, z = b.z - b.s * t;
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d >= best || (b.room && d > 1.55 ** 2)) continue;
    sit.label = b.room ? '' : 'Bench';
    best = d; nearest = b;
    sit.x = x; sit.z = z; sit.y = b.y;
  }
  if (seat) {
    if (best < .2 ** 2) { seat.y = nearest.y; seat.bench = nearest; }
    else if (!seats.has(seat.bench.owner)) stand();
  }
}
export function benchPrompt() {
  const p = G.player;
  if (p.seat?.bench) return up;
  if (!nearest || (nearest.room && !nearest.room.inside) || !canSit(p) || !seats.has(nearest.owner) || Math.abs(p.pos.y - nearest.y) > 1.05) return null;
  return (p.pos.x - sit.x) ** 2 + (p.pos.z - sit.z) ** 2 <= 2.1 ** 2 ? sit : null;
}
function use() {
  if (benchPrompt() !== sit) return false;
  const p = G.player, b = nearest, t = along(b, p.pos);
  if (p.ride) G.sys.mount.dismount();
  p.seat = {
    x: b.x + b.c * t, z: b.z - b.s * t, y: b.y, yaw: b.yaw, h: b.h, t: 0,
    back: { x: p.pos.x, y: p.pos.y, z: p.pos.z }, bench: b,
  };
  return true;
}
export function stand() {
  const p = G.player, q = p.seat;
  if (!q?.bench) return false;
  p.seat = null;
  // Indoor chairs can be boxed in by tables. Use the actual approach
  // instead of stepping through the back of the seat into another row.
  if (q.bench.room) { Object.assign(p.pos, q.back); return true; }
  // Leave a full step of clearance, including for wide creature avatars.
  // Preserve the camera and momentum instead of teleporting the character.
  const radius = p.shape?.r || C.HERO_RADIUS;
  for (const side of [1, -1]) {
    const step = side * (.55 + radius);
    const x = q.x + q.bench.s * step, z = q.z + q.bench.c * step, y = heightAt(x, z);
    if (Math.abs(q.y - y) > .6 || G.sys.world.resolveCircle(x, z, radius, {}).hit) continue;
    Object.assign(p.pos, { x, y, z });
    return true;
  }
  Object.assign(p.pos, q.back);
  return true;
}
