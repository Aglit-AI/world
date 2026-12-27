import { createHash, createPublicKey, verify } from 'node:crypto';
import { freeBase, foldName } from './worlds.mjs';

export function deviceFor(proof, nonce) {
  if (!nonce || typeof proof?.pub !== 'string' || proof.pub.length !== 88 ||
      typeof proof.sig !== 'string' || proof.sig.length !== 88) return null;
  try {
    const raw = Buffer.from(proof.pub,'base64'), sig = Buffer.from(proof.sig,'base64');
    if (raw.length !== 65 || raw[0] !== 4 || sig.length !== 64) return null;
    const key = createPublicKey({ format:'jwk', key:{ kty:'EC', crv:'P-256',
      x:raw.subarray(1,33).toString('base64url'), y:raw.subarray(33).toString('base64url') } });
    if (verify('sha256', Buffer.from('world-guest-v1/' + nonce), { key, dsaEncoding:'ieee-p1363' }, sig))
      return createHash('sha256').update(raw).digest('hex');
  } catch { /* malformed or unsupported client, ordinary temporary guest */ }
  return null;
}
export const DAY = 86400000;
// A bounded fallback for a local world without a journey database.
export function temporaryNames() {
  const leases = new Map();
  return (device, main, active) => {
    const now = Date.now();
    for (const [key, v] of leases) if (v.until <= now) leases.delete(key);
    const taken = new Set();
    for (const [key,v] of leases) if (device !== key) taken.add(foldName(v.main));
    const prev = leases.get(device);
    const wanted = prev && foldName(main) === prev.request ? prev.main : main;
    const name = freeBase(wanted, key => active.has(key) || taken.has(key));
    if (device && (prev || leases.size < 4096) && !active.has(foldName(wanted)))
      leases.set(device, { main:name, request:foldName(main), until:now+DAY });
    return name;
  };
}
