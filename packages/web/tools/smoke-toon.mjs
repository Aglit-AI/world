// Executes src/rendering/toon.js against a stub of three.js (logic smoke test, no rendering).
// Run: node --import ./tools/stub/register.mjs tools/smoke-toon.mjs
import * as THREE from 'three';
import * as toon from '../src/rendering/toon.js';
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } };
const a = toon.toonMat('#ff0000'), b = toon.toonMat('#ff0000'), c = toon.toonMat('#ff0000', { unique: true });
assert(a === b && a !== c, 'toon cache'); assert(a.gradientMap === toon.toonGradient('soft3'), 'gradient shared');
const sh = { uniforms: {}, fragmentShader: 'void main(){\n#include <opaque_fragment>\n}', vertexShader: '#include <begin_vertex>' };
a.onBeforeCompile(sh); assert(sh.fragmentShader.includes('uRimStrength') && sh.uniforms.uRimColor, 'rim injected');
toon.setRimColor('#00ff00'); assert(Math.abs(sh.uniforms.uRimColor.value.g - 1) < 1e-6, 'rim colour shared');
const om = toon.outlineMat(0.03); assert(om === toon.outlineMat(0.03) && om.side === THREE.BackSide, 'outline cache');
const vs = { uniforms: {}, vertexShader: 'void main(){\n#include <begin_vertex>\n}' }; om.onBeforeCompile(vs); assert(vs.vertexShader.includes('normalize( normal ) * uOutline') && !vs.vertexShader.includes('#include <begin_vertex>'), 'outline injected');
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0]), 3)); tri.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
const og = toon.outlineGeometry(tri); assert(og === toon.outlineGeometry(tri), 'outline geo cache'); const n = og.getAttribute('normal'); assert(Math.abs(n.getY(0) - Math.SQRT1_2) < 1e-5 && Math.abs(n.getZ(0) - Math.SQRT1_2) < 1e-5, 'normals averaged');
const mesh = new THREE.Mesh(tri, a); const ol = toon.addOutline(mesh, 0.03); assert(mesh.children[0] === ol && ol.userData.isOutline, 'addOutline');
const grp = new THREE.Object3D(); grp.add(new THREE.Mesh(tri, a)); grp.add(new THREE.Mesh(tri, toon.glowMat('#fff'))); toon.outlineTree(grp, 0.02); assert(grp.children[0].children.length === 1 && grp.children[1].children.length === 0, 'outlineTree skips glow');
const p1 = toon.part(tri, '#00ff00', { x: 10, s: 2 }); assert(p1.getAttribute('position').getX(1) === 12 && p1.getAttribute('color').getY(0) === 1, 'part');
const merged = toon.mergeGeometries([p1, tri]); assert(merged.getAttribute('position').count === 12 && merged.getAttribute('color').getX(6) === 1 && merged.getAttribute('color').getX(0) === 0, 'merge');
const inst = new THREE.InstancedMesh(tri, a, 5); const io = toon.instancedOutline(inst); assert(io.instanceMatrix === inst.instanceMatrix, 'instanced outline');
console.log('toon.js smoke OK');
