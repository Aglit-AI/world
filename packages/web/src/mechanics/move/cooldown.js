import { NET } from '../../net/protocol.js';
import { t } from '../../i18n.js';

// Maps can pause the simulation. Measure elapsed time independently of frames.
const production = globalThis.location?.origin === 'https://world.aglit.ai';
let readyAt = 0;
export function traveled(ms = NET.TELEPORT_MS) {
  if (production) readyAt = performance.now() + ms;
}
export function travelWait() {
  const count = Math.ceil((readyAt - performance.now()) / 1000);
  return count > 0 ? t('map.cooldown', {
    one: 'Wait {count} second before traveling again.',
    other: 'Wait {count} seconds before traveling again.',
  }, { count }) : '';
}
