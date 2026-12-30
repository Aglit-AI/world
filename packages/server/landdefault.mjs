// The default map every room starts from (BUILD.md): src/build/default-map.json, written only by tools/map-default.mjs from an
// export the owner chose. It is data: read once, size-checked, and laid in by map.load(), which checks every number again.
import { readFileSync, statSync } from 'node:fs';
import { BUILD_LIMIT } from '#game/build/map.js';

const FILE = new URL(import.meta.resolve('#game/build/default-map.json'));
export function defaultMap() {
  try { return statSync(FILE).size > BUILD_LIMIT.bytes ? null : JSON.parse(readFileSync(FILE, 'utf8')); } catch { return null; }
}
