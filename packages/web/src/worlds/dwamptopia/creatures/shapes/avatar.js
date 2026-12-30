// =============================================================================
// shapes/avatar.js — one creature worn by one player (me, a friend, or the one in the picker). It loads the figure, keeps the
// state every figure is moved by, and turns the hero's attacks into the creature's own motions.
//   st: { x, y, z, yaw, speed, vy, turn, state, ground, climb, fight, night, act, step() }
//   st.act: null or { name, t, dur, hit, u: 0..1 up to the blow, v: 0..1 after it, p: 0..1 over all }; the blow falls when the hero's does
// =============================================================================
import { G, heightAt } from '../../../../core.js';
import { closeEnough, surface, contact } from '../../../../mechanics/move/contacts.js';
import { kitOf } from '../../equipment/arms.js';
import { KIND } from './kinds.js';
import { wings } from './flight.js';
import { say } from './sound.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function defOf(hero, kind, i, weapon) {
  const kit = kitOf(hero, weapon);
  if (!kit) return null;
  if (kind === 'normal') return kit.normal[(i | 0) % kit.normal.length];
  if (kind === 'charged') return (i && kit.charged.alts?.[i]) || kit.charged;
  return kind === 'skill' || kind === 'ult' ? kit[kind] : null;
}

export function makeAvatar(choice, scene, options) {
  const kind = KIND[choice.s]; let flap, fig = null, gone = false, yaw0 = null, was = 'ground', quiet = 0;
  let offset=0;
  const st = { x: 0, y: 0, z: 0, yaw: 0, speed: 0, vy: 0, turn: 0, state: 'ground', ground: 0, climb: 0, fight: false, night: 0, act: null, step() { if (quiet <= 0) voice('step', 0.12); } };
  const voice = (what, vol = 0.45) => { const n = kind.voice[what]; if (n) say(n, st.x, st.z, { pitch: kind.voice.pitch * (0.95 + Math.random() * 0.1), vol }); };
  const a = {
    kind, choice, st, failed: false,
    get ready() { return !!fig; }, get root() { return fig ? fig.root : null; }, get tall() { return fig ? fig.tall : kind.tall; },
    setLook(k) { a.choice = choice = { s: choice.s, k }; if (fig && fig.setLook) fig.setLook(k); },
    /** One of the hero's attacks began. */
    attack(name, dur, hit) { st.act = { name, t: 0, dur: Math.max(0.2, dur), hit: Math.max(0.05, Math.min(hit, dur * 0.8)), u: 0, v: 0, p: 0 }; voice(name); },
    begin(hero, how, i, weapon) {
      const d = defOf(hero, how, i, weapon); if (!d) return; const m = kind.moves, name = how === 'normal' ? m.normal[(i | 0) % m.normal.length] : m[how];
      a.attack(name, d.dur, d.hits && d.hits.length ? d.hits[0].t : d.dur * 0.35);
    },
    stop() { st.act = null; },
    /** Everything in st but turn, ground and act is set by the caller. at: how far the hero's attack is, when that is known. */
    update(dt, at) {
      if (!fig) return; const ac = st.act; quiet -= dt;
      const w = yaw0 === null || !(dt > 0) ? 0 : wrap(st.yaw - yaw0) / dt; yaw0 = st.yaw; st.turn += (Math.max(-8, Math.min(8, w)) - st.turn) * (1 - Math.exp(-9 * dt));
      st.ground = st.floor !== undefined ? st.floor : Math.max(heightAt(st.x, st.z), 0); st.night = (G.env && G.env.night) || 0;
      if (st.state !== was) {
        if (was === 'plunge' && st.state !== 'dead') a.attack(kind.moves.plunge, 0.6, 0.01); else if (st.state === 'air' && st.vy > 4) voice('jump', 0.3); else if (was === 'air' && st.state === 'ground') voice('step', 0.25);
        was = st.state;
      }
      if (ac) {
        ac.t = at === undefined ? ac.t + dt : at; ac.u = clamp01(ac.t / ac.hit); ac.v = clamp01((ac.t - ac.hit) / (ac.dur - ac.hit)); ac.p = clamp01(ac.t / ac.dur);
        if (ac.t >= ac.dur || st.state === 'dead' || st.state === 'hitstun' || st.state === 'dash') st.act = null;
      }
      const airborne = st.state === 'glide' && st.y > st.ground + 0.04;
      if (!airborne) flap?.(0,'ground');
      // Ground custom bodies at the footprint, leaving saddle height, flight,
      // native poses and all simulation coordinates under their own controllers.
      const y=st.y;
      st.footing=st.floor===undefined && !options?.portrait && !st.bench && st.rideH==null &&
        st.state==='ground' && closeEnough(st.x,y,st.z,22);
      if (st.footing && !kind.npc && kind.id!=='rileyna') {
        const floor=surface(st.x,st.z,y,true);
        const rise=(floor??y)-y;
        offset=Math.max(rise,offset+(rise-offset)*(1-Math.exp(-24*dt)));
        st.y+=offset;
        if (floor!=null && !fig.hasShadow && kind.variant==null && !kind.hover && kind.gait!=='flit') {
          const r=Math.max(.16,Math.min(.57,kind.r||.34));
          contact(fig.root,0,st.x,floor,st.z,st.yaw,r,r*1.23);
        }
      } else offset=0;
      fig.update(dt, st);
      st.y=y;
      if (!options?.portrait && !fig.nativeWings && airborne) {
        const broad = kind.boss || kind.species === 'hushfin' || kind.id === 'hushfin';
        flap ??= wings(fig.wingMount || fig.root, fig.tall || kind.tall, kind.accent,
          kind.species ? 0.43 : kind.npc ? 0.72 : 0.59, broad ? 2.05 : kind.npc ? 1.1 : 1.42);
        flap(dt, st.state);
      }
    },
    show(v) { if (!v) flap?.(0,'ground'); if (fig) fig.root.visible = v; },
    dispose() { gone = true; if (fig) fig.dispose(); fig = null; },
  };
  kind.load().then((m) => { if (gone) return; fig = m.make(kind, choice, scene, options); fig.root.visible = false; }).catch((err) => { a.failed = true; console.warn('[shapes] ' + kind.id + ' is not available', err); });
  return a;
}
