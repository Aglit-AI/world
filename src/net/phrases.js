// =============================================================================
// Aglit World — net/phrases.js
// The ready-made phrases strangers in a shared world can say to each other. Only the id travels; every window shows its own words.
// =============================================================================
import { PHRASES } from './protocol.js';

export const WORDS = {
  hello: 'Hello!',
  thanks: 'Thank you.',
  follow: 'Follow me.',
  wait: 'Wait for me.',
  help: 'Help, please!',
  ready: 'Ready when you are.',
  nice: 'Well done.',
  careful: 'Careful!',
  here: 'Over here.',
  bye: 'Goodbye.',
};
export const words = (id) => (PHRASES.includes(id) ? WORDS[id] : '');
