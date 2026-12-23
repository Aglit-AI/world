// =============================================================================
// Aglitica - armposes.js
// A hero's own skill and burst while they carry somebody else's kind of weapon. The move stays theirs (Sorrel still rushes, Niv still
// throws, Tock still calls the storm, Maren still plants her garden); only what the hands do with the weapon is different.
// Keyed poses in the form of ATTACKS in player.js, under the name 'skill@<own type>' / 'ult@<own type>' of the type that is carried.
// Pure data.
// =============================================================================
export const ownType = (h) => (h.model && h.model.weapon && h.model.weapon.type) || h.wtype;
/** Name of the pose set for h's animation: its own, or the one for a borrowed weapon. */
export const poseName = (h, name) => ((name === 'skill' || name === 'ult') && ownType(h) !== h.wtype ? name + '@' + ownType(h) : name);

// The anime body plays some of these from clips. A clip of the hero's own weapon still fits these borrowed ones; the rest is keyed below.
const CLIP_FITS = { 'skill@sword': ['bow', 'focus'], 'ult@sword': ['glaive', 'bow', 'focus'], 'skill@bow': ['focus'] };
/** Whose attack clips to play: a weapon type, or '' for the keyed poses. */
export function lentClips(h, name) {
  const p = poseName(h, name); if (p === name) return h.wtype;
  return CLIP_FITS[p] && CLIP_FITS[p].includes(h.wtype) ? ownType(h) : '';
}

const HAND = ['wrx', 'wry', 'wrz'];
/** The same body, without the turn of a weapon in the right hand. */
const bare = (keys) => keys.map(([t, p, snap]) => { const q = { ...p }; for (const k of HAND) delete q[k]; return snap ? [t, q, 1] : [t, q]; });

// the left hand throws while the right one keeps the weapon low and out of the way
const TOSS = { len: 0.6, keys: [
  [0.15, { by: -0.15, kl: 0.8, kr: 0.8, alx: -0.9, alz: 0.35, el: 0.5, bry: 0.3, arx: 0.35, arz: 0.4, er: 0.6 }],
  [0.45, { alx: 2.2, aly: 0.2, el: 0.1, brx: 0.2, by: 0.03, bry: -0.2, arx: 0.1, arz: 0.6, er: 0.4, lrx: 0.4, kr: 0.8, llx: -0.3, kl: 0.5 }, 1],
  [0.7, { _: 1, by: -0.1 }], [1, {}]] };
// the weapon held straight up: a call to the sky
const call = (len, at) => ({ len, keys: [
  [at * 0.5, { by: -0.12, kl: 0.6, kr: 0.6, arx: 0.7, ary: 0.1, er: 1.4, wrx: 2.6, brx: 0.12, bry: 0, hry: 0 }],
  [at, { arx: 2.95, ary: 0, arz: 0.2, er: 0.05, wrx: 3.1, alz: 0.9, alx: -0.2, el: 0.3, by: 0.03, brx: -0.12, bry: 0, hry: 0, hrx: -0.35, sq: 0.04 }, 1],
  [0.8, { _: 1, sq: 0 }], [1, {}]] });
// once round with open arms, then up: the great orrery
const WHIRL = { len: 1.3, keys: [
  [0.15, { by: -0.2, kl: 0.9, kr: 0.9, arx: 0.9, ary: -0.6, er: 0.9, wrx: 2.8, alx: 0.4, el: 1.6, aly: 0.4, brx: 0.2, bry: -0.5 }],
  [0.5, { bry: Math.PI * 2, hry: 0, arx: 1.3, ary: -0.9, er: 0.1, wrx: 3.05, alx: 0, alz: 1.5, el: 0.1, by: 0.05, brx: -0.1, llx: 0.2, lrx: -0.2 }],
  [0.56, { bry: Math.PI * 2, hry: 0, arx: 2.95, arz: 0.25, er: 0.1, wrx: 3.1, alx: 2.7, alz: 0.6, el: 0.1, hrx: -0.4, brx: -0.18, sq: 0.05 }, 1],
  [0.85, { _: 1, sq: 0 }], [1, { bry: Math.PI * 2 }]] };

/** Adds the poses for borrowed weapons to player.js's table, before it is compiled. */
export function addBorrowed(A) {
  const C = A.glaive.charged.keys;
  A.glaive['skill@sword'] = { len: 0.55, keys: [[0.12, C[0][1]], [0.33, C[1][1], 1], [0.68, { _: 1 }], [0.82, C[4][1]], [1, {}]] };      // the rush behind a lowered pole
  A.glaive['ult@sword'] = A.sword.ult;
  A.sword['skill@glaive'] = A.glaive.skill; A.sword['ult@glaive'] = A.glaive.ult;                                                      // raised, then brought down before the feet
  for (const t of ['sword', 'glaive']) { A[t]['skill@bow'] = TOSS; A[t]['ult@bow'] = call(1.2, 0.5); A[t]['skill@focus'] = call(0.6, 0.42); A[t]['ult@focus'] = WHIRL; }
  // a bow stays in the left hand and a focus floats: the body does what it always did
  for (const own of ['sword', 'glaive', 'focus', 'bow']) for (const a of ['skill', 'ult']) for (const t of ['bow', 'focus']) if (t !== own) A[t][a + '@' + own] = { len: A[own][a].len, keys: bare(A[own][a].keys) };
}
