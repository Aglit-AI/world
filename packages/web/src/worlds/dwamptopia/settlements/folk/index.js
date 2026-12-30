// =============================================================================
// World: folk/index.js
// The townsfolk who joined after the first nine: who they are (folk/cast.js), how their day goes (folk/day.js), what they say to the
// player and to each other. Their bodies come from anime/folk/looks.js, their voices from barks.js, fights and fright from townfight.js.
//
// They are ordinary NPCS entries, added here once the land is built. (Every NPC that is in data.js when the land is made gets a flat
// place of its own; adding these there would change the shape of the world for everyone and disagree with the server.)
//
// What a player keeps: G.quests.flags.folk_met_<id>, folk_ask_<id> (the day their request was last done), folk_story_<id> (how much of
// their story was told), folk_told_<id> (the day of the last part). Main loop: update(dt), after quests.update.
// =============================================================================
import { setJob } from '../../../../mechanics/gestures/jobs.js';
import { floorAt, doorWay } from '../chapel/plan.js';
import { G, on, emit, heightAt, hashStr, gatherNodes, reservedZones, itemCount, grant, activeHeroId, weaponByUid } from '../../../../core.js';
import { NPCS, DIALOGUES, SHOPS, ITEMS, WEATHER, WEAPONS } from '../../content/data.js';
import { modelOf, LOOKS } from '../../../../characters/folk/looks.js';
import { PEOPLE } from './cast.js';
import { planOf, whereAt } from './day.js';
import { tellsOf } from './news.js';
import { camps } from './camp.js';
import { move as ride, report, ahead } from '../riders/index.js';

const NEAR = 95, HOLD = 3.4, REACH = 17;              // metres: people are moved at all; they stop for the player; talk between two is heard
const recs = new Map();                              // id -> { p, plan, npc, x, z, held, anim, inside, orig }
const pick = (a) => a[(Math.random() * a.length) | 0];
const flags = () => G.quests.flags;
const today = () => G.time.day | 0;
const wetness = () => { const w = G.env && G.env.weather, d = WEATHER[w]; return w === 'storm' ? 2 : (d && d.wet) || w === 'snow' || w === 'ashfall' ? 1 : 0; };
let ready = false, chat = null, chatCd = 12, seenWeather = '', remarkCd = 20, talkingTo = null, scan = 0;

// ---- what they say to the player --------------------------------------------------------------------------------------------------
/** Today's request, or null when it is already done. It changes every day and is the same for everybody. */
export function askOf(p) { if (!p.asks || !p.asks.length || flags()['folk_ask_' + p.id] === today()) return null; return p.asks[(today() + hashStr(p.id)) % p.asks.length]; }
const payOf = (a) => a.pay || Math.round((ITEMS[a.item].price || (ITEMS[a.item].sell || 10) * 2) * a.n * 1.5 / 5) * 5;
const nameOf = (id, n) => n + ' ' + ITEMS[id].name;
const weaponOf = () => { const h = G.party.heroes[activeHeroId()], w = weaponByUid(h && h.weapon); return w ? WEAPONS[w.id] : null; };

