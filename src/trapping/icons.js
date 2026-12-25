// Shared silhouettes for the item picker and Inventory.
import {TRAPS,HUSH} from './rules.js';
const L = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const PIC = {
  snare: '<path class="a" d="M17.6 6.2c1.7-2.4 3.6-2.6 4.4-2.4 0 2-1 3.8-3.3 4.1z"/><g ' + L + '><ellipse cx="11" cy="14" rx="8" ry="4.8"/><path d="M4.8 11.2c2 1.8 3.6 6.5 6.2 7.6M9 9.4c2 1.6 5 6 7.2 8M17.2 10.8c.7-1.6 1-3 .8-4.6"/></g>',
  pit: '<ellipse class="a" cx="12" cy="13" rx="9.2" ry="4.6"/><ellipse cx="12" cy="14" rx="6.4" ry="2.9" fill="#1c1420"/><g ' + L + '><path d="M5 13.4 15 9.6M8.6 16.8l10.6-3.2M9 4.2l3 3 3-3M12 2v5"/></g>',
  bun: '<path class="a" d="M3.500 14c0-4.600 3.700-7.500 8.500-7.500s8.500 2.900 8.500 7.500c0 2.800-3.500 4.500-8.500 4.500S3.500 16.800 3.500 14z"/><g ' + L + '><path d="M3.500 14c0-4.600 3.700-7.500 8.500-7.500s8.500 2.900 8.500 7.500c0 2.800-3.500 4.500-8.500 4.500S3.500 16.800 3.500 14zM12 6.500c0-1.800 1-3 2.600-3.300"/></g><circle cx="9" cy="10.500" r="1.200" fill="#e0526e"/><circle cx="13" cy="9.600" r="1.200" fill="#e0526e"/><circle cx="15.800" cy="12" r="1.200" fill="#e0526e"/>',
  net: '<path class="a" d="M4 18C4 9.5 7.6 5 12 5s8 4.5 8 13z" opacity=".55"/><g ' + L + '><path d="M4 18C4 9.5 7.6 5 12 5s8 4.5 8 13zM9 5.8C7.6 9 7.6 14 8.6 18M15 5.8c1.4 3.2 1.4 8.2.4 12.2M5.4 10.6h13.2M4.2 14.6h15.6"/></g>',
};
PIC.potion = '<path class="a" d="M7 14.500h10a5.200 5.200 0 1 1-10 0Z"/><g ' + L + '><path d="M10 3.200h4M10.600 3.200v5.200a6 6 0 1 0 2.800 0V3.200"/></g>';
export const pic = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + PIC[k] + '</svg>';

const traps = new Map(Object.values(TRAPS).map(t => [t.item, t]));
export function trapIcon(id) {
  const trap = traps.get(id);
  if (!trap && id !== HUSH.item) return '';
  return '<svg class="ic trap-art" viewBox="0 0 24 24" aria-hidden="true" style="--ic:' +
    (trap ? trap.color : '#ffc66e') + '">' + PIC[trap ? trap.id : 'bun'] + '</svg>';
}
