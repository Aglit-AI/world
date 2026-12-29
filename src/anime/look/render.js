// =============================================================================
// Lumenreach — look/render.js
// createLook(): the one sun, the one air, the fitted shadow and the post chain of ART.md (sections 2, 7, 8, 9).
//   scene -> HalfFloat (MSAA 4x on high) -> half-res bloom -> composite (bloom, exposure, lkTone, sRGB, lkGrade, dither)
//         -> FXAA only when MSAA is off
// Every number comes from palette.js. Needs three r160 only; no postprocessing package.
// Call createLook BEFORE anything renders: it patches three's shader chunks (hooks.js) and those are read at first compile.
// =============================================================================
import * as THREE from 'three';
import { streamLighting } from './streamLighting.js';
import { AIR, HERO, POST, QUALITY, REGIONS, REGION_IDS, SHADOW, WEATHER_LOOK, GRASS, GLSL, PACK, lin, luma, mix3, timeAt, writePack, writeView } from './palette.js';
import { installLook } from './hooks.js';
import { onRestored } from '../../daylight/restored.js';
import { compactGraphics } from '../../quality/index.js';
import { keepShadows, sort } from '../../daylight/shadows.js';   // still scenery and moving figures in one shadow map

const ease = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);
const LOW_GPU = /Intel|UHD|Iris|Radeon Graphics|Mali|Adreno|SwiftShader/i;
/** Any colour the lab is likely to pass -> linear [r,g,b]. Arrays are taken as already linear. */
const toLin = (c) => (Array.isArray(c) ? c.slice(0, 3) : new THREE.Color(c).toArray());

