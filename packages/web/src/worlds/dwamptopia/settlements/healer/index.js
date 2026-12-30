// =============================================================================
// World: healer/index.js
// Jichen in the game: their entry among the villagers, what they say, and "Heal us": everybody of the party full, up again and free of
// harmful effects. Alone the game keeps the rules of who.js itself; in a shared world the server decides (server/healer.mjs) and this
// file only asks and shows. Nothing typed into "Say something" can heal: the button is the only way. JICHEN.md describes it.
// =============================================================================
import { G, on, emit, reservedZones, gatherNodes, heroStats } from '../../../../core.js';
import { NPCS, DIALOGUES } from '../../content/data.js';
import { setJob } from '../../../../mechanics/gestures/jobs.js';
import { healed } from '../../equipment/potions/look.js';
import { JICHEN, HEAL_US, WORDS } from './who.js';
import { MODEL, dress } from './look.js';
import { build } from './place.js';

const ID = JICHEN.id, now = () => performance.now() / 1000, flags = () => G.quests.flags;
const live = () => { const n = G.sys.net; return n && n.live ? n : null; };
const pick = (l, n = 0) => l[((G.time.day | 0) + n) % l.length];
let until = 0, asked = 0, answers = 0, place = null;
const left = () => Math.ceil(until - now());
const party = () => G.party.members.map((id) => ({ id, h: G.party.heroes[id] })).filter((p) => p.h);
const well = () => party().every((p) => p.h.hp >= heroStats(p.id).maxHp) && !Object.keys(G.partyFx.statuses).length;
const npc = () => (G.npcs || []).find((n) => n.id === ID);
function say(text, t = 4.5) { const n = npc(); if (!n || !n._bark) return; n._bark.text = text; n._bark.t = t; n.bark = n._bark; n._barkCd = Math.max(n._barkCd || 0, 12); }

// ---- the conversation ----------------------------------------------------------------------------------------------------
const lines = (get, extra = {}) => Object.defineProperties({}, { lines: { enumerable: true, get: () => get().map((t) => [ID, t]) }, ...extra });
function hello() {
  const h = G.time.hours, w = G.env && G.env.weather;
  if (!flags().jichen_met) return WORDS.first;
  if (!well()) return [pick(WORDS.hurt, answers)];
  return [h > 21 || h < 5 ? WORDS.night : w === 'rain' || w === 'storm' ? WORDS.rain : pick(WORDS.hello, h > 13 ? 1 : 0)];
}
function talk() {
  DIALOGUES.jichen_idle = lines(hello, { choices: { enumerable: true, get: () => [
    left() > 0 ? { text: 'Heal us', goto: 'jichen_rest' } : well() ? { text: 'Heal us', goto: 'jichen_well' } : { text: 'Heal us', actions: [['flag', 'jichen_ask']] },
    { text: 'What do you do here?', goto: 'jichen_how' }, { text: 'Goodbye.' }] } });
  DIALOGUES.jichen_rest = lines(() => [WORDS.rest.replace('{n}', Math.max(1, left()))]);
  DIALOGUES.jichen_well = lines(() => [WORDS.well]);
  DIALOGUES.jichen_how = lines(() => WORDS.how);
}

// ---- healing -------------------------------------------------------------------------------------------------------------
/** Everybody of this party: full, up, no harmful effects. */
function mend(own) {
  G.sys.combat.reviveAll(1);
  if (G.sys.fx) { const p = G.player.pos; G.sys.fx.spawn('ring', { x: p.x, y: p.y, z: p.z, radius: 2.2, dur: 0.7, color: '#9fe8b4' }); G.sys.fx.spawn('heal', { x: p.x, y: p.y, z: p.z, follow: G.player }); }
  emit('toast', { text: own ? 'Everybody is well again.' : 'Jichen healed your party along.', kind: 'good' });
}
const no = (code, s) => { if (code === 'rest') until = now() + (s || 1); say(code === 'rest' ? WORDS.rest.replace('{n}', Math.max(1, Math.ceil(s || 1))) : WORDS[code] || WORDS.far); };
function healUs() {
  const n = live(), p = G.player.pos;
  if (n) { if (now() - asked > 1.5) { asked = now(); if (!n.link.send({ t: 'jichen' })) say(WORDS.down); } return; }
  if (left() > 0) return no('rest', left());
  if (G.combat.inCombat) return no('fight');
  if (Math.hypot(p.x - JICHEN.x, p.z - JICHEN.z) > HEAL_US.REACH) return no('far');
  until = now() + HEAL_US.WAIT; mend(true); thank();
}
function thank() { say(pick(WORDS.done, answers++)); const n = npc(); if (n && G.sys.gestures) G.sys.gestures.act(n, 'bow'); }
/** The server's word: { no, left? } or { p: who asked, l: the slots that are healed }. */
function hear(m) {
  const n = live(); if (!n) return;
  if (m.no) { asked = 0; return no(m.no, m.left); }
  if (m.p === n.you) { asked = 0; until = now() + HEAL_US.WAIT; }
  for (const s of m.l) if (s === n.you) mend(m.p === n.you); else { const f = n.heroes.get(s); if (f && f.seen && !f.hidden) healed(f, 1); }
  thank();
}

export function init(ctx) {
  if (!dress()) { console.error('[healer] the wardrobe cannot dress Jichen yet: they stay away'); return; }
  try { reservedZones(); gatherNodes(); } catch (err) { console.warn('[healer] the land is not ready', err); }       // both are read from NPCS once: before Jichen joins
  NPCS[ID] = { ...JICHEN, showWhen: null, model: MODEL, talk: [{ when: null, dialogue: 'jichen_idle' }], services: [] };
  setJob(ID, { work: ['sip', 'think', 'write', 'think'], talk: ['think', 'laugh', 'bow'] });
  talk(); place = build(ctx.scene, JICHEN);
  on('net:jichen', hear);
  on('dialogue:close', () => { const f = flags(); if (f.jichen_ask) { delete f.jichen_ask; healUs(); } });
  on('dialogue:open', (e) => { if (e && e.npcId === ID) flags().jichen_seen = true; });
  on('game:start', () => { until = 0; delete flags().jichen_ask; });
}
export function update(dt) {
  if (!place || G.mode === 'title' || G.mode === 'boot') return;
  const p = G.player.pos; place(dt, Math.hypot(p.x - JICHEN.x, p.z - JICHEN.z));
  if (flags().jichen_seen && !flags().jichen_met && !(G.dialogue && G.dialogue.active)) flags().jichen_met = true;
}
