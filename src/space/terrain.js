// Artistic reconstructions for rocky worlds without resolved surface maps.
// Use the same stable body id in orbit and on the ground, independent of language.
const minerals = [
  [0x33222e, 0xb35e43, 0xffdb9d],
  [0x222437, 0x646682, 0xe6cdab],
  [0x183133, 0x568281, 0xe8e4c7],
  [0x392739, 0x915e70, 0xffcdb0],
  [0x222634, 0x806953, 0xeec679],
  [0x172438, 0x507595, 0xd2eff8],
];

const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const clamp = x => Math.max(0, Math.min(1, x));

function geology(THREE, seed) {
  let state = 2166136261;
  for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const [dark, middle, light] = minerals[Math.floor(random() * minerals.length)].map(hex => new THREE.Color(hex));
  const color = new THREE.Color();
  function pigment(n) {
    return n < .5 ? color.lerpColors(dark, middle, clamp(n * 2))
                  : color.lerpColors(middle, light, clamp(n * 2 - 1));
  }

  // Periodic lattice. Sample it in three dimensions to wrap the sphere seamlessly.
  const grid = Float32Array.from({ length: 32 ** 3 }, random);
  const at = (i, j, k) => grid[(i & 31) + ((j & 31) << 5) + ((k & 31) << 10)];
  function noise(x, y, z = 0) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    const u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
    const a = mix(at(i,j,k), at(i+1,j,k), u);
    const b = mix(at(i,j+1,k), at(i+1,j+1,k), u);
    if (!w) return mix(a, b, v);
    const c = mix(at(i,j,k+1), at(i+1,j,k+1), u);
    const d = mix(at(i,j+1,k+1), at(i+1,j+1,k+1), u);
    return mix(mix(a, b, v), mix(c, d, v), w);
  }
  return { random, pigment, noise };
}

export function makeSurface(THREE, seed) {
  const { noise, pigment } = geology(THREE, seed);
  const canvas = document.createElement('canvas');
  const width = canvas.width = 512, height = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(width, height);
  for (let row = 0; row < height; row++) {
    const theta = Math.PI * row / (height - 1);
    const y = Math.cos(theta), r = Math.sin(theta);
    for (let col = 0; col < width; col++) {
      const lon = Math.PI * 2 * col / width;
      const x = r * Math.cos(lon), z = r * Math.sin(lon);
      const warp = noise(x * 4, y * 4, z * 4);
      const crust = noise(x * 3 + warp, y * 3, z * 3);
      const ridges = Math.abs(noise(x * 12, y * 12 + 3 * warp, z * 12) - .5);
      const grain = noise(x * 58, y * 58, z * 58);
      const c = pigment(.8 * crust + .28 * grain + .28 * warp - ridges).convertLinearToSRGB();
      const i = (row * width + col) * 4;
      pixels.data[i] = c.r * 255;
      pixels.data[i + 1] = c.g * 255;
      pixels.data[i + 2] = c.b * 255;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

export function makeTerrain(THREE, seed) {
  const { random, pigment, noise } = geology(THREE, seed);
  const site = new THREE.Group();
  const steps = 192, stride = steps + 1, size = 480;
  const ground = new THREE.PlaneGeometry(size, size, steps, steps).rotateX(-Math.PI / 2);
  const positions = ground.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  const impacts = Array.from({ length: 12 }, () => {
    const a = random() * 2 * Math.PI, d = 45 + 148 * random();
    return { x: d * Math.cos(a), z: d * Math.sin(a), radius: 9 + 26 * random() };
  });
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), z = positions.getZ(i), d = Math.hypot(x, z);
    const rock = noise(x / 43, z / 43);
    const grit = noise(x / 7, z / 7);
    const ridge = 1 - 2 * Math.abs(noise(x / 77 + .45 * rock, z / 77) - .5);
    let h = (rock - .4) * 12 + grit * 1.4;
    h += smooth(clamp((d - 45) / 140)) * (22 + 47 * ridge ** 3);
    for (const pit of impacts) {
      const t = ((x - pit.x) ** 2 + (z - pit.z) ** 2) / pit.radius ** 2;
      if (t < 1.65) h += pit.radius * (.12 * Math.exp(-14 * (t - 1) ** 2) - .25 * clamp(1 - t));
    }
    h *= smooth(clamp((d - 16) / 30));
    positions.setY(i, h);
    const strata = Math.sin(h * 1.4 + rock * 6);
    pigment(.17 + .3 * rock + .26 * grit + .05 * strata + .005 * h).toArray(colors, i * 3);
  }
  ground.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  ground.computeVertexNormals();
  site.add(new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));

  // Use the mesh's exact triangle split for both landing gear and loose stones.
  function heightAt(x, z) {
    const u = clamp(.5 + x / size) * steps, v = clamp(.5 + z / size) * steps;
    const a = Math.min(steps - 1, Math.floor(u)), b = Math.min(steps - 1, Math.floor(v));
    const i = a + b * stride, dx = u - a, dz = v - b;
    const top = positions.getY(i + 1), left = positions.getY(i + stride);
    return dx + dz <= 1
      ? positions.getY(i) * (1 - dx - dz) + top * dx + left * dz
      : positions.getY(i + stride + 1) * (dx + dz - 1) + top * (1 - dz) + left * (1 - dx);
  }
  site.userData.heightAt = heightAt;
  const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1),
    new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 540);
  const stone = new THREE.Object3D();
  for (let i = 0; i < stones.count; i++) {
    const a = random() * 2 * Math.PI, d = 16 + 160 * random() ** 2;
    const x = Math.sin(a) * d, z = Math.cos(a) * d;
    const radius = .12 + random() ** 4 * Math.min(d / 12, 4);
    stone.position.set(x, heightAt(x, z), z);
    stone.scale.set(radius, radius * (.45 + random()), radius * (.6 + random()));
    stone.rotation.set(random(), a, random());
    stone.updateMatrix();
    stones.setMatrixAt(i, stone.matrix);
    stones.setColorAt(i, pigment(.1 + .45 * random()));
  }
  site.add(stones);
  return site;
}
