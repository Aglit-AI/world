// Aglit World server — addr.mjs
// One name per visitor for limits. An IPv4 address counts alone; an IPv6 address counts by its /64, since one home or phone gets a whole /64.
// Inside a Tailscale network (fd7a:115c:a1e0::/48) every device has exactly one address and all share a /64: there the whole address counts.
// netKey gives the /48 such a /64 lies in, for limits that one visitor with many /64s must not multiply.
// '' when the value is not an address: callers then refuse in public mode and never fall back to a shared name.
import { isIP } from 'node:net';

const TAILNET = 'fd7a:115c:a1e0';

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
  const parts = full.map((p) => parseInt(p, 16).toString(16));
  if (parts.slice(0, 3).join(':') === TAILNET) return parts.join(':');
  return parts.slice(0, 4).join(':') + '::/64';
}

/** The wider network a name from addrKey belongs to, for a second and looser count beside the address itself: a home line or a tunnel
 *  hands one visitor a whole /56 or /48 of IPv6, hundreds of /64s. '2001:db8:1:2::/64' -> '2001:db8:1::/48'.
 *  '' for IPv4 and inside a Tailscale network, where one address is one visitor and there is nothing wider to count. */
export function netKey(key) {
  const m = /^([0-9a-f]{1,4}:[0-9a-f]{1,4}:[0-9a-f]{1,4}):[0-9a-f]{1,4}::\/64$/.exec(typeof key === 'string' ? key : '');
  return m ? m[1] + '::/48' : '';
}
