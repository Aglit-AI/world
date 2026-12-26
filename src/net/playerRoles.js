// The four base classes and fallback calculation are shared across destinations.
const roles = ['rally', 'frost', 'thunder', 'ward'];
const assigned = new Map([
  ['sorrel','rally'], ['niv','frost'], ['tock','thunder'], ['maren','ward'],
]);
export const roleNames = { rally:'Battle song', frost:'Frost snare', thunder:'Thunder stun', ward:'Great shield' };
export function roleOf(id) {
  if (assigned.has(id)) return assigned.get(id);
  let n = 0;
  for (const c of id || '') n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return roles[n % roles.length];
}
