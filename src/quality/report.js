// What the picture costs right now: frame time, draw calls, and what sits in GPU memory. For tests and the console only
// (G.sys.quality.report()); nothing here runs during play. Sizes are estimates from the data, not from the driver.
const MB = (b) => Math.round(b / 104857.6) / 10;

function texBytes(t) {
  const im = Array.isArray(t.image) ? t.image[0] || {} : t.image || {}, w = im.width || im.videoWidth || 0, h = im.height || im.videoHeight || 0;
  if (t.isCompressedTexture) { let b = 0; for (const m of t.mipmaps || []) b += m.data ? m.data.byteLength : 0; return b; }
  const one = t.format === 1028 ? 1 : t.format === 1030 ? 2 : 4, deep = t.type === 1016 ? 2 : t.type === 1015 ? 4 : 1;
  return w * h * one * deep * (im.depth || 1) * (Array.isArray(t.image) ? t.image.length : 1) * (t.generateMipmaps ? 4 / 3 : 1);
}
const bytes = (g) => { let b = 0; for (const k in g.attributes) { const a = g.attributes[k], d = a.array || (a.data && a.data.array); b += d ? d.byteLength : 0; } return b + (g.index ? g.index.array.byteLength : 0); };

/** Counts and sizes, with the biggest owners first. */
export function report(renderer, scene, look, top = 25) {
  const geos = new Map(), tex = new Map(), byGeo = {}, byTex = {}; let meshes = 0, shown = 0;
  const seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const owner = (o) => { let p = o; while (p.parent && p.parent !== scene) p = p.parent; return p.name || p.type; };
  scene.traverse((o) => {
    if (!o.isMesh && !o.isPoints && !o.isLine) return;
    meshes++; const on = seen(o), who = owner(o), g = o.geometry; if (on) shown++;
    const up = g && [g.index, ...Object.values(g.attributes)].some((a) => a && renderer.properties && a.version >= 0);
    if (g && up && !geos.has(g)) { const b = bytes(g) + (o.instanceMatrix ? o.instanceMatrix.array.byteLength : 0); geos.set(g, b); byGeo[who] = (byGeo[who] || 0) + b; }
    const add = (t, key) => {
      if (!t || !t.isTexture || tex.has(t) || !renderer.properties.get(t).__webglInit) return;
      const b = texBytes(t); tex.set(t, b); const im = t.image || {};
      byTex[who + ' · ' + (t.name || key) + ' ' + (im.width || 0) + 'x' + (im.height || 0) + (on ? '' : ' (hidden)')] = b;
    };
    for (const m of [].concat(o.material || [])) { for (const k in m) add(m[k], k); if (m.uniforms) for (const k in m.uniforms) add(m.uniforms[k] && m.uniforms[k].value, k); }
    if (o.skeleton) add(o.skeleton.boneTexture, 'bones');
  });
  const sum = (m) => MB([...m.values()].reduce((a, b) => a + b, 0)), list = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, b]) => MB(b) + ' MB ' + k);
  return { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs.length, calls: look.stats.calls, triangles: look.stats.triangles, look: { ...look.stats }, meshes, shown,
    geoMB: sum(geos), texMB: sum(tex), topTextures: list(byTex), topGeometry: list(byGeo), heapMB: performance.memory ? MB(performance.memory.usedJSHeapSize) : null };
}

/** Milliseconds for one drawn frame (the graphics card included) and for one step of the game without drawing. Blocks for a moment. */
export function cost(look, step, n = 40) {
  const m = look.measure(n), was = look.render; look.render = () => {};
  const t = performance.now(); let logic = 0; try { step(n); logic = (performance.now() - t) / n; } finally { look.render = was; }
  return { drawMs: +m.frame.toFixed(2), postMs: +m.post.toFixed(2), logicMs: +logic.toFixed(2) };
}
