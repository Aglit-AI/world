// =============================================================================
// Aglitica — wardrobe/astra.js
// Astra, the wardrobe's model reader, in the browser. Off unless the game server says it is on for this player
// (GET /wardrobe/astra → { live: true }). Public players and servers without a model route keep the plain reader
// in words.js. The browser holds no keys or addresses: it only asks its own game server, which checks the answer
// again. Whatever comes back passes astraRead here and the look check in panel.js before anything is shown.
// =============================================================================
import { setReader } from './panel.js';
import { astraRead, ASTRA_LIMITS } from './astra-form.js';

const ROUTE = '/wardrobe/astra';
let live = false;

async function status() {
  try {
    const r = await fetch(ROUTE, { credentials: 'same-origin', signal: AbortSignal.timeout(3000) });
    if (!r.ok) return false;
    const s = await r.json();
    return !!(s && s.live === true);
  } catch (err) { return false; }
}

async function astra(text, { hero, look }) {
  if (!live) return null;
  try {
    const r = await fetch(ROUTE, {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: String(text || '').slice(0, ASTRA_LIMITS.text), hero: String(hero || '').slice(0, 24), look }),
      signal: AbortSignal.timeout(ASTRA_LIMITS.ms),
    });
    if (!r.ok) { if (r.status === 404 || r.status === 403) live = false; return null; }
    const body = await r.text();
    if (body.length > ASTRA_LIMITS.answer) return null;
    const j = JSON.parse(body);
    return astraRead(typeof j.answer === 'string' ? j.answer : JSON.stringify(j));
  } catch (err) { return null; }
}

if (typeof location !== 'undefined' && /^https?:$/.test(location.protocol)) {
  status().then((on) => { live = on; if (on) setReader(astra); });
}
