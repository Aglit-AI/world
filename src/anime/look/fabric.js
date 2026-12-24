// A light wind load on the existing hair and cloth springs. The solver uses
// gravityDir * gravityPower in world space. Keep authored gravity intact even
// on rigs with gravityPower = 0, and let the joints handle lag and collisions.
const rest = new WeakMap();

// Remote copies have independent springs. Never copy a gust as their gravity.
export function springSettings(joint) {
  return rest.get(joint.settings) || joint.settings;
}

function collect(manager) {
  const parts = [];
  for (const j of manager.joints) {
    const s = j.settings;
    if (!s?.gravityDir || !(s.stiffness > 0)) continue;
    const base = { ...s, gravityDir: s.gravityDir.clone() };
    rest.set(s, base);
    // Soft long locks and hems can travel a little further than short bangs.
    // Limit the maximum displacement on especially soft or very stiff joints.
    const strength = Math.min(0.095, 0.115 * s.stiffness);
    parts.push({ s, base, strength });
  }
  return parts;
}

export function fabric(sk, p, dt, env, camera) {
  if ((p.windWait = (p.windWait || 0) - dt) > 0) return;
  const manager = sk.vrm.springBoneManager;
  if (!manager?.joints || p.fabric?.length === 0) return;
  const pos = sk.lastPos, far = camera && pos.distanceToSquared(camera.position) > 16 * 16;
  const active = !far && !env?.indoors && sk.group.visible && sk.vrm.near !== false;
  p.windWait = active ? 0.055 : 0.28;
  if (!active) {
    if (p.windOn) for (const { s, base } of p.fabric) {
      s.gravityDir.copy(base.gravityDir);
      s.gravityPower = base.gravityPower;
    }
    p.windOn = false;
    p.dragX = p.dragZ = 0;
    return;
  }
  const parts = p.fabric ||= collect(manager);
  const wx = env?.windX || 0, wz = env?.windZ || 0;
  const phase = p.clock * 2.5 + pos.x * 0.29 + pos.z * 0.17;
  const gust = (0.8 + 0.28 * Math.sin(phase) + 0.16 * Math.sin(phase * 2.36)) / Math.max(1, Math.hypot(wx, wz));
  // Sample travel at the wind cadence. Ease out after a stop and discard
  // teleports so a scene change can't whip the fringe across the face.
  const elapsed = p.clock - p.windTime;
  const dx = pos.x - p.windX, dz = pos.z - p.windZ;
  if (p.windOn && elapsed > 0 && elapsed < 0.25 && dx*dx + dz*dz < 6.25) {
    const scale = 0.85 / Math.max(6 * elapsed, Math.hypot(dx, dz));
    const follow = 1 - Math.exp(-10 * elapsed);
    p.dragX += (dx * scale - p.dragX) * follow;
    p.dragZ += (dz * scale - p.dragZ) * follow;
  } else {
    p.dragX = p.dragZ = 0;
  }
  p.windTime = p.clock;
  p.windX = pos.x; p.windZ = pos.z;
  const airX = wx * gust - p.dragX, airZ = wz * gust - p.dragZ;
  for (const { s, base, strength } of parts) {
    const dir = base.gravityDir, power = base.gravityPower;
    const x = dir.x * power + airX * strength;
    const y = dir.y * power, z = dir.z * power + airZ * strength;
    s.gravityPower = Math.sqrt(x*x + y*y + z*z);
    if (s.gravityPower > 0) s.gravityDir.set(x, y, z).multiplyScalar(1 / s.gravityPower);
  }
  p.windOn = true;
}
