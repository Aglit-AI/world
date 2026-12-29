import {inWater,canSummon} from '../pet/travel.js';
// =============================================================================
// World: pet/index.js
// Everybody's own slime. It is there from the first minute, in old saves too, and is kept with the journey in G.world.pet (see look.js).
//   getLook() / setLook(look)     the look of the player's slime; setLook cleans it, shows it and saves it
//   openStyler({ onDone })        the page on which it is changed (styler.js); true when it opened
//   buildSlime(look)              just a figure, for a picture or the opening
//   makeCompanion(look, host, { scene })   a friend's slime that follows a friend's figure (follow.js)
// =============================================================================
import { G, on, emit, heightAt } from '../core.js';
import { cleanLook, sameLook, DEFAULT_LOOK, randomLook } from './look.js';
import { buildSlime as build, tick } from './model.js';
import { makeCompanion } from './follow.js';
import * as styler from './styler.js';
import * as cannon from './cannon.js';
import * as wings from './wings.js';
import * as soar from './soar.js';
import * as friends from './friends.js';

export { build as buildSlime, makeCompanion, cleanLook };
let scene = null, pet = null, post = null, still = 0, checkT = 0, playing = false, fightT = 0;
const _h = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, air: false, still: true, fight: false }, AIR = { glide: 1, climb: 1, swim: 0 };

/** The hero as the pet sees them. */
function hero() {
  const p = G.player; _h.x = p.pos.x; _h.y = p.pos.y; _h.z = p.pos.z; _h.yaw = p.yaw; _h.vx = p.vel.x; _h.vz = p.vel.z;
  const high = p.pos.y - Math.max(heightAt(p.pos.x, p.pos.z), 0); _h.air = !p.grounded && p.state !== 'swim' && (high > 2.6 || (!!AIR[p.state] && high > 0.8)); _h.still = still > 0.7; _h.fight = fightT > 0; return _h;
}
const sound = (name, vol = 0.5) => { const a = G.sys.audio; if (a && a.play) a.play(name, { x: pet.s.x, z: pet.s.z, vol }); };

export const getLook = () => cleanLook(G.world && G.world.pet);
/** Any input is cleaned first. save: false only shows it (the styler, while trying things out). */
export function setLook(look, { save = true } = {}) {
  const l = cleanLook(look, getLook()); if (pet) { pet.setLook(l); if (post) post.label = l.name; }
  if (save && G.world) { const was = G.world.pet;
    if (was?.stay && !l.stay) emit('pet:select',{kind:'slime'});
    G.world.pet = l; if (!was || !sameLook(cleanLook(was), l)) { emit('pet:changed', { look: l }); emit('save:request', {}); } }
  return l;
}
export const isOpen = () => styler.isOpen();
export function openStyler(opts = {}) { return !!pet && playing && styler.open({ pet, getLook, setLook, hero }, opts); }

// The carry module can still play the landing reaction.
export function stroke() {
  if(!pet)return false;
  pet.mood('happy',2.6); pet.jump(2.6); pet.wobble(.8); pet.burst(6);
  sound('chime',.35); return true;
}
// Match follow.choose's vertical allowance. A follower outside a narrow
// underground floor can be standing on the landscape overhead.
const withinPetHeight = () => Math.abs(pet.s.y - G.player.pos.y) <= 1.6;
function use() {
  const journal=G.sys.wildlife?.journal;
  if (!post.enabled || !withinPetHeight() || !journal?.meet({id:'pet_slime',name:'Slime'})) return false;
  post.enabled = false;
  if (G.focus === post) G.focus = null;
  return true;
}
/** carry/ (TEAMS.md): the companion, to hold it. While pet.s.held is set this module leaves it to carry/. */
export const companion = () => pet;
/** Only offered when nothing else is, and only to somebody who turns to the slime. */
function offered() {
  const journal = G.sys.wildlife?.journal;
  if (!journal || journal.seen('pet_slime')) return false;
  if (!pet.fig.root.visible || G.mode !== 'play' || G.combat.inCombat || G.uiHold || _h.air || pet.s.moving) return false;
  const p = G.player, dx = pet.s.x - p.pos.x, dz = pet.s.z - p.pos.z, d = Math.hypot(dx, dz); if (d > 2.7 || still < 0.12) return false;
  const a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - p.yaw), Math.cos(Math.atan2(dx, dz) - p.yaw))); if (a > (d < 1.1 ? 1.6 : 0.95)) return false;
  for (const it of G.interactables) if (it !== post && it.kind !== 'mount' && it.enabled && !it.auto && Math.hypot(it.x - p.pos.x, it.z - p.pos.z) < 3.4 + (it.radius || 0)) return false; return true;
}