// ---------- full-screen shaders ----------
const VERT = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4( position.xy, 0., 1. ); }';
const f1 = (n) => { const s = String(+n); return /[.e]/.test(s) ? s : s + '.0'; };
const B = POST.bloom;
const FRAG = {
  // half-res bright pass: four bilinear taps, each thresholded on its own so a one-pixel glint keeps its colour
  bright: `uniform sampler2D t; uniform vec2 px; varying vec2 v;
    vec3 k( vec2 o ){ vec3 c = textureLod( t, v + o * px, 0. ).rgb; float m = max( c.r, max( c.g, c.b ) );
      if ( ! ( m > ${f1(B.threshold - B.knee)} ) ) return vec3( 0. );                       // also swallows NaN
      c *= min( 1., ${f1(B.clamp)} / m ); m = min( m, ${f1(B.clamp)} );
      float s = clamp( m - ${f1(B.threshold - B.knee)}, 0., ${f1(B.knee * 2)} ); s = s * s / ${f1(B.knee * 4)};
      return max( c, 0. ) * ( max( s, m - ${f1(B.threshold)} ) / m ); }
    void main(){ gl_FragColor = vec4( .25 * ( k( vec2( -1., -1. ) ) + k( vec2( 1., -1. ) ) + k( vec2( -1., 1. ) ) + k( vec2( 1., 1. ) ) ), 1. ); }`,
  down: `uniform sampler2D t; uniform vec2 px; varying vec2 v;
    vec3 s( vec2 o ){ return textureLod( t, v + o * px, 0. ).rgb; }
    void main(){ gl_FragColor = vec4( s( vec2( 0. ) ) * .5 + .125 * ( s( vec2( -1., -1. ) ) + s( vec2( 1., -1. ) ) + s( vec2( -1., 1. ) ) + s( vec2( 1., 1. ) ) ), 1. ); }`,
  // this level * its weight + a tent of the level below. Written to its own target: no additive blending
  up: `uniform sampler2D t, tLow; uniform vec2 px; uniform vec2 w; varying vec2 v;
    vec3 s( vec2 o ){ return textureLod( tLow, v + o * px, 0. ).rgb; }
    void main(){ vec3 c = ( s( vec2( -1., 0. ) ) + s( vec2( 1., 0. ) ) + s( vec2( 0., -1. ) ) + s( vec2( 0., 1. ) )
        + 2. * ( s( vec2( -.5, -.5 ) ) + s( vec2( .5, -.5 ) ) + s( vec2( -.5, .5 ) ) + s( vec2( .5, .5 ) ) ) ) / 12.;
      gl_FragColor = vec4( textureLod( t, v, 0. ).rgb * w.x + c * w.y, 1. ); }`,
  composite: `${GLSL.post}
    uniform sampler2D t, tBloom; uniform vec4 uG; uniform vec3 uB; varying vec2 v;      // uG exposure, sat, vignette, grade on | uB bloom, scene, luma in alpha (for FXAA)
    void main(){ vec3 c = ( textureLod( t, v, 0. ).rgb * uB.y + textureLod( tBloom, v, 0. ).rgb * uB.x ) * uG.x;
      c = lkToSRGB( lkTone( max( c, 0. ) ) ); if ( uG.w > .5 ) c = lkGrade( c, v, uG.y, uG.z );
      c += ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) - .5 ) * ${f1(POST.dither)};
      gl_FragColor = vec4( c, mix( 1., dot( c, vec3( .299, .587, .114 ) ), uB.z ) ); }`,
  // edge-walking FXAA on the finished sRGB image; luma arrives in alpha. Flat pixels leave after five taps
  fxaa: `uniform sampler2D t; uniform vec2 px; varying vec2 v;
    float L( vec2 p ){ return textureLod( t, p, 0. ).a; }
    float O( float x, float y ){ return textureLod( t, v + vec2( x, y ) * px, 0. ).a; }
    void main(){
      vec4 c = textureLod( t, v, 0. ); float m = c.a, n = O( 0., 1. ), s = O( 0., -1. ), e = O( 1., 0. ), w = O( -1., 0. );
      float hi = max( m, max( max( n, s ), max( e, w ) ) ), r = hi - min( m, min( min( n, s ), min( e, w ) ) );
      // Recover small details on scaled frames with the four existing luma samples.
      float detail=clamp(m-.25*(n+s+e+w),-.035,.035);
      gl_FragColor = vec4( c.rgb + .38*detail, 1. ); if ( r < max( .04, hi * .125 ) ) return;
      float ne = O( 1., 1. ), nw = O( -1., 1. ), se = O( 1., -1. ), sw = O( -1., -1. );
      bool h = abs( nw + sw - 2. * w ) + 2. * abs( n + s - 2. * m ) + abs( ne + se - 2. * e ) >= abs( nw + ne - 2. * n ) + 2. * abs( w + e - 2. * m ) + abs( sw + se - 2. * s );
      float a = h ? s : w, b = h ? n : e, ga = abs( a - m ), gb = abs( b - m ), g = max( ga, gb ) * .25, edge = .5 * ( m + ( ga >= gb ? a : b ) );
      vec2 across = ( h ? vec2( 0., px.y ) : vec2( px.x, 0. ) ) * ( ga >= gb ? -1. : 1. ), along = h ? vec2( px.x, 0. ) : vec2( 0., px.y );
      vec2 p = v + across * .5, p0 = p - along, p1 = p + along; float d0 = L( p0 ) - edge, d1 = L( p1 ) - edge, st = 1.5;
      for ( int i = 0; i < 5; i ++ ){ bool f0 = abs( d0 ) >= g, f1 = abs( d1 ) >= g; if ( f0 && f1 ) break;
        if ( ! f0 ){ p0 -= along * st; d0 = L( p0 ) - edge; } if ( ! f1 ){ p1 += along * st; d1 = L( p1 ) - edge; } st = i < 2 ? 2. : 4.; }
      float l0 = h ? v.x - p0.x : v.y - p0.y, l1 = h ? p1.x - v.x : p1.y - v.y; bool near0 = l0 < l1;
      float o = ( ( near0 ? d0 : d1 ) < 0. ) != ( m - edge < 0. ) ? .5 - min( l0, l1 ) / ( l0 + l1 ) : 0.;
      float q = clamp( abs( ( 2. * ( n + s + e + w ) + ne + nw + se + sw ) / 12. - m ) / r, 0., 1. ); q = q * q * ( 3. - 2. * q );
      gl_FragColor = vec4( textureLod( t, v + across * max( o, q * q * .6 ), 0. ).rgb, 1. ); }`,
};

