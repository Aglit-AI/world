// Aglit World server — addr.mjs
// One name per visitor for limits. An IPv4 address counts alone; an IPv6 address counts by its /64, since one home or phone gets a whole /64.
// '' when the value is not an address: callers then refuse in public mode and never fall back to a shared name.
import { isIP } from 'node:net';

/** '203.0.113.7' -> '203.0.113.7' · '::ffff:203.0.113.7' -> '203.0.113.7' · '2001:db8:1:2:aa::1' -> '2001:db8:1:2::/64' · junk -> '' */
export function addrKey(raw) {
  let a = String(raw == null ? '' : raw).trim();
  if (a.length > 64) return '';
  if (a.startsWith('[') && a.endsWith(']')) a = a.slice(1, -1);
  const z = a.indexOf('%'); if (z >= 0) a = a.slice(0, z);
  const v4 = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(a); if (v4) a = v4[1];
  const kind = isIP(a);
  if (kind === 4) return a;
  if (kind !== 6) return '';
  const [head, tail = ''] = a.toLowerCase().split('::');
  const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  if (t.length && t[t.length - 1].includes('.')) t.splice(t.length - 1, 1, '0', '0');   // embedded IPv4 sits in the low 64 bits
  if (h.length && h[h.length - 1].includes('.')) h.splice(h.length - 1, 1, '0', '0');
  const full = a.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
  if (full.length !== 8) return '';
  return full.slice(0, 4).map((p) => parseInt(p, 16).toString(16)).join(':') + '::/64';
}