function start(event) {
  cannon.clear();
  // A title edit belongs to this entry only. Restores keep the saved
  // follower status, including a slime deliberately left at home.
  const pending=G.sys.titlepick?.starterForGame?.(G.world.pet);
  const saved=G.world.pet?getLook():null;
  const l=pending&&!event?.returning
    ? cleanLook({...pending,stay:saved?.stay??false})
    : saved||randomLook();
  if(event?.isNew)l.stay=false;
  playing=true;G.world.pet=l;pet.setLook(l);
  if(!saved||(pending&&!event?.returning&&!sameLook(saved,l))){
    emit('pet:changed',{look:l});emit('save:request',{});
  }
  pet.s.born=false;still=1;fightT=0;
  // The destination sets the final spawn point after game:start. Join on its first frame.
  pet.show(false);
  post = { id: 'pet', kind: 'pet', x: 0, y: 0, z: 0, radius: 0.1, prompt: 'Examine', label: l.name, enabled: false, auto: false, obj: null, ref: null, _m: null, use }; G.interactables.push(post);
}
const near = (p, r) => !p || !Number.isFinite(p.x) || Math.hypot(p.x - pet.s.x, p.z - pet.s.z) < r;
const seen = () => playing && !!pet && pet.fig.root.visible;
export function init(ctx) {
  scene = ctx.scene; wings.init(scene); friends.init({ scene, look: () => { const l = getLook(); if (l.stay) return null; delete l.name; delete l.stay; return l; } }); pet = makeCompanion(DEFAULT_LOOK, hero, { scene, mine: true }); pet.show(false); styler.init(ctx);
  on('game:start', start);
  on('pet:select', ({kind})=>{
    if(kind!=='slime' && !getLook().stay) setLook({stay:true});
  });
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { playing = false; cannon.clear(); styler.close(); pet.show(false); soar.clear(); } });
  on('player:teleport', () => { cannon.clear(); if (playing) pet.s.born = false; still = 1; });
  const glad = (t, spin) => () => { if (!seen()) return; pet.mood('happy', t); pet.jump(3.8); pet.burst(5, pet.trail); if (spin) pet.s.spin = 1; };
  on('chest:opened', (p) => { if (seen() && near(p, 14)) glad(2.4)(); }); on('hero:levelup', (p) => { if (p && p.heroId === G.player.heroId) glad(3, true)(); });
  on('shard:collected', glad(2)); on('shrine:solved', glad(2.6, true)); on('boss:defeated', glad(3.5, true)); on('quest:completed', glad(2.4)); on('waypoint:activated', glad(2.4));
  on('hit', (p) => { if (seen() && p && p.target === 'hero' && p.amount > 0) { pet.mood('worry', 2.6); if (pet.s.swellV > -1) pet.wobble(0.5); } }); on('hero:down', () => { if (seen()) pet.mood('worry', 5); });
  on('env:phase', (p) => { if (seen() && p && p.phase === 'night') { pet.mood('sleep', 1.4); pet.wobble(0.5); } });
}
/** Try things: be here now. */
export function call() { if (!playing || !pet || getLook().stay || !canSummon(G,'pet_slime')) return false; pet.join(); return true; }

function ready(){
  const p=G.player;
  return playing && G.mode==='play' && !G.uiHold && !styler.isOpen() && !G.sys.space &&
    !pet.look.stay && !pet.s.held && !G.combat.inCombat && !G.env.indoors &&
    p.grounded && !p.ride && !p.deck && !p.seat && !p.action && !p.climb?.on &&
    !(p.carryMul && p.carryMul!==1) && !inWater(G);
}
export function canUplift(){return !cannon.busy() && ready()}
export function uplift(){
  if(!canUplift())return false;
  cannon.summon(scene,pet);
  return true;
}

/** main.js, every frame after the hero has moved. The styler runs while the rest of the game stands still. */
export function update(dt) {
  if (!pet || !playing) return;
  if(cannon.busy())cannon.update(dt,ready());
  if (styler.isOpen()) return;
  if (G.mode !== 'play' && G.mode !== 'dialogue' && G.mode !== 'dead' && !(G.sys.net && G.sys.net.live)) return;
  const p = G.player, look = pet.look, v = Math.hypot(p.vel.x, p.vel.z); still = v > 0.4 || p.action ? 0 : still + dt; fightT = G.combat.inCombat ? 2.5 : fightT - dt; tick(dt); friends.update(dt);
  if (look.stay || (G.sys.real && inWater(G) && !pet.s.held)) { if (pet.fig.root.visible) pet.show(false); post.enabled = false; return; }
  if (pet.s.held) { soar.rest(pet.s); post.enabled = false; return; }   // carry/ places and updates a held slime (TEAMS.md)
  if (!pet.fig.root.visible) { pet.show(true); pet.s.born = false; }
  pet.update(dt); pet.fig.glow(G.env.night || 0);
  const c = G.cam, close = Math.hypot(c.x - pet.s.x, c.y - pet.s.y - 0.5, c.z - pet.s.z) < 1.25 * look.size; pet.fig.body.visible = !close;          // never fills the picture
  post.x = pet.s.x; post.y = pet.s.y; post.z = pet.s.z;
  if (!withinPetHeight()) {
    post.enabled = false;
    if (G.focus === post) G.focus = null;
    return;
  }
  checkT -= dt; if (checkT <= 0) { checkT = 0.15; post.enabled = offered(); if (!G.interactables.includes(post)) G.interactables.push(post); } else if (post.enabled && (G.combat.inCombat || v > 0.4)) post.enabled = false;
}
/** After the camera of the game: the styler has its own, and its own clock. True while it is open. */
export function frame(dt) { wings.frame(dt); if (!styler.isOpen()) return false; tick(dt); styler.update(dt); return true; }
