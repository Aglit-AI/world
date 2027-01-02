// Optional single-frame instrumentation for Three.js WebGLRenderer.
// The caller suspends any existing elapsed-time queries for this frame.
export function profileDraws(renderer, classify, deliver) {
  const gl = renderer.getContext();
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const timing = ext && !gl.getQuery(ext.TIME_ELAPSED_EXT, gl.CURRENT_QUERY);
  const original = renderer.renderBufferDirect;
  const groups = new Map(), queries = [];
  let last, active, stopped = false, invalid = false;
  function end() {
    if (active) gl.endQuery(ext.TIME_ELAPSED_EXT);
    active = false;
  }
  renderer.renderBufferDirect = function(camera, scene, geometry, material, object, group) {
    const key = classify(object, material, camera) || 'other';
    let row = groups.get(key);
    if (!row) groups.set(key, row = { draws: 0, triangles: 0, gpuMs: null });
    if (timing && !invalid && row !== last) {
      end();
      const query = queries.length < 192 && gl.createQuery();
      if (query) {
        gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
        active = true;
        queries.push([query, row]);
      } else invalid = true;
      last = row;
    }
    const info = renderer.info.render, n = info.calls, t = info.triangles;
    original.call(this, camera, scene, geometry, material, object, group);
    row.draws += info.calls - n;
    row.triangles += info.triangles - t;
  };
  return function finish() {
    if (stopped) return;
    stopped = true;
    renderer.renderBufferDirect = original;
    end();
    const deadline = performance.now() + 2000;
    function poll() {
      invalid ||= gl.isContextLost() || performance.now() > deadline ||
        (timing && gl.getParameter(ext.GPU_DISJOINT_EXT));
      if (!invalid && queries.some(([q]) => !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE))) {
        setTimeout(poll, 32);
        return;
      }
      for (const [q, row] of queries) {
        if (!invalid) row.gpuMs = (row.gpuMs ?? 0) + gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
        gl.deleteQuery(q);
      }
      deliver({ timed: !!timing && !invalid && queries.length > 0, segments: queries.length, groups: Object.fromEntries(groups) });
    }
    setTimeout(poll, 32);
  };
}
