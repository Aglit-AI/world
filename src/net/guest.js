// This key can sign a room challenge only. It cannot sign in or read a journey.
const algorithm = { name: 'ECDSA', namedCurve: 'P-256' };
let cached;
async function getPair() {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('world.guest', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('keys');
    req.onsuccess = () => resolve(req.result);
    req.onerror = req.onblocked = () => reject(new Error('Guest storage unavailable'));
  });
  try {
    const read = candidate => new Promise((resolve, reject) => {
      const tx = db.transaction('keys', candidate ? 'readwrite' : 'readonly');
      const store = tx.objectStore('keys'), req = store.get('device');
      req.onsuccess = () => { if (!req.result && candidate) store.put(candidate,'device'); };
      tx.oncomplete = () => resolve(req.result || candidate);
      tx.onabort = () => reject(tx.error);
    });
    return await read() || await read(await crypto.subtle.generateKey(algorithm, false, ['sign','verify']));
  } finally { db.close(); }
}
const encode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
export async function guestProof(nonce) {
  if (!nonce || !globalThis.crypto?.subtle || !globalThis.indexedDB) return;
  try {
    const pair = await (cached ??= getPair());
    const data = new TextEncoder().encode('world-guest-v1/' + nonce);
    const sig = await crypto.subtle.sign({ name:'ECDSA', hash:'SHA-256' }, pair.privateKey, data);
    return { pub: encode(await crypto.subtle.exportKey('raw',pair.publicKey)), sig: encode(sig) };
  } catch { cached = null; }
}
