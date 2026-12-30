// monsters/lowlands/impact.js — what a blow of theirs does to the ground and the air, drawn with the shared kit of great fights (src/worlds/dwamptopia/battles/epic/EPIC.md),
// which follows the quality, flash and shake settings. The bodies say when (kit.js: heard). The danger circles and the damage are the
// game's own (enemies.js); nothing here changes a fight. Small foes raise dust and sparks; only the two great ones shake the ground.
import { G, heightAt } from '../../../../../core.js';
import * as fx from '../../../../../rendering/fx.js';
import * as epic from '../../../battles/epic/index.js';

const DRY = { quernling: 1, ashkite: 1, flintpeck: 1, whorlbore: 1, lintelgrim: 1 }, soil = (e) => (DRY[e.def.model.kind] ? '#ecca9e' : '#d8d6cf');      // the ground they live on
const NEAR = 42, at = { x: 0, y: 0, z: 0 };             // farther away nobody sees dust
/** A place on the ground: metres ahead of the monster and to its side, the way it faces. */
function spot(e, ahead, side) { const s = Math.sin(e.yaw), c = Math.cos(e.yaw); at.x = e.x + s * ahead + c * side; at.z = e.z + c * ahead - s * side; at.y = Math.max(0, heightAt(at.x, at.z)); return at; }
const dust = (e, ahead = 0, side = 0, scale = 1, n = 5, color) => { const q = spot(e, ahead, side); epic.dust(q.x, q.z, { r: 0.35 * scale, power: 0.32 * scale, n, up: 1.2, color: color || soil(e) }); };
const land = (e, scale, ahead = 0) => { const q = spot(e, ahead, 0); epic.dust(q.x, q.z, { r: 0.55 * scale, power: 0.38 * scale, n: 7 * scale, up: 0.9, color: soil(e) }); };
const wet = (e, scale, ahead = 0) => { const q = spot(e, ahead, 0); try { fx.spawn('splash', { x: q.x, y: q.y + 0.05, z: q.z, scale }); } catch { /* a missing effect must not stop a monster */ } };
const ring = (e, r, color, dur = 0.4, ahead = 0) => { const q = spot(e, ahead, 0); epic.ring(q.x, q.z, { r, dur, color }); };
const spark = (e, ahead, up, color = '#ffd98a', n = 10, power = 0.5) => { const q = spot(e, ahead, 0); epic.sparks(q.x, q.y + up, q.z, { n, power, color }); };
const jolt = (e, power) => { const d = Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z); if (d < 16) epic.kick(power * (1 - d / 16)); };
const slam = (e, power, color, ahead = 0, more = {}) => { const q = spot(e, ahead, 0); epic.impact(q.x, q.z, { power, color, ...more }); };

