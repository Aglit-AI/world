// =============================================================================
// mount/model.js — the Cat Horse: takes its shapes from form.js and poses them.
// Horse-sized body, a cat's face, ears, paws, whiskers and tail, a soft mane.
// Each moving part is one toon mesh with an ink outline.
// Figure space: facing +z, ground at y 0, back about 1.15 m (x look.size).
// =============================================================================
import * as THREE from 'three';
import { addOutline, disposeTree } from '../../rendering/toon.js';
import { paintMat, solid } from '../../worlds/dwamptopia/creatures/wildlife/body.js';
import { cleanLook } from './look.js';
import { form, P, TAILS } from './form.js';

const TAU = Math.PI * 2, BODY_P = P.body;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** Build one Cat Horse. Returns { root, look, seatY, tick(dt, st), setDetail(level), dispose() }. */
export function buildCatHorse(lookIn) {
  const look = cleanLook(lookIn), F = form(look), mat = paintMat();
  const root = new THREE.Group(); root.name = 'cathorse';
  const fig = new THREE.Group(); fig.scale.setScalar(look.size); root.add(fig);
  const outlines = [], fine = [];
  /** One part, turning about its pivot `at` (measured from its parent's). */
  function piece(tris, parent, at, ink, flip) {
    const grp = new THREE.Group(), m = new THREE.Mesh(solid(tris), mat); grp.position.fromArray(at); m.castShadow = ink > 0; if (flip) m.scale.x = -1;
    if (ink) outlines.push(addOutline(m, ink));
    grp.add(m); parent.add(grp); return grp;
  }
  const body = piece(F.body, fig, BODY_P, 0.021), head = piece(F.head, body, sub(P.head, BODY_P), 0.02);
  const face = piece(F.face, head, [0, 0, 0], 0), lids = piece(F.lids, head, [0, 0, 0], 0); lids.visible = false;
  fine.push(piece(F.fine, head, [0, 0, 0], 0));
  const ears = [1, -1].map((s, i) => piece(F.ears[i], head, sub([s * P.ear[0], P.ear[1], P.ear[2]], P.head), 0.016));
  const legs = P.legs.map((at, i) => piece(i < 2 ? F.fore : F.hind, body, sub(at, BODY_P), 0.02, at[0] < 0));
  // tail: a chain of nested segments
  const T = TAILS[look.tail] || TAILS.long, segs = [], tailRoot = new THREE.Group(); tailRoot.position.fromArray(sub(P.tail, BODY_P)); body.add(tailRoot);
  F.tail.forEach((l, i) => segs.push(piece(l, i ? segs[i - 1] : tailRoot, [0, 0, i ? -T.L : 0], 0.018)));
  tailRoot.rotation.x = T.root;
  segs.forEach((s, i) => { s.rotation.x = T.bend[i]; });

  // ---- animation ----
  const A = { t: Math.random() * 10, ph: 0, amp: 0, gal: 0, air: 0, crouch: 0, swim: 0, wasAir: false, blink: 2 + Math.random() * 3, twitch: [0, 0], twT: [1, 2.5], look: 0, detail: 0 };
  const TROT = [0, Math.PI, Math.PI, 0], GALLOP = [0, 0.55, 3.3, 3.95];
  /** st = { speed (m/s), air (bool), vy, swim (bool), still (bool), fight (bool) } */
  function tick(dt, st) {
    st = st || {};
    A.t += dt;
    const sp = st.speed || 0, moving = sp > 0.35, k = 1 - Math.exp(-dt * 8);
    A.gal += ((sp > 7 && !st.swim ? 1 : 0) - A.gal) * k;
    A.swim += ((st.swim ? 1 : 0) - A.swim) * k;
    A.air += ((st.air && !st.swim ? 1 : 0) - A.air) * (1 - Math.exp(-dt * 12));
    if (A.wasAir && !st.air) A.crouch = Math.min(0.16, 0.05 + Math.abs(st.vy || 0) * 0.012);    // soft cat landing
    A.wasAir = !!st.air;
    A.crouch *= Math.exp(-dt * 5);
    const target = st.swim ? 0.55 : moving ? Math.min(0.78, 0.26 + sp * 0.055) : 0;
    A.amp += (target - A.amp) * k;
    const rate = st.swim ? 1.3 : A.gal > 0.5 ? 1.9 + sp * 0.06 : 1.1 + sp * 0.26;
    if (moving || st.swim || A.amp > 0.02) A.ph = (A.ph + dt * rate * TAU) % (TAU * 100);
    // legs
    for (let i = 0; i < 4; i++) {
      const off = TROT[i] + (GALLOP[i] - TROT[i]) * A.gal;
      let a = Math.sin(A.ph + off) * A.amp;
      const tuck = i < 2 ? -0.95 : 0.85;
      a += (tuck - a) * A.air;
      if (A.crouch > 0.01) a += (i < 2 ? 0.6 : -0.6) * A.crouch;
      // The planted paw should carry the body through the stance half of a
      // stride. Shorten the leg on its return instead of swinging a rigid peg.
      const swing = Math.max(0,Math.cos(A.ph + off)) * A.amp * (1-A.air) * (1-A.swim);
      legs[i].rotation.x = a;
      legs[i].rotation.z = (i%2 ? -1 : 1) * (.065*swing + .14*A.air);
      legs[i].scale.y = 1 - .19*swing - .14*A.air - .7*A.crouch;
      legs[i].position.z = P.legs[i][2] - BODY_P[2] + .066*swing;
    }
    // body: bob, gallop rocking, landing crouch, breathing
    const bob = Math.abs(Math.sin(A.ph * (A.gal > 0.5 ? 1 : 2))) * A.amp * (0.035 + 0.05 * A.gal);
    body.position.y = BODY_P[1] + bob - A.crouch * 0.8;
    body.rotation.x = A.gal * Math.sin(A.ph) * 0.08 - A.air * Math.max(-0.25, Math.min(0.25, (st.vy || 0) * 0.025)) - A.swim * 0.12;
    body.rotation.z = .044*A.amp*Math.sin(A.ph)*(1-A.air);
    body.scale.y = 1 + Math.sin(A.t * 1.8) * 0.01 * (moving ? 0.3 : 1);
    // head: steady while running, looks about when idle, up out of water
    if (st.still) A.look += (Math.sin(A.t * 0.37) * 0.35 + Math.sin(A.t * 0.13) * 0.2 - A.look) * dt;
    else A.look *= Math.exp(-dt * 3);
    head.rotation.set(-body.rotation.x * 0.7 - A.swim * 0.25 + Math.sin(A.ph * 2) * A.amp * 0.04, A.look, Math.sin(A.t * 0.5) * 0.04 * (st.still ? 1 : 0));
    // ears: perk at rest, flatten in a gallop or a fight, twitch now and then
    for (let e = 0; e < 2; e++) {
      A.twT[e] -= dt;
      if (A.twT[e] <= 0) { A.twT[e] = 1.5 + Math.random() * 4; A.twitch[e] = 1; }
      A.twitch[e] *= Math.exp(-dt * 9);
      const s = e ? -1 : 1;
      ears[e].rotation.x = -0.75 * A.gal - (st.fight ? 0.45 : 0) + (st.still ? 0.08 : 0);
      ears[e].rotation.z = -s * Math.sin(A.twitch[e] * 9) * 0.25 * A.twitch[e] - s * 0.3 * A.gal;
    }
    // tail: lazy waves at rest, streams behind at speed
    if (A.detail < 2 || ((A.t * 30) | 0) % 2 === 0) {
      const wave = moving ? 0.12 : 0.22, wf = moving ? 4 : 1.6;
      tailRoot.rotation.x = T.root * (1 - 0.55 * A.gal) - A.swim * 0.5 + Math.sin(A.t * wf) * 0.05;
      for (let i = 0; i < segs.length; i++) {
        segs[i].rotation.x = T.bend[i] * (1 - 0.6 * A.gal) + Math.sin(A.t * wf - i * 0.7) * wave * 0.35;
        segs[i].rotation.y = Math.sin(A.t * wf * 0.8 - i * 0.65) * wave * (1 + i * 0.25);
      }
    }
    // blink
    A.blink -= dt;
    if (A.blink <= 0) A.blink = 2.5 + Math.random() * 4;
    const open = Math.min(1,Math.abs(A.blink-.08)/.08);
    lids.visible = open < .28; face.visible = !lids.visible;
    face.scale.y = .25+.75*open;
    face.position.y = .158*(1-face.scale.y);
  }
  /** 0 full, 1 drop whiskers, 2 also drop outlines and halve the tail's work. */
  function setDetail(level) {
    if (level === A.detail) return;
    A.detail = level;
    for (const f of fine) f.visible = level < 1;
    for (const o of outlines) o.visible = level < 2;
  }
  return {
    root, look, tick, setDetail,
    get saddleLift() { return (body.position.y - BODY_P[1] + 0.42 * (body.scale.y - 1)) * look.size; },
    seatY: 1.47 * look.size,              // top of the saddle, where the rider sits
    headY: 2.0 * look.size,
    dispose() { if (root.parent) root.parent.remove(root); disposeTree(root); },
  };
}