/** Behind the counter of their second job just now? */
const atWork = (p) => !!p.job && recs.get(p.id).doing === 'work';
function hello(p) {
  const f = flags(), out = [], me = p.id, h = G.time.hours;
  if (!f['folk_met_' + me]) return ((atWork(p) && p.job.first) || p.first).map((t) => [me, t]);
  if (atWork(p)) return [[me, p.job.hello[(today() + (h | 0)) % p.job.hello.length]]];
  const w = G.env.weather, wx = p.weather && (p.weather[w] || (wetness() && p.weather.rain));
  if (wx && G.time.day * 24 + h > 0 && hashStr(me + today()) % 3 !== 0) out.push([me, wx]);
  else if (h < 9 && p.morning) out.push([me, p.morning]);
  else if ((h > 19 || h < 4) && p.evening) out.push([me, p.evening]);
  else out.push([me, p.hello[(today() + (h > 13 ? 1 : 0)) % p.hello.length]]);
  return out;
}
/** Conversations are read when they open, so they know the weather, the day and what the player carries. */
function script(p) {
  const id = p.id, D = (k) => 'folk_' + id + (k ? '_' + k : ''), say = (k, lines, extra) => { DIALOGUES[D(k)] = Object.defineProperties({}, { lines: { get: lines, enumerable: true }, ...extra }); };
  const story = () => { const n = flags()['folk_story_' + id] | 0; return p.story && n < p.story.length && flags()['folk_told_' + id] !== today() ? n : -1; };
  say('', () => hello(p), {
    choices: { enumerable: true, get() {
      const a = askOf(p), c = [];
      if (a) c.push(itemCount(a.item) >= a.n ? { text: 'Give ' + nameOf(a.item, a.n) + '.', goto: D('thanks'), actions: [['take', a.item, a.n], ['glint', payOf(a)], ['flag', 'folk_paid']] } : { text: 'Do you need anything?', goto: D('ask') });
      if (atWork(p)) c.push({ text: p.job.text, actions: [['openShop', p.job.shop]] });
      if (SHOPS[id]) c.push({ text: p.shopText || 'What do you sell?', actions: [['openShop', id]] });
      for (const s of p.does || []) c.push({ text: s.text, goto: s.say ? D('does_' + s.act[0][0]) : undefined, actions: s.act });
      if (story() >= 0 && flags()['folk_met_' + id]) c.push({ text: p.storyText || 'Tell me about yourself.', goto: D('story') });
      c.push({ text: 'Heard any news?', goto: D('news') }, { text: 'Goodbye.' });
      return c.slice(0, 6);
    } },
  });
  for (const s of p.does || []) if (s.say) say('does_' + s.act[0][0], () => [[id, s.say]]);
  say('ask', () => { const a = askOf(p); return a ? [[id, a.text], [id, a.where || 'No hurry. Today is fine.']] : [[id, 'All done for today, thank you.']]; });
  say('thanks', () => [[id, (lastAsk[id] || askOf(p) || {}).thanks || 'Thank you. That is exactly right.']]);
  say('news', () => { const own = p.gossip || [], q = tellsOf(p); return [[id, q && (today() + hashStr(id)) % 3 !== 2 ? q : own[(today() + hashStr(id)) % own.length]]]; });
  say('story', () => { const n = story(); if (n >= 0) telling = { id, n, day: today() }; const s = p.story[telling && telling.id === id ? telling.n : 0]; return (Array.isArray(s) ? s : [s]).map((t) => [id, t]); });
}
let telling = null; const lastAsk = {};

// ---- one person as the game knows them ----------------------------------------------------------------------------------------------
const HATS = new Set(['ferrin_vale', 'nettie_sedge', 'dovie_reed', 'halden_broke']);      // brims wide enough for the rain: no umbrella (gestures/)
function register(p) {
  const s = p.ride ? [0, p.home.x, p.home.z, p.home.yaw] : p.day.find((e) => e[1] !== 'in');
  if (p.shop) SHOPS[p.id] = { id: p.id, name: p.shop.name, keeper: p.id, stock: p.shop.stock };
  NPCS[p.id] = { id: p.id, name: p.name, title: p.title, x: s[1], z: s[2], yaw: s[3], showWhen: null, model: modelOf(p.id), folk: true, rainHat: HATS.has(p.id), child: !!p.child, age: p.age, timid: !!p.timid, talk: [{ when: null, dialogue: 'folk_' + p.id }], services: [], barks: p.barks, ...(p.shop ? { shop: p.id } : {}), ...(p.fighter ? { fighter: p.fighter } : {}) };
  script(p);
  recs.set(p.id, { p, plan: planOf(p), npc: null, x: s[1], z: s[2], held: false, anim: '', inside: false, orig: null, sayCd: 0, ox: 0, oz: 0 });
}
function unblock(npc) { if (npc._obs) { try { G.sys.world.removeObstacle(npc._obs); } catch (_) { /* the world was rebuilt */ } npc._obs = 0; } }
function block(npc) { if (!npc._obs) { try { npc._obs = G.sys.world.addObstacle({ x: npc.x, z: npc.z, r: 0.4 }) || 0; } catch (_) { npc._obs = 0; } } }
function say(npc, text, t = 3.6) { const b = npc._bark; b.text = text; b.t = t; npc.bark = b; npc._barkCd = Math.max(npc._barkCd || 0, 9); }
function anim(r, name) { const h = r.npc.humanoid; if (!h || (r.anim === name && r.npc._anim === name)) return; r.anim = name; r.npc._anim = name; h.seatH = name === 'sit' ? 0.1 : null; try { h.setAnim(name); } catch (_) { /* a missing pose is no reason to stop */ } }
/** townfight.js wraps update() while somebody runs, hides or fights: then they are not ours to move. */
function theirs(r) {
  const h = r.npc.humanoid; if (!h) return false;
  if (!r.orig || r.body !== h) { const F = G.sys.townfight, q = F && F.recs.find((o) => o.id === r.npc.id); if (q && q.state !== 'post') return true; r.orig = h.update; r.body = h; }      // met in the middle of a fight: wait for its own update
  return h.update !== r.orig;
}

