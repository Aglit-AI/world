// Match Three's visible depth-first order. Once this batch is full,
// return through the entire tree instead of visiting the remaining city.
export const flightBatchSize = 16;

export function collectFlightMaterials(root, layers, properties, batch) {
  function visit(node) {
    if (node.visible === false) return false;
    if (node.isMesh && node.layers.test(layers)) {
      const m = node.material;
      if (m?.visible && (m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshBasicMaterial) &&
          !m.clippingPlanes?.length && !properties.get(m).currentProgram) {
        batch.set(m, node);
        if (batch.size === flightBatchSize) return true;
      }
    }
    const children = node.children;
    for (let i = 0; i < children.length; i++) {
      if (visit(children[i])) return true;
    }
    return false;
  }
  visit(root);
}
