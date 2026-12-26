// The geometry and road network are ODbL data. Production writes centimetre
// and index deltas in two byte planes inside a cacheable JSON envelope.
function from64(encoded) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const table = new Uint8Array(128);
  for (let i=0;i<64;i++) table[chars.charCodeAt(i)] = i;
  const bytes = new Uint8Array(encoded.length / 4 * 3 - (encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0));
  for (let i=0,j=0; i<encoded.length; i+=4) {
    const n = table[encoded.charCodeAt(i)] << 18 | table[encoded.charCodeAt(i+1)] << 12 |
      table[encoded.charCodeAt(i+2)] << 6 | table[encoded.charCodeAt(i+3)];
    bytes[j++] = n >> 16;
    bytes[j++] = n >> 8;
    bytes[j++] = n;
  }
  return bytes;
}

export function readDistrict([model,campus,encoded]) {
  const bytes = from64(encoded);
  let pos = 0;
  for (const b of model.buildings) {
    const n = b.points, m = b.faces;
    const words = n + m;
    if (!Number.isSafeInteger(n) || n < 0 || n % 3 ||
        !Number.isSafeInteger(m) || m < 0 || m % 3 || pos + 2*words > bytes.length) throw Error('Incomplete mesh');
    const points = new Float64Array(n), faces = new Uint16Array(m);
    let j = pos;
    function delta() {
      const value = bytes[j] | (bytes[words + j++] << 8);
      return (value >>> 1) ^ -(value & 1);
    }
    for (let axis = 0; axis < 3; axis++) {
      let last = Math.round([b.x,0,b.z][axis] * 100);
      for (let i = axis; i < n; i += 3) points[i] = (last += delta()) / 100;
    }
    for (let i = 0, last = 0; i < m; i++) faces[i] = (last += delta());
    b.points = points;
    b.faces = faces;
    pos += 2*words;
  }
  if (pos !== bytes.length) throw Error('Invalid district size');
  if (!campus.paths) campus.paths = model.paths;
  return [model, campus];
}