const POSE = { eat: 'sit', rest: 'sit', watch: 'idle', work: 'idle', chat: 'idle', play: 'idle', shelter: 'idle', sleep: 'idle' };
function move(r, dt, wet, hx, hz) {
  if (r.p.ride) { const n = r.npc; ride(r, dt, { talking: talkingTo === n.id, theirs: theirs(r), d0: Math.hypot(n.x - hx, n.z - hz) }); return; }
  const npc = r.npc, w = whereAt(r.plan, G.time.hours, wet), d0 = Math.hypot(npc.x - hx, npc.z - hz), h = npc.humanoid;
  if (theirs(r)) return;
  const talking = talkingTo === npc.id, inChat = chat && (chat.a === r || chat.b === r);
  const go = doorWay(npc.x, npc.z, w.x, w.z) || w; let dx = go.x - npc.x, dz = go.z - npc.z, far = Math.hypot(dx, dz);
  const out = d0 > 60 || !h;                                                   // nobody is looking closely: be where the clock says
  r.held = !out && (talking || inChat || (d0 < HOLD && far > 0.3 && far < 30)) && !(w.inside && d0 > HOLD && !talking);
  let step = 0;
  if (!r.held && far > 0.04 && !(r.stuckAt === w.i && !w.walking && far < 6 && !out)) {
    step = out || far > 45 ? far : Math.min(far, (far > 3 ? Math.max(2.6, r.plan.pace * 1.6) : r.plan.pace) * dt);
    npc.x += dx / far * step; npc.z += dz / far * step;
    // someone who fell behind walks the same way the clock went, but never through a wall
    if (!out && G.sys.world.resolveCircle && step < 1) { const q = G.sys.world.resolveCircle(npc.x, npc.z, 0.3, _q); if (q && q.hit && Math.hypot(q.x - npc.x, q.z - npc.z) < 0.6) { npc.x = q.x; npc.z = q.z; } }
    if (!out && Math.hypot(go.x - npc.x, go.z - npc.z) > far - step * 0.25) r.stuckT = (r.stuckT || 0) + dt; else r.stuckT = 0;
    if (r.stuckT > 0.7) { r.stuckAt = w.i; r.stuckT = 0; }                       // a bush stands on the very spot: here is good enough
  }
  if (w.walking || r.stuckAt !== w.i) { if (r.stuckAt !== undefined && r.stuckAt !== w.i) r.stuckAt = undefined; }
  const gone = far - step < 0.25 || (r.stuckAt === w.i && !w.walking), moving = step > 0.0005 && !out && !(gone && !w.walking);
  const inside = w.inside && gone && !talking;
  if (moving || r.x !== npc.x || r.z !== npc.z) {
    npc.y = heightAt(npc.x, npc.z) + floorAt(npc.x, npc.z); r.x = npc.x; r.z = npc.z; npc._it.x = npc.x; npc._it.y = npc.y; npc._it.z = npc.z; if (h) h.root.position.set(npc.x, npc.y, npc.z);
    if (npc._obs && Math.hypot(npc.x - r.ox, npc.z - r.oz) > 0.15) unblock(npc);
  }
  if (inside !== r.inside || (inside && npc.visible)) { r.inside = inside; npc.visible = !inside; npc._it.enabled = !inside; if (h) h.root.visible = !inside; if (inside) { unblock(npc); npc.bark = null; } }
  if (inside) return;
  if (!moving && !npc._obs) { block(npc); r.ox = npc.x; r.oz = npc.z; }
  npc.def.yaw = moving ? Math.atan2(dx, dz) : inChat ? Math.atan2(chat.other(r).npc.x - npc.x, chat.other(r).npc.z - npc.z) : w.yaw;
  if (moving && h && d0 < 49) { npc.yaw = npc.def.yaw; h.root.rotation.y = npc.yaw; }      // no walking sideways because the player is close
  r.doing = moving ? 'walk' : w.doing;
  if (talking || npc._waveT > 0) return;
  anim(r, moving ? (r.plan.pace > 2.2 ? 'run' : 'walk') : inChat && chat.speaker === r ? 'talk' : d0 < HOLD ? 'idle' : POSE[w.doing] || 'idle');
}
const _q = { x: 0, z: 0, hit: false };

