// Used by the picker, local combat and the room's validated action handler.
const roles = ['rally', 'frost', 'thunder', 'ward'];
const assigned = new Map([
  ['sorrel','rally'], ['niv','frost'], ['tock','thunder'], ['maren','ward'],
  ['npc_dave','rally'], ['choirhen','rally'], ['bellmother','ward'], ['bramblemaw','ward'],
  ['sahur','thunder'], ['christcrane','ward'], ['dondolo','thunder'], ['veyrhowl','frost'], ['enemy_zean','frost'], ['noctyra','thunder'],
]);
export const roleNames = { rally:'Battle song', frost:'Frost snare', thunder:'Thunder stun', ward:'Great shield' };
export function roleOf(id) {
  if (assigned.has(id)) return assigned.get(id);
  let n = 0;
  for (const c of id || '') n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return roles[n % roles.length];
}