/** kind -> moment, or attack:moment -> what is seen */
const SHOW = {
  lillop: {
    'skid:hit': (e) => wet(e, 0.9), 'skid:end': (e) => { wet(e, 1.1); dust(e, 0.4, 0, 0.8, 4); },
    'tip:hit': (e) => wet(e, 0.7, 0.5), 'bonk:down': (e) => { land(e, 1.1, 0.7); wet(e, 0.8, 0.7); ring(e, 1.7, '#8fe6cf', 0.32, 0.7); jolt(e, 0.08); },
    splat: (e) => { wet(e, 1.5); ring(e, 2, '#8fe6cf', 0.45); }, gone: (e) => dust(e, 0, 0, 0.7, 4),
  },
  tottereed: {
    'spike:down': (e) => { land(e, 1.25, 2.5); ring(e, 1.8, '#ffd9a0', 0.32, 2.5); spark(e, 2.5, 0.25, '#ffe2a8', 14, 0.6); jolt(e, 0.14); }, 'spike:free': (e) => dust(e, 2.3, 0, 0.8, 5),
    'twirl:sweep': (e) => { dust(e, 1.5, 1.1, 0.9, 4); dust(e, -1.5, -1.1, 0.9, 4); }, 'fluff:hit': (e) => dust(e, 0, 0, 1.1, 7, '#fff6e2'),
    knee: (e) => dust(e, 0.9, 0.5, 0.9, 5), thud: (e) => { land(e, 1.4); ring(e, 2.4, '#ffd9a0', 0.4); dust(e, 0, 0, 1.3, 10, '#fff6e2'); jolt(e, 0.1); }, gone: (e) => dust(e, 0, 0, 1, 5),
  },
  mirebellow: {
    'blast:hit': (e) => { dust(e, 1.8, 0.7, 1.2, 5); dust(e, 1.8, -0.7, 1.2, 5); ring(e, 2.2, '#cdb4ff', 0.35, 1.4); spark(e, 1.6, 0.7, '#a9e6ff', 14, 0.6); jolt(e, 0.16); },
    'flump:down': (e) => { land(e, 2); wet(e, 1.6); dust(e, 0.8, 1.5, 1.3, 5); dust(e, 0.8, -1.5, 1.3, 5); }, step: (e) => dust(e, 0.6, 0, 0.6, 2),
    'gasp:end': (e) => land(e, 1.5), flop: (e) => { land(e, 1.9); ring(e, 2.8, '#cdb4ff', 0.45); jolt(e, 0.12); }, gone: (e) => dust(e, 0, 0, 1.3, 6),
  },
  quernling: {
    'trundle:spin': (e) => { dust(e, -0.9, 0.4, 0.9, 4); dust(e, -0.9, -0.4, 0.9, 4); }, 'trundle:roll': (e) => { dust(e, -0.7, 0.4, 1.1, 4); dust(e, -0.7, -0.4, 1.1, 4); }, 'trundle:end': (e) => land(e, 1.2),
    'topple:down': (e) => { land(e, 1.7); ring(e, 2.4, '#ffc08a', 0.36); spark(e, 0.6, 0.4, '#ffe2a8', 14, 0.6); jolt(e, 0.2); }, 'grit:hit': (e) => { spark(e, 0.8, 0.8, '#ffe2a8', 7, 0.4); dust(e, 0.9, 0, 0.9, 4); },
    clack: (e) => spark(e, 0, 0.8, '#ffe2a8', 14, 0.6), plop: (e) => { land(e, 1.4); dust(e, 0, 1.3, 1, 4); dust(e, 0, -1.3, 1, 4); }, gone: (e) => dust(e, 0, 0, 1, 5),
  },
  ashkite: {
    'stoop:low': (e) => { dust(e, 0, 0, 1, 5); dust(e, -1.2, 0.8, 0.8, 3); dust(e, -1.2, -0.8, 0.8, 3); }, settle: (e) => { land(e, 1.2); spark(e, 0, 0.3, '#ff9a4a', 6, 0.25); }, gone: (e) => dust(e, 0, 0, 1, 5),
  },
  flintpeck: {
    'dart:hit': (e) => dust(e, -0.5, 0, 1, 5), 'dart:end': (e) => dust(e, 0.3, 0, 0.8, 4), 'peck:down': (e) => { spark(e, 1.1, 0.3, '#ffe2a8', 7, 0.4); dust(e, 1.1, 0, 0.7, 4); }, 'strike:scrape': (e) => spark(e, 0.9, 0.12, '#ff9a4a', 7, 0.4),
    tap: (e) => spark(e, 0.8, 0.1, '#ffe2a8', 7, 0.4), thump: (e) => land(e, 1.2), gone: (e) => dust(e, 0, 0, 0.8, 4),
  },
  whorlbore: {
    'under:hit': (e) => land(e, 1.5), burst: (e) => { land(e, 1.9); ring(e, 2.6, '#a9c4ff', 0.36); jolt(e, 0.18); }, 'whirl:sweep': (e) => { dust(e, 1.2, 0.8, 1, 4); dust(e, -1.2, -0.8, 1, 4); }, 'spit:hit': (e) => dust(e, 1, 0, 0.8, 4),
    topple: (e) => { land(e, 1.5); jolt(e, 0.1); }, gone: (e) => dust(e, 0, 0, 1, 5),
  },
  ferrygrudge: {
    'haymaker:down': (e) => slam(e, 0.35, '#ffd9a0', 3.2), 'capsize:down': (e) => { slam(e, 0.7, '#9fe3ff', 0, { r: 6 }); wet(e, 2.4); },
    'ram:run': (e) => { dust(e, -1.6, 1, 1.4, 4); dust(e, -1.6, -1, 1.4, 4); }, 'ram:end': (e) => slam(e, 0.4, '#ffd9a0', 1.5), 'bail:down': (e) => wet(e, 1.4, 1.6),
    sink: (e) => { slam(e, 0.75, '#ffd36a', 0, { r: 6 }); wet(e, 2.6); }, gone: (e) => { dust(e, 1, 0, 1.8, 7); dust(e, -1, 0, 1.8, 7); },
  },
  lintelgrim: {
    'stamp:down': (e) => slam(e, 0.45, '#ffb27a', 1.8, { stone: '#c9674a', dusty: '#e8b48a', crack: true }), 'quake:down': (e) => slam(e, 0.85, '#ff9a4a', 0, { stone: '#c9674a', dusty: '#e8b48a' }), 'glare:hit': (e) => spark(e, 1.4, 2.8, '#ff9a4a', 14, 0.6),
    step: (e) => { dust(e, 0.4, 1.5, 1, 3); dust(e, 0.4, -1.5, 1, 3); }, stone: (e) => slam(e, 0.4, '#ffd9a0', 1.3, { stone: '#e58a5c', dusty: '#e8b48a' }), ruin: (e) => slam(e, 0.95, '#ffb27a', 0, { stone: '#c9674a', dusty: '#e8b48a' }), gone: (e) => dust(e, 0, 0, 2, 8),
  },
};
/** kit.js calls this. The spark where a hero's blow lands is the game's own already. */
export function cue(e, word, id) {
  if (Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) > NEAR || G.settings.quality === 'low' && word === 'step') return;
  const s = SHOW[e.def.model.kind], f = s && (s[id + ':' + word.replace(/\d$/, '')] || s[word]); if (f) f(e);
}
/** Something is swung: a trail from its inner to its outer end, in the world. Every frame while it swings. */
export function swing(e, name, a, b, color) { if (Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) < NEAR) epic.trail(e.id + name, a.x, a.y, a.z, b.x, b.y, b.z, { color, life: 0.2 }); }
/** A great foe gathers strength: a glow that grows, k 0..1. */
export function gather(e, a, k, color, r) { if (Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) < NEAR * 1.5) epic.glow(e.id + 'glow', a.x, a.y, a.z, k, { color, r }); }