/** See ART.md section 9. Extra options: adaptive (true) lets the quality steps run; wind {x, z}. */
export function createLook(renderer, scene, camera, { streamed = false, quality = 'auto', hour = 12, region = 'meadow', weather = 'clear', azOffset = 0, adaptive = true, wind = { x: 0.8, z: 0.6, k: 1 } } = {}) {
  const gl = renderer.getContext();
  const autoTier = () => { const x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return LOW_GPU.test(n.replace(/\((TM|R|C)\)/gi, '').replace(/\s+/g, ' ')) ? 'low' : 'high'; };
  let tier = QUALITY[quality] ? quality : autoTier(), Q = QUALITY[tier];
  installLook({ shadowTaps: Q.shadowTaps });                       // the tap count is compiled in: a later quality() call cannot change it

  // ---------- renderer and lights ----------
  const old = { tone: renderer.toneMapping, shadowOn: renderer.shadowMap.enabled, shadowType: renderer.shadowMap.type, fog: scene.fog, ratio: renderer.getPixelRatio(), autoReset: renderer.info.autoReset, lights: new Set() };
  renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;                                 // so renderer.info covers the whole frame, not the last full-screen pass
  if (!scene.fog) scene.fog = new THREE.Fog('#ffffff', 1, 1000);
  const sun = new THREE.DirectionalLight('#ffffff', Math.PI), ambient = new THREE.AmbientLight('#ffffff', Math.PI);
  sun.name = 'look.sun'; ambient.name = 'look.ambient'; sun.castShadow = true;
  // The stationary cache blits depth and colour to the live map. Size both
  // together, preserving the camera bounds, light and filtering on mobile.
  const shadowSize = compactGraphics ? Math.min(1280, SHADOW.map) : SHADOW.map;
  // World scenery casts on layer 0. Include the cache's shadow-only layer
  // in the same draw without exposing it to the eye camera.
  let nativeShadow = renderer.shadowMap.render, worldPass = false;
  const casters = { layers: new THREE.Layers() };
  casters.layers.enable(6);
  const lastSun = new THREE.Vector3(), lastTarget = new THREE.Vector3();
  function drawWorldShadows(lights, sc, eye) {
    if (sc !== scene || !lights.includes(sun)) return nativeShadow.call(this, lights, sc, eye);
    if (this.enabled && (this.autoUpdate || this.needsUpdate)) kept.stats.pictures++;
    return nativeShadow.call(this, [sun], sc, casters);
  }
  const cam = sun.shadow.camera, half = SHADOW.box / 2, kept = keepShadows(renderer, scene, sun, SHADOW.box, shadowSize);
  sun.shadow.mapSize.set(shadowSize, shadowSize); sun.shadow.bias = SHADOW.bias; sun.shadow.normalBias = SHADOW.normalBias;
  Object.assign(cam, { left: -half, right: half, top: half, bottom: -half, near: SHADOW.near, far: SHADOW.far }); cam.updateProjectionMatrix();
  scene.add(sun, sun.target, ambient);
  /** Walks the scene now and once a second, for models that arrive late.
   *  1. Hides every light that is not ours (userData.keepLight opts out).
   *  2. Makes one-sided casters write their lit faces to the shadow map. three's default (back faces) leaks a bright sliver under every beam and eave of the kit. A material that sets shadowSide itself is left alone. */
  const front = (m) => { if (m.shadowSide === null && m.side === THREE.FrontSide) m.shadowSide = THREE.FrontSide; };
  const lamps = streamed ? streamLighting(scene, () => sceneRT) : null;
  // Queue links together before the first synchronous uniform lookup. On a
  // parallel driver compile() submits work without waiting for completion.
  // Only the first view of each mode, using the actual HDR target and lights.
  // Do not poll room materials after they can be unloaded.
  let warmed = 0, pending = null, deadline = 0;
  const clip = new THREE.Frustum(), projection = new THREE.Matrix4();
  const batch = new THREE.Group();
  function warmView(bit) {
    if (!lamps || (warmed & bit)) return;
    warmed |= bit;
    if (!renderer.extensions.has('KHR_parallel_shader_compile')) return;
    clip.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    batch.traverse = visit => scene.traverseVisible(o => {
      if (!o.isMesh || !o.layers.test(camera.layers) || o.material.visible === false) return;
      if (!o.frustumCulled || clip.intersectsObject(o)) visit(o);
    });
    const submitted = renderer.compile(batch, camera, scene);
    // The first title frame is still behind the boot card. Poll the driver
    // on subsequent paints, leaving buttons and asset streaming responsive.
    // A disposed program is no longer part of the pending view.
    pending = new Set();
    for (const material of submitted) {
      const program = renderer.properties.get(material).currentProgram;
      if (program?.isReady) pending.add(program);
    }
    deadline = performance.now() + 2500;
  }
  // Turning in flight can expose a whole district in one frame. Submit
  // the other directions while cruising, before the first draw needs
  // uniforms. Use the current HDR target, fog and selected lamp slots.
  const flightBatch = new THREE.Group(), cold = new Map();
  flightBatch.traverse = visit => cold.forEach(mesh => visit(mesh));
  const linking = new Set();
  let nextFlightScan = 0;
  function prepareFlight() {
    if (!(look.flight > .005)) { linking.clear(); return; }
    if (nextFlightScan === Infinity) return;
    try {
      // Three defers uniform and attribute discovery until the first draw.
      // Finish one ready program per frame, never waiting for a link.
      for (const program of linking) {
        linking.delete(program);
        if (!program.program) continue;
        if (program.isReady()) program.getUniforms();
        else linking.add(program);
        break;
      }
      warmFlight();
    } catch (error) {
      linking.clear();
      nextFlightScan = Infinity;
      console.warn('[World] Flight shader preparation stopped', error);
    } finally { cold.clear(); }
  }
  function warmFlight() {
    if (seconds < nextFlightScan ||
        !renderer.extensions.has('KHR_parallel_shader_compile')) return;
    nextFlightScan = seconds + .5;
    scene.traverseVisible(mesh => {
      if (cold.size >= 16 || !mesh.isMesh || !mesh.layers.test(camera.layers)) return;
      const m = mesh.material;
      if (!m?.visible || !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshBasicMaterial) ||
          m.clippingPlanes?.length || renderer.properties.get(m).currentProgram) return;
      cold.set(m, mesh);
    });
    if (!cold.size) return;
    if (cold.size === 16) nextFlightScan = seconds + .08;
    for (const material of renderer.compile(flightBatch, camera, scene)) {
      const program = renderer.properties.get(material).currentProgram;
      if (program?.isReady) linking.add(program);
    }
  }
  const adopt = () => scene.traverse((o) => {
    if (lamps && o.isPointLight && !o.castShadow) return;
    if (o.isLight) { if (o !== sun && o !== ambient && o.visible && !o.userData.keepLight) { old.lights.add(o); o.visible = false; } }
    else if (o.isMesh && o.castShadow && o.material) { sort(o); Array.isArray(o.material) ? o.material.forEach(front) : front(o.material); }
  });
  adopt();

  // ---------- targets ----------
  const quad = new THREE.Mesh(new THREE.BufferGeometry(), null), stage = new THREE.Scene(), flat = new THREE.Camera(); quad.frustumCulled = false; stage.add(quad); stage.matrixWorldAutoUpdate = false;
  quad.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); quad.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const pass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
  const T = () => ({ value: null }), V2 = () => ({ value: new THREE.Vector2() });
  const M = { bright: pass(FRAG.bright, { t: T(), px: V2() }), down: pass(FRAG.down, { t: T(), px: V2() }), up: pass(FRAG.up, { t: T(), tLow: T(), px: V2(), w: V2() }),
    composite: pass(FRAG.composite, { t: T(), tBloom: T(), uG: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector3() } }), fxaa: pass(FRAG.fxaa, { t: T(), px: V2() }) };
  let sceneRT = null, ldrRT = null, downs = [], ups = [], css = renderer.getSize(new THREE.Vector2()), scale = 1, msaa = 0, fxaa = false, canvasW = 1, canvasH = 1;
  // WebGL 2 does not guarantee renderable floating-point attachments.
  // Fall back to ordinary RGBA targets instead of rendering a black scene.
  const packedBloom = !!gl.getExtension('EXT_color_buffer_float');
  const hdr = packedBloom || !!gl.getExtension('EXT_color_buffer_half_float');
  const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, ...o }); return t; };
  const small = (w, h) => { if (!packedBloom) return target(w, h); const t = target(w, h, { format: 'RGB' }); t.texture.internalFormat = 'R11F_G11F_B10F'; return t; };   // half the bandwidth of RGBA16F. r160 has no RGBFormat, but passes GL names through
  const free = () => { [sceneRT, ldrRT, ...downs, ...ups].forEach((t) => t && t.dispose()); sceneRT = ldrRT = null; downs = []; ups = []; };
  function build() {
    free();
    const w = Math.max(2, Math.round(canvasW * scale)), h = Math.max(2, Math.round(canvasH * scale));
    sceneRT = target(w, h, { depthBuffer: true, samples: msaa }); sceneRT.texture.name = 'look.scene';
    if (msaa) renderer.properties.get(sceneRT).__ignoreDepthValues = true;           // nobody reads depth: skip its resolve
    if (fxaa) ldrRT = target(canvasW, canvasH, { type: THREE.UnsignedByteType });
    for (let i = 0, a = w, b = h; i < Q.bloomLevels; i++) { a = Math.max(1, a >> 1); b = Math.max(1, b >> 1); downs.push(small(a, b)); if (i < Q.bloomLevels - 1) ups.push(small(a, b)); }
    stats.scale = scale; stats.msaa = msaa; stats.pixels = w * h;
  }
  function draw(mat, to) { quad.material = mat; renderer.setRenderTarget(to); renderer.render(stage, flat); }

  // ---------- state ----------
  const stats = { gpuMs: null, postMs: null, scale: 1, msaa: 0, pixels: 0, calls: 0, triangles: 0, tier, grassRadius: GRASS.rings[2].to, steps: 0 };
  const R = REGION_IDS.map((id) => ({ haze: lin(REGIONS[id].haze), hazeMix: REGIONS[id].hazeMix, density: REGIONS[id].density, start: REGIONS[id].start }));
  const wNow = new Float32Array(R.length), wTo = new Float32Array(R.length), air = { haze: [0, 0, 0], hazeMix: 0, density: 1, start: 24 };
  const skyNow = { ...WEATHER_LOOK.clear }; let skyTo = WEATHER_LOOK.clear, over = {}, clock = hour, time = null, seconds = 0, sinceScan = 9, view = 'final';
  const focus = new THREE.Vector3(), fwd = new THREE.Vector3(), dir = new THREE.Vector3(), ax = new THREE.Vector3(), sky = new THREE.Color();

  function setRegion(r, instant = false) {
    for (let i = 0; i < R.length; i++) wTo[i] = typeof r === 'string' ? +(REGION_IDS[i] === r) : (Array.isArray(r) || ArrayBuffer.isView(r) ? r[i] : r[REGION_IDS[i]]) || 0;
    let s = 0; for (const v of wTo) s += v; if (!(s > 0)) { wTo[0] = 1; s = 1; } for (let i = 0; i < R.length; i++) wTo[i] /= s;
    if (instant) wNow.set(wTo);
  }
  /** A name, eased here; or a set of amounts that is already eased (daylight/), taken as it is. */
  function setWeather(id, instant = false) { if (id && typeof id === 'object') { for (const k in skyNow) skyNow[k] = id[k]; skyTo = skyNow; return; } skyTo = WEATHER_LOOK[id] || WEATHER_LOOK.clear; if (instant) Object.assign(skyNow, skyTo); }
  function refreshTime() {
    time = timeAt(clock, { azOffset }); if (over.sunDir) time.sunDir = over.sunDir; if (over.sunColor) time.K = over.sunColor; if (over.shadeColor) time.S = over.shadeColor; if (over.skyHorizon) time.haze = over.skyHorizon; if (over.exposure != null) time.exposure = over.exposure;
    time.hour = clock; time.weather = skyNow;                      // skyNow.cloud = cover for the clouds; same object every time, always current
  }
  function setTime(o) {
    if (!o) over = {}; else for (const k of ['sunDir', 'sunColor', 'shadeColor', 'skyHorizon', 'exposure']) {
      if (o[k] === undefined) continue; if (o[k] === null) { delete over[k]; continue; }
      over[k] = k === 'exposure' ? +o[k] : k === 'sunDir' ? (Array.isArray(o[k]) ? new THREE.Vector3(...o[k]) : new THREE.Vector3().copy(o[k])).normalize().toArray() : toLin(o[k]);
    }
    refreshTime();
  }

  // ---------- the light: colour for heroes, direction and fitted shadow for everybody ----------
  function light() {
    const K = [PACK[0], PACK[1], PACK[2]], key = PACK[3], y = luma(K);
    let H = mix3([y, y, y], K, HERO.tintShare); const lift = Math.max(1, time.minLuma / Math.max(1e-4, luma(H))) * (HERO.flatLit + (1 - HERO.flatLit) * key);
    const amb = 1 - (1 - HERO.ambient) * key;                      // as key fades the sun's share moves into the ambient, so the sun/moon swap never flips a face
    sun.color.setRGB(H[0] * lift * (1 - amb), H[1] * lift * (1 - amb), H[2] * lift * (1 - amb)); ambient.color.setRGB(H[0] * lift * amb, H[1] * lift * amb, H[2] * lift * amb);
    camera.getWorldDirection(fwd); fwd.y = 0; const l = fwd.length(); if (l > 1e-3) fwd.multiplyScalar(SHADOW.ahead * Math.min(1, l * 2) / l);   // looking straight down: stay on the player
    kept.aim(dir.fromArray(time.sunDir), fwd.add(focus), seconds, SHADOW.distance); PACK[40] = kept.off[0]; PACK[41] = kept.off[1];
  }

  // ---------- GPU timer: one query for the scene, one for the post chain, read back a few frames later ----------
  let TQ = gl.getExtension('EXT_disjoint_timer_query_webgl2'), waiting = [], pool = []; let sceneMs = 0, open = false;
  const begin = (kind) => { if (!TQ || waiting.length > 12) return; const q = pool.pop() || gl.createQuery(); gl.beginQuery(TQ.TIME_ELAPSED_EXT, q); waiting.push([kind, q]); open = true; };
  const end = () => { if (open) gl.endQuery(TQ.TIME_ELAPSED_EXT); open = false; };
  function poll() {
    if (!TQ) return; const bad = gl.getParameter(TQ.GPU_DISJOINT_EXT);
    while (waiting.length && gl.getQueryParameter(waiting[0][1], gl.QUERY_RESULT_AVAILABLE)) { const [k, q] = waiting.shift(), ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; pool.push(q); if (bad || ms > 200) continue;
      if (k === 'scene') sceneMs = sceneMs ? sceneMs * .9 + ms * .1 : ms; else { stats.postMs = stats.postMs == null ? ms : stats.postMs * .9 + ms * .1; stats.gpuMs = sceneMs + stats.postMs; } }
  }
  // ---------- quality steps (ART.md section 8). Never steps back up, so it cannot flicker between levels ----------
  let slow = 0;
  const LADDER = [
    () => msaa > 2 && (msaa = 2), () => scale > .9 && (scale = .85), () => stats.grassRadius > 38 && !!(stats.grassRadius = 38),
    () => msaa > 0 && ((msaa = 0), (fxaa = true)),
  ]; let rung = 0;
  function adapt(rawDt) {
    if (!adaptive || rung >= LADDER.length) return;
    if (rawDt > .1 || rawDt <= 0) return;                          // hidden tab, breakpoint, load hitch
    const late = stats.gpuMs != null ? stats.gpuMs > 15 : rawDt > .0205;   // no timer: a 60 Hz screen that misses frames
    slow = late ? slow + 1 : Math.max(0, slow - 2); if (slow < 60) return; slow = 0;
    while (rung < LADDER.length) if (LADDER[rung++]()) { stats.steps++; sceneMs = 0; stats.gpuMs = stats.postMs = null; build(); break; }
  }

  // ---------- post chain ----------
  function post(output = null) {
    const strength = view === 'nobloom' || view === 'plain' ? 0 : time.bloom;
    const n = strength === 0 && view !== 'bloom' ? 0 : downs.length;
    let src = sceneRT;
    for (let i = 0; i < n; i++) { const m = i ? M.down : M.bright; m.uniforms.t.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); draw(m, downs[i]); src = downs[i]; }
    const W = B.weights.slice(0, n), sum = W.reduce((a, b) => a + b, 0), wide = Math.min(1.6, Math.max(1, sceneRT.height / 900 * (n < 5 ? 1.25 : 1)));   // halo size follows the picture, not the pixel count
    for (let i = n - 2; i >= 0; i--) { const last = i === n - 2, low = last ? downs[n - 1] : ups[i + 1], u = M.up.uniforms; u.t.value = downs[i].texture; u.tLow.value = low.texture; u.px.value.set(wide / low.width, wide / low.height); u.w.value.set(W[i] / sum, last ? W[n - 1] / sum : 1); draw(M.up, ups[i]); }
    const c = M.composite.uniforms, graded = view !== 'nograde' && view !== 'plain' && view !== 'bloom'; c.t.value = sceneRT.texture; c.tBloom.value = n ? (ups[0] || downs[0]).texture : sceneRT.texture;
    c.uG.value.set(time.exposure, time.sat, time.vig, graded ? 1 : 0); c.uB.value.set(view === 'bloom' ? 1 : strength, view === 'bloom' ? 0 : 1, fxaa ? 1 : 0);
    draw(M.composite, fxaa ? ldrRT : output);
    if (fxaa) { M.fxaa.uniforms.t.value = ldrRT.texture; M.fxaa.uniforms.px.value.set(1 / canvasW, 1 / canvasH); draw(M.fxaa, output); }
  }

  const look = {
    // During ascent the last pass writes to a texture instead of the
    // default framebuffer. That changes the output color-space program.
    prepareCapture() {
      if (!sceneRT || !renderer.compileAsync) return;
      const prev = renderer.getRenderTarget(), material = quad.material;
      try {
        quad.material = fxaa ? M.fxaa : M.composite;
        renderer.setRenderTarget(sceneRT);
        return renderer.compileAsync(stage, flat);
      } finally {
        renderer.setRenderTarget(prev);
        quad.material = material;
      }
    },
    sun, ambient, stats, shadows: kept.stats,
    /** The current timeAt() result with overrides applied, plus hour and weather {density, light, key, grey, cloud}. */
    get time() { return time; },
    get stage() { return view; },
    /** Debug view: 'final' | 'nograde' | 'nobloom' | 'plain' (neither) | 'bloom' (the bloom buffer alone). */
    set stage(v) { view = v; },
    adaptive, flash: 0, maxRatio: 3,
    get preparing() { return !!pending; },
    render(dt = 1 / 60, updateScene = null, output = null, opening = false) {
      adaptive = look.adaptive; poll(); adapt(dt); const d = Math.min(Math.max(dt, 0), .1); seconds += d;
      for (let i = 0; i < R.length; i++) wNow[i] = ease(wNow[i], wTo[i], 2.3, d);               // 99% there after 2 s
      for (const k in skyNow) skyNow[k] = ease(skyNow[k], skyTo[k], .77, d);                      // 99% after 6 s
      air.hazeMix = air.density = air.start = air.haze[0] = air.haze[1] = air.haze[2] = 0; let s = 0; for (const v of wNow) s += v;
      R.forEach((r, i) => { const w = wNow[i] / s; if (!w) return; air.hazeMix += r.hazeMix * w; air.density += r.density * w; air.start += r.start * w; for (let k = 0; k < 3; k++) air.haze[k] += r.haze[k] * w; });
      if (look.flight) {
        air.density *= 1 - (look.horizon ? .72 : .66) * look.flight;
        air.start += (look.horizon ? 78 : 48) * look.flight;
      }
      writePack(time, air, skyNow);
      // Integrate wind so changes of direction never drag shadows across the map.
      PACK[44] += d * wind.x * 3;
      PACK[45] += d * wind.z * 3;
      const cover = Math.min(1, Math.max(0, skyNow.cloud));
      const strength = tier === 'low' || rung || scale < .9 ? 0 :
        .88 * cover * (1 - cover) * PACK[3] * (1 - PACK[19]) * Math.min(1, Math.max(0, PACK[17] * 4));
      PACK[46] += (strength - PACK[46]) * Math.min(1, 2*d);
      if (PACK[46] < .001 && !strength) PACK[46] = 0;
      PACK[47] = (cover - .45) * .46;
      PACK[43] = look.horizon ? 1 / look.horizon : 0;
      if (look.flash > 0) for (let i = 0; i < 12; i++) if (i % 4 < 3) PACK[i] = PACK[i] * (1 + look.flash * .5) + look.flash * .10;   // lightning lifts light, shade and haze together
      if (look.mood) look.mood(PACK);                              // a great foe turns the sky (src/epic/mood.js)
      const g = .5 + .3 * Math.sin(seconds * .37) + .2 * Math.sin(seconds * .83 + 1.7), wl = Math.hypot(wind.x, wind.z) || 1;
      writeView(camera.fov, sceneRT.width, sceneRT.height, Q.ink, seconds, wind.x / wl, wind.z / wl, Math.min(1, g * (1 + skyNow.grey)));
      if ((sinceScan += d) > 1) { sinceScan = 0; adopt(); }
      if (camera.parent === null) camera.updateMatrixWorld(); light();
      const clear = renderer.autoClear, exp = renderer.getRenderTarget(); renderer.autoClear = true; renderer.info.reset();
      renderer.setRenderTarget(sceneRT); renderer.setClearColor(sky.setRGB(PACK[8], PACK[9], PACK[10]), 1);   // no sky mesh yet? then the empty part is haze, not black
      // stage.render supplies the visible-tree updater only in World. The
      // cache stays dirty while bypassed, so track actual light moves here.
      const world = !!updateScene, map = renderer.shadowMap, cachedShadow = map.render;
      if (world !== worldPass) { worldPass = world; kept.again(); map.needsUpdate = true; }
      if (world) {
        if (!lastSun.equals(sun.position) || !lastTarget.equals(sun.target.position)) {
          lastSun.copy(sun.position); lastTarget.copy(sun.target.position);
          map.needsUpdate = true;
        }
      } else if (kept.dirty) map.needsUpdate = true;
      // The shadow target has just moved. Refresh the active world before
      // drawing and leave automatic updates intact for every other viewport.
      const manual = updateScene && scene.matrixWorldAutoUpdate;
      if (manual) { updateScene(scene); scene.matrixWorldAutoUpdate = false; }
      begin('scene');
      if (world) map.render = drawWorldShadows;
      try {
        lamps?.select(camera);
        warmView(world ? 2 : 1);
        if (pending && opening && performance.now() < deadline) {
          for (const program of pending) {
            if (!program.program || program.isReady()) pending.delete(program);
          }
          if (pending.size) {
            renderer.setRenderTarget(exp);
            renderer.autoClear = clear;
            return false;
          }
        }
        pending = null;
        if (world && !opening) prepareFlight();
        renderer.render(scene, camera);
      }
      finally { lamps?.restore(); if (world) map.render = cachedShadow; if (manual) scene.matrixWorldAutoUpdate = true; end(); }
      stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles;
      begin('post'); post(output); end();
      renderer.setRenderTarget(exp); renderer.autoClear = clear;
    },
    /** CSS pixels. The canvas keeps its CSS size; its buffer is capped at the tier's pixel count. */
    setSize(w, h) {
      const ratio = Math.min(window.devicePixelRatio || 1, look.maxRatio, Math.sqrt(Q.pixels / Math.max(1, w * h)));
      if (css.x !== w || css.y !== h || renderer.getPixelRatio() !== ratio) renderer.setDrawingBufferSize(w, h, ratio);
      else if (sceneRT && canvasW === renderer.domElement.width && canvasH === renderer.domElement.height) return;
      css.set(w, h);
      renderer.getDrawingBufferSize(ax); canvasW = ax.x; canvasH = ax.y; if (camera.isPerspectiveCamera && h) { camera.aspect = w / h; camera.updateProjectionMatrix(); } build();
    },
    setTimeOfDay(h) { h = ((h % 24) + 24) % 24; if (h !== clock) { clock = h; refreshTime(); } },
    setTime, setRegion, setWeather,
    followTarget(v) { focus.copy(v); },
    quality(q) {
      if (q === undefined) return tier; tier = QUALITY[q] ? q : autoTier(); Q = QUALITY[tier]; stats.tier = tier; stats.steps = rung = slow = 0; stats.grassRadius = GRASS.rings[2].to; stats.gpuMs = stats.postMs = null; sceneMs = 0;
      scale = 1; msaa = Math.min(Q.msaa, gl.getParameter(gl.MAX_SAMPLES)); fxaa = !msaa; free(); look.setSize(css.x, css.y); return tier;
    },
    /** The game's own quality steps (src/quality/): scale of the 3D picture, most samples, share of the lawn's radius. Turn `adaptive` off first. Rebuilds the targets only on a change. */
    tune({ scale: k = 1, msaa: most = 4, grass = 1 }) {
      const m = Math.min(Q.msaa, most, gl.getParameter(gl.MAX_SAMPLES)); stats.grassRadius = GRASS.rings[2].to * grass; if (k === scale && m === msaa && sceneRT) return;
      scale = k; msaa = m; fxaa = !msaa; sceneMs = 0; stats.gpuMs = stats.postMs = null; build();
    },
    /** Lets go of the picture buffers (a hidden tab); setSize() makes them again. */
    freeTargets() { free(); kept.free(); },
    /** One frame, now, with every ease finished. */
    snap(h, r, w) { sinceScan = 9; kept.again(); if (h != null) look.setTimeOfDay(h); if (r != null) setRegion(r, true); else wNow.set(wTo); if (w != null) setWeather(w, true); else Object.assign(skyNow, skyTo); look.render(0); return time.name; },
    /** Cost of the scene and of the post chain in ms, timed on the CPU with a forced GPU sync. Blocks; for test pages. */
    measure(n = 40) {
      const px = new Uint8Array(4), sync = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
      const run = (fn) => { fn(); sync(); const t = performance.now(); for (let i = 0; i < n; i++) { fn(); gl.flush(); } sync(); return (performance.now() - t) / n; };
      return { frame: run(() => look.render(0)), post: run(post) };
    },
    dispose() {
      free(); for (const k in M) M[k].dispose(); quad.geometry.dispose(); [...pool, ...waiting.map((q) => q[1])].forEach((q) => gl.deleteQuery(q)); waiting.length = pool.length = 0;
      lamps?.dispose(); kept.dispose(); scene.remove(sun, sun.target, ambient); sun.shadow.dispose(); sun.dispose(); ambient.dispose(); old.lights.forEach((o) => { o.visible = true; }); old.lights.clear();
      scene.fog = old.fog; renderer.toneMapping = old.tone; renderer.shadowMap.enabled = old.shadowOn; renderer.shadowMap.type = old.shadowType; renderer.info.autoReset = old.autoReset;
      renderer.setPixelRatio(old.ratio); renderer.setSize(css.x, css.y); if (window.__t === hook) delete window.__t;
    },
  };
  const hook = (h, r, w) => look.snap(h, r, w);
  
  onRestored(renderer, () => { warmed = 0; pending = null; nextFlightScan = 0; linking.clear(); TQ = gl.getExtension('EXT_disjoint_timer_query_webgl2'); waiting.length = pool.length = 0; open = false; nativeShadow = renderer.shadowMap.render; worldPass = false; kept.restored(); build(); });
  setRegion(region, true); setWeather(weather, true); refreshTime(); look.quality(tier);
  writePack(time, { ...REGIONS.meadow, haze: lin(REGIONS.meadow.haze) }, skyNow); light();        // PACK is valid before the first compile
  return look;
}
