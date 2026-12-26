// The server and the optional character system share these role overrides.
import { roleOf as baseRole } from './playerRoles.js';
export { roleNames } from './playerRoles.js';

const assigned = new Map([
  ['npc_dave','rally'], ['choirhen','rally'], ['bellmother','ward'], ['bramblemaw','ward'],
  ['sahur','thunder'], ['christcrane','ward'], ['dondolo','thunder'], ['veyrhowl','frost'], ['enemy_zean','frost'], ['noctyra','thunder'],
]);
export function roleOf(id) {
  return assigned.get(id) ?? baseRole(id);
}
