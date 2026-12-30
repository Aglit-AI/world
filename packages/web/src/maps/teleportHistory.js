// One history per journey. Only confirmed travel paths call this, never spawn or restore.
import { G, emit } from '../core.js';

const limit = 100;
export function recentTeleports() {
  const rows = G.world?.teleports;
  return Array.isArray(rows) ? rows.slice(0, limit).filter(row =>
    Number.isSafeInteger(row?.at) && row.at > 0 && row.at <= 8640000000000000 &&
    typeof row.name === 'string' && Number.isFinite(row.a) && Number.isFinite(row.b) &&
    (row.island === true || (Math.abs(row.a) <= 90 && Math.abs(row.b) <= 180))) : [];
}

export function recordTeleport(a, b, name, island = false) {
  if (!G.world || !Number.isFinite(a) || !Number.isFinite(b)) return;
  const row = { a, b, island, name: typeof name === 'string' ? name.trim().slice(0, 180) : '', at: Date.now() };
  G.world.teleports = [row, ...recentTeleports().slice(0, limit - 1)];
  emit('save:request', {});
}
