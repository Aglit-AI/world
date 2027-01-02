import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/build/three.module.js';
import { collectFlightMaterials } from '../src/characters/look/flightMaterials.js';

test('flight prewarm keeps visible mesh order and stops after 16 distinct materials', () => {
  const root = new THREE.Scene(), geom = new THREE.BoxGeometry();
  const props = new Map(), batch = new Map();
  function add(parent = root, mat = new THREE.MeshBasicMaterial()) {
    const mesh = new THREE.Mesh(geom, mat);
    parent.add(mesh);
    props.set(mat, {});
    return mesh;
  }
  const hidden = new THREE.Group();
  root.add(hidden);
  hidden.visible = false;
  add(hidden);
  add().layers.set(2);
  add().material.visible = false;
  add().material.clippingPlanes = [new THREE.Plane()];
  props.get(add().material).currentProgram = {};
  add(root, new THREE.MeshNormalMaterial());
  const first = add();
  const expected = [add(root, first.material), add(root, new THREE.MeshLambertMaterial())];
  while (expected.length < 16) expected.push(add(root, new THREE.MeshStandardMaterial()));
  const tail = add();
  Object.defineProperty(tail, 'visible', {get() { throw Error('visited past the batch limit'); }});
  collectFlightMaterials(root, root.layers, props, batch);
  assert.deepEqual([...batch.values()].map(m => m.id), expected.map(m => m.id));
  batch.clear();
  root.remove(tail);
  props.get(first.material).currentProgram = {};
  collectFlightMaterials(root, root.layers, props, batch);
  assert.equal(batch.size, 15);
  assert.ok(!batch.has(first.material));
});
