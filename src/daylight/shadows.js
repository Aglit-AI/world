// =============================================================================
// Aglitica: daylight/shadows.js
// The sun's and moon's shadow map, drawn in two layers. Scenery that stands still (ShadowMesh, ShadowInstances) is drawn into a kept map,
// again only when the light has turned or the view has moved a little. Everything that moves is drawn over a copy of it in every picture,
// so a figure and its shadow are always in step, on a slow computer too.
//   const s = keepShadows(renderer, scene, sun, camera size in metres, map size)
//   s.aim(dir, centre)     once per picture before drawing: where the light comes from (unit vector) and what it should cover
//   s.off                  [u, v]: how far the wanted centre lies from the middle of the map; the edge fade follows it
// =============================================================================
import * as THREE from 'three';

const STILL = 6;                         // layer of still casters. They are never drawn for the eye, so they leave layer 0
const SLACK = 2.5, AGAIN = 0.5;          // metres the view may drift, and seconds, before the still layer is drawn again
const TALL = 8;                          // metres: a shadow of something this tall may shift by one texel before the light is turned
const FAR_TURN = 0.35;                   // radians: a jump (sun to moon), not a turn

/** Marks casters that stand still. Called for every mesh when the scene is looked through. */
export function sort(o) { if (o.userData.lkShadow && o.layers.mask !== 1 << STILL) o.layers.set(STILL); }

export function keepShadows(renderer, scene, sun, box, size) {
  const gl = renderer.getContext(), still = { layers: new THREE.Layers() }, moving = { layers: new THREE.Layers() }, texel = box / size;
  still.layers.set(STILL);
  const dir = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), d = new THREE.Vector3(), m = new THREE.Matrix4(), ax = new THREE.Vector3(1, 0, 0), ay = new THREE.Vector3(0, 0, 1), az = new THREE.Vector3(0, 1, 0), zero = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), off = [0, 0], stats = { still: 0, pictures: 0 };
  let kept = null, dirty = true, placed = false, last = 0, map = null, draw = null;

  const frame = (t) => renderer.properties.get(t).__webglFramebuffer;
  function copy(from, to) {
    const was = renderer.getRenderTarget(), st = renderer.state; renderer.setRenderTarget(to); st.setScissorTest(false);
    st.bindFramebuffer(gl.READ_FRAMEBUFFER, frame(from)); gl.blitFramebuffer(0, 0, size, size, 0, 0, size, size, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    renderer.setRenderTarget(was);
  }
  function render(lights, sc, cam) {
    if (sc !== scene || !lights.includes(sun)) return draw.call(map, lights, sc, cam);
    if (!map.enabled || (map.autoUpdate === false && map.needsUpdate === false)) return undefined;
    const own = [sun]; stats.pictures++;
    if (dirty || !kept || !sun.shadow.map) {
      map.needsUpdate = true; draw.call(map, own, sc, still); stats.still++;
      if (!kept) { kept = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); kept.texture.name = 'look.sun.still'; const was = renderer.getRenderTarget(); renderer.setRenderTarget(kept); renderer.setRenderTarget(was); }
      copy(sun.shadow.map, kept); dirty = false;
    } else copy(kept, sun.shadow.map);
    const clear = renderer.clear; renderer.clear = () => {};                    // the movers go on top of what is there
    try { map.needsUpdate = true; draw.call(map, own, sc, moving); } finally { renderer.clear = clear; }
    return undefined;
  }
  /** three.js makes a new shadow map object when lost graphics come back. */
  function hook() { map = renderer.shadowMap; draw = map.render; map.render = render; }
  hook();

  return {
    off, stats, get dirty() { return dirty; }, again() { dirty = true; },
    aim(to, centre, seconds, distance) {
      const turn = to.angleTo(dir), low = Math.max(0.03, to.y * to.y);
      d.subVectors(centre, at);
      if (!placed || turn > texel * low / TALL || Math.abs(d.dot(ax)) > SLACK || Math.abs(d.dot(ay)) > SLACK || Math.abs(d.dot(az)) > 12) {
        const far = !placed || turn > FAR_TURN || d.length() > 200;
        if (turn > 1e-6 || far) {
          // the light turns about the spot the map is centred on, so the pattern of texels stays put there
          if (far) at.copy(centre); dir.copy(to); m.lookAt(dir, zero, up).extractBasis(ax, ay, az); d.subVectors(centre, at);
        }
        at.addScaledVector(ax, Math.round(d.dot(ax) / texel) * texel).addScaledVector(ay, Math.round(d.dot(ay) / texel) * texel).addScaledVector(az, d.dot(az));
        sun.target.position.copy(at); sun.position.copy(at).addScaledVector(dir, distance); placed = true; dirty = true; d.subVectors(centre, at);
      }
      if (Math.abs(seconds - last) > AGAIN) dirty = true; if (dirty) last = seconds;       // houses and trees come and go now and then
      off[0] = d.dot(ax) / box; off[1] = d.dot(ay) / box;
    },
    free() { if (kept) kept.dispose(); kept = null; dirty = true; },
    restored() { kept = null; dirty = true; hook(); },
    dispose() { map.render = draw; if (kept) kept.dispose(); },
  };
}
