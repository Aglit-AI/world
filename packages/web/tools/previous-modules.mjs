// Previous tabs retain their full module URLs and relative import bases.
// Each bucket starts with a length-prefixed JSON directory followed by raw bytes.
export function bucket(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return 'modules-' + ((h >>> 0) % 128) + '.bin';
}
export function moduleBytes(bytes, name) {
  const n = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
  const index = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4+n)));
  const row = Object.hasOwn(index, name) && index[name];
  if (!row) return null;
  const [start, size] = row;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(size) || start < 0 ||
      size < 0 || 4+n+start+size > bytes.length) throw Error('Invalid module directory');
  return bytes.subarray(4+n+start, 4+n+start+size);
}