// ---- talk between two of them ---------------------------------------------------------------------------------------------------------
function startChat(hx, hz) {
  const f = [];
  for (const r of all) { if (!r.p.chats || !r.npc.visible || r.npc.down || r.inside || r.doing === 'walk' || theirs(r) || Math.hypot(r.npc.x - hx, r.npc.z - hz) > REACH) continue;
    for (const c of r.p.chats) { const o = G.npcs.find((n) => n.id === c.with); if (!o || !o.visible || o.down || !o.humanoid || Math.hypot(o.x - r.npc.x, o.z - r.npc.z) > (c.reach || 7)) continue; if (c.when === 'wet' && !wetness()) continue; if (c.when === 'night' && G.time.hours > 5 && G.time.hours < 19) continue; f.push([r, o, c]); } }
  if (!f.length) return;
  const [a, o, c] = f[(today() * 7 + ((G.time.hours * 3) | 0)) % f.length], b = recs.get(o.id) || { npc: o, guest: true };
  chat = { a, b, lines: c.lines, i: -1, t: 0, speaker: null, other: (r) => (r === a ? b : a) };
}
function runChat(dt, hx, hz) {
  if (Math.hypot(chat.a.npc.x - hx, chat.a.npc.z - hz) > REACH + 8 || talkingTo || G.combat.inCombat || !chat.a.npc.visible || !chat.b.npc.visible || chat.a.npc.down || chat.b.npc.down || (chat.b.guest ? false : theirs(chat.b))) { chat = null; chatCd = 25; return; }
  chat.t -= dt; if (chat.t > 0) return;
  if (++chat.i >= chat.lines.length) { chat = null; chatCd = 45 + Math.random() * 40; return; }
  const text = chat.lines[chat.i], first = chat.i % 2 === 0; chat.speaker = first ? chat.a : chat.b; chat.t = 1.5 + text.length * 0.055; say(chat.speaker.npc, text, chat.t - 0.1);
}

// ---- things they notice ---------------------------------------------------------------------------------------------------------------
function remark(near) {
  const wx = G.env.weather, r = pick(near), p = r.p; let t = '';
  if (wx !== seenWeather) { const f = near.filter((q) => q.p.weather && q.p.weather[wx]); seenWeather = wx; if (f.length) { const q = pick(f); say(q.npc, q.p.weather[wx]); return true; } }
  const W = weaponOf(), day = today();
  if (r.gearDay !== day && W && p.gear) { r.gearDay = day; t = p.gear[W.type] || (W.rarity >= 4 && p.gear.fine) || p.gear.any; }
  else if (r.doingSaid !== r.doing && p.doing && p.doing[r.doing]) { r.doingSaid = r.doing; t = pick(p.doing[r.doing]); }
  if (!t) return false; say(r.npc, t); return true;
}

// ---- the frame ----------------------------------------------------------------------------------------------------------------------------
const all = [], close = [];
function bind() { all.length = 0; for (const n of G.npcs) { const r = recs.get(n.id); if (r) { r.npc = n; r.inside = false; r.orig = null; r.anim = ''; all.push(r); } } chat = null; }
export function update(dt) {
  if (!ready || G.mode === 'title' || G.mode === 'boot') return;
  if (!all.length || all[0].npc !== G.npcs.find((n) => n.id === all[0].p.id)) bind();
  if (!all.length) return;
  const hx = G.player.pos.x, hz = G.player.pos.z, wet = wetness(); close.length = 0;
  scan++;
  for (let i = 0; i < all.length; i++) {
    const r = all[i], d = Math.hypot(r.npc.x - hx, r.npc.z - hz);
    if (d > NEAR && (scan + i) % 60) continue;                                  // far away: once a second is plenty
    if (d > 40 && !r.p.ride && (scan + i) % 3) continue;
    move(r, d > 40 && !r.p.ride ? dt * 3 : dt, wet, hx, hz);
    if (d < 11 && r.npc.visible && r.npc.humanoid && !theirs(r)) close.push(r);
  }
  camps.update(dt, G.time.hours);
  if (G.mode !== 'play') return;
  if (chat) runChat(dt, hx, hz); else if ((chatCd -= dt) <= 0) { chatCd = 6; startChat(hx, hz); }
  if ((remarkCd -= dt) <= 0) remarkCd = close.length && !chat && !G.combat.inCombat && remark(close) ? 22 : 4;
}

