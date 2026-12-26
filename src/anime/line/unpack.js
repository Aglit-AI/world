// Public reversible transport format. Nothing here is a secret or an access check.
// Reorder compressed bytes in place to avoid another model-sized allocation.
import { gunzipSync } from '../../../assets/vendor/gunzip.js';

export function unpack(bytes, [file, size, stride, shift]) {
  if (bytes.length !== size || size < 18) throw Error('Incomplete model ' + file);
  for (let i = 0, j = shift; i < size; i++) {
    const k = i + j % (size - i);
    const temp = bytes[k];
    bytes[k] = bytes[i];
    bytes[i] = temp;
    j = (j + stride) >>> 0;
  }
  return gunzipSync(bytes);
}
