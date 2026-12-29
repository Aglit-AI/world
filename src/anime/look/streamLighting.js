import * as T from 'three';

// Three specializes every lit program by the number of point lights.
// Keep four slots even between rooms. Only borrow visibility during a pass:
// streamed fixtures still own their transforms, intensity and on/off state.
const budgets = new WeakMap();

export function streamLighting(scene, target) {
  const empty = Array.from({length:4}, () => {
    const light = new T.PointLight(0xffffff, 0, 1);
    light.visible = false;
    scene.add(light);
    return light;
  });
  const hidden = [], nearest = [], scores = [];
  const pos = new T.Vector3();
  function select(camera) {
    nearest.length = scores.length = 0;
    scene.traverseVisible(o => {
      if (!o.isPointLight || o.castShadow || !o.layers.test(camera.layers)) return;
      hidden.push(o);
      o.visible = false;
      if (o.intensity <= 0) return;
      const distance = pos.setFromMatrixPosition(o.matrixWorld).distanceTo(camera.position);
      // Leave room for a long camera boom and lights behind the subject.
      if (o.distance && distance > o.distance + 24) return;
      const cost = distance / Math.max(1, o.distance || 24);
      let i = 0;
      while (i < scores.length && scores[i] <= cost) i++;
      if (i >= empty.length) return;
      nearest.splice(i, 0, o);
      scores.splice(i, 0, cost);
      if (scores.length > empty.length) { scores.pop(); nearest.pop(); }
    });
    for (let i = 0; i < empty.length; i++) (nearest[i] || empty[i]).visible = true;
  }
  function restore() {
    for (const light of hidden) light.visible = true;
    hidden.length = nearest.length = 0;
    for (const light of empty) light.visible = false;
  }
  const budget = {select, restore, target, dispose() {
    budgets.delete(scene);
    for (const light of empty) light.removeFromParent();
  }};
  budgets.set(scene, budget);
  return budget;
}

// Detached rooms must use the same program keys as the eventual draw.
export function compileRoom(renderer, batch, camera, scene) {
  const budget = budgets.get(scene);
  if (!budget) return renderer.compile(batch, camera, scene);
  const previous = renderer.getRenderTarget(), target = budget.target();
  const visit = batch.traverseVisible;
  batch.traverseVisible = fn => visit.call(batch, o => {
    if (!o.isPointLight || o.castShadow) fn(o);
  });
  try {
    budget.select(camera);
    if (target) renderer.setRenderTarget(target);
    return renderer.compile(batch, camera, scene, true);
  } finally {
    budget.restore();
    if (target) renderer.setRenderTarget(previous);
    batch.traverseVisible = visit;
  }
}