/** Everyday movements (gestures/): what they do at work and while talking. Not named: chosen from the title. */
const JOB = {
  wren_oddy: { work: ['letter', 'letter', 'think', 'eat'], talk: ['point', 'laugh', 'think'] }, bartle_munn: { work: ['sweep', 'bowl', 'think'], talk: ['laugh', 'think', 'point'] },
  sabina_crook: { work: ['lantern', 'think', 'lantern'], talk: ['think', 'laugh', 'bow'] }, pip_tansy: 'child', ferrin_vale: { work: ['think', 'sip', 'map'], talk: ['think', 'point', 'bow'] },
  nettie_sedge: 'gardener', corin_ashby: { work: ['think', 'sip', 'point'], talk: ['think', 'laugh', 'point'] }, dovie_reed: { work: ['write', 'kneel', 'write'], talk: ['point', 'laugh', 'think'] },
  halden_broke: { work: ['think', 'bowl', 'sip'], talk: ['bow', 'laugh', 'think'] }, zephine_kort: { work: ['point', 'think', 'map'], talk: ['point', 'laugh', 'clap'] },
  oren_slake: { work: ['think', 'hammer', 'sip'], talk: ['think', 'point', 'laugh'] }, sunniva_dray: { work: ['hammer', 'dig', 'think'], talk: ['laugh', 'point', 'think'] }, mirelle_ash: 'gardener',
  tovald_skree: { work: ['map', 'stir', 'shiver'], talk: ['laugh', 'point', 'clap'] }, ysanne_toll: { work: ['bell', 'think', 'bell'], talk: ['think', 'bow'] },
  quill_haverby: 'scholar', nomi_larkwell: { work: ['write', 'sip', 'think'], talk: ['laugh', 'point', 'bow'] }, rook_dannick: 'guard', magda_thole: 'keeper', cobb_merriday: { work: ['stir', 'sip', 'bowl'], talk: ['laugh', 'clap', 'point'] },
  ash: { work: ['think'], talk: [] }, cindy: { work: ['think'], talk: [] },                // their hands stay on the bars
};
export function init(ctx) {
  for (const id in JOB) setJob(id, JOB[id]);
  try { reservedZones(); gatherNodes(); } catch (err) { console.warn('[folk] the land is not ready', err); }       // both are read from NPCS once: before ours join
  for (const p of PEOPLE) { if (!LOOKS[p.id]) { console.error('[folk] ' + p.id + ' has no body in anime/folk/looks.js and stays away'); continue; } register(p); }
  camps.init(ctx, PEOPLE.filter((p) => recs.has(p.id)));
  on('dialogue:open', (e) => { talkingTo = e && recs.has(e.npcId) ? e.npcId : null; if (talkingTo) { const a = askOf(recs.get(talkingTo).p); if (a) lastAsk[talkingTo] = a; } });
  on('dialogue:close', () => {
    const id = talkingTo, f = flags(); talkingTo = null; if (!id) return;
    f['folk_met_' + id] = true;
    if (f.folk_paid) { delete f.folk_paid; f['folk_ask_' + id] = today(); const a = lastAsk[id]; if (a && a.gift) grant(a.gift, 1, 'quest'); emit('folk:thanks', { id }); }
    if (telling && telling.id === id) { const p = recs.get(id).p; f['folk_story_' + id] = telling.n + 1; f['folk_told_' + id] = telling.day; if (telling.n + 1 === p.story.length && p.gift) grant(p.gift[0], p.gift[1] || 1, 'quest'); telling = null; }
  });
  on('game:start', () => { all.length = 0; chat = null; seenWeather = G.env.weather; });
  ready = true;
  if (G.npcs.length && G.mode !== 'title') console.warn('[folk] the game began before the townsfolk were ready: they appear the next time it starts');
}
/** For checks and the console: where everybody is now. */
export const list = () => all.map((r) => ({ id: r.p.id, x: +r.npc.x.toFixed(1), z: +r.npc.z.toFixed(1), doing: r.doing, inside: r.inside }));
export const riders = report, rideAhead = (id, sec) => ahead(recs.get(id), sec);
