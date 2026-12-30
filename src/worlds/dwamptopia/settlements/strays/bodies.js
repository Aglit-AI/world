// =============================================================================
// strays/bodies.js: what Kaya and Toro are made of (wildlife/forms.js). Pure: no three.js.
// A chunk is a list of triangles that moves in one of two ways (figure.js):
//   bend: true   a skin over a line of stations; every corner knows its place u along that line, so the line can be bent freely
//   otherwise    stiff, in its own axes: +y up, +z forward, +x the animal's left
// bones holds the measures figure.js needs. Colours and markings come from coat.js.
// =============================================================================
import { tube, mass, marks, mark, keep, eyes, move, mirror, lock, plate, mix } from '../../../../wildlife/forms.js';

const both = (l) => [...l, ...mirror(l)];
const side = (l, s) => (s > 0 ? l : mirror(l));

function legs(o) {
  const out = [];
  for (let i = 0; i < 4; i++) {
    const hind = i > 1, S = hind ? o.hind : o.front, sock = o.c.socks[i], P = S.map(([y, w, a, b]) => [0, y, 0, w, a, b]);
    const col = (l) => (sock ? mark(l, (x, y) => sock - y, o.c.pale) : l);
    out.push({ line: P.map((p) => [p[0], p[1], p[2]]), tris: col(tube(P, o.c.coat, { n: 13, m: 10, round: [0.1, 0.06] })) });
    const paw = mass([0, o.paw[1] * 0.95, o.paw[2] * 0.3], o.paw, o.c.coat, { n: 8, m: 12, bend: (x, y) => (y < -0.45 ? 0.86 : 1) }); for (const a of [-0.55, 0, 0.55]) paw.push(...mass([Math.sin(a) * o.paw[0] * 0.72, o.paw[1] * 0.62, o.paw[2] * (0.35 + Math.cos(a) * 0.72)], [o.paw[0] * 0.4, o.paw[1] * 0.62, o.paw[2] * 0.42], o.c.coat, { n: 5, m: 7 }));
    out.push({ stiff: 'paw' + i, tris: sock ? paw.map(([a, b, c]) => [a, b, c, o.c.pale]) : paw });
  }
  return out;
}

function kaya(c) {
  const L = [[0, 0, -0.33, 0.05, 0.045, 0.06], [0, 0, -0.24, 0.128, 0.1, 0.14], [0, 0, -0.08, 0.118, 0.096, 0.112], [0, 0, 0.08, 0.15, 0.115, 0.158], [0, 0.015, 0.21, 0.146, 0.125, 0.178], [0, 0.09, 0.31, 0.112, 0.108, 0.13], [0, 0.2, 0.36, 0.09, 0.088, 0.095]];
  const body = marks(tube(L, c.coat, { n: 26, m: 22, round: [0.14, 0.05] }), [
    [(x, y, z, u, v) => (u < 0.74 ? v - 0.26 - c.saddleFrom * 4 - 0.16 * Math.sin(z * 24) * 0.6 : -1), c.saddle],
    [(x, y, z, u, v) => Math.max(-0.62 - v + Math.max(0, u - 0.45) * 1.5, u > 0.6 ? -v - 0.42 + (u - 0.6) * 1.9 : -1) + 0.05 * Math.sin(x * 60), c.pale]]);
  // a ruff: locks on the chest, bent with it
  const ruff = []; for (const [u, a, l] of [[0.7, 0, 0.13], [0.66, 0.42, 0.11], [0.66, -0.42, 0.11], [0.78, 0.26, 0.1], [0.78, -0.26, 0.1]]) ruff.push({ u, tris: lock([[Math.sin(a) * 0.1, -0.1 * Math.cos(a), 0.0], [Math.sin(a) * 0.13, -0.17, 0.0], [Math.sin(a) * 0.12, -0.17 - l * 0.55, -0.03]], 0.055, c.pale, { n: 6, m: 7 }) });
  for(const s of [-1,1])for(let i=0;i<3;i++){
    ruff.push({u:.71+.045*i,tris:lock([[s*.074,.002,0],[s*.136,-.04,-.04],
      [s*(.175-i*.012),-.09,-.12]],.056,i===2?c.coat:c.pale,{n:6,m:7})});
  }
  // Tufts at three stations follow the shoulder and hip bends.
  for(const s of [-1,1])for(const [u,dx,drop] of [[.23,.103,.13],[.30,.096,.12],[.63,.116,.139],[.72,.1,.104]]){
    ruff.push({u,tris:lock([[s*dx,.018,0],[s*(dx+.029),-.042,-.034],
      [s*(dx+.018),-drop,-.075]],.037,u>.6?c.pale:c.coat,{n:5,m:6})});
  }
  const T = c.tail, tl = 0.4 * T.long, tail = Array.from({ length: 7 }, (_, i) => { const k = i / 6, w = [0.036, 0.05, 0.074, 0.09, 0.086, 0.06, 0.02][i] * T.bushy * 1.16; return [0, 0, -tl * k, w, w * 0.95, w * 1.1]; });
  const plume = marks(tube(tail, c.coat, { n: 18, m: 12, round: [0.02, 0.1] }), [[(x, y, z, u, v) => (u < 0.7 ? v - 0.35 : -1), c.saddle], [(x, y, z, u) => u - 0.7 + 0.05 * Math.sin(Math.atan2(x, y) * 4), T.tip]]);
  // ---- head
  const head = marks(mass([0, 0.03, 0], [0.158, 0.142, 0.15], c.coat, { n: 20, m: 26, bend: (x, y, z) => 1 + 0.1 * Math.max(0, Math.abs(x) - 0.45) * (y < 0.2 ? 1 : 0.2) + 0.05 * Math.max(0, y) * Math.max(0, z) }), [
    [(x, y, z) => (z > -0.02 ? 0.02 + 0.18 * Math.abs(Math.abs(x) - 0.06) - (y - 0.0) - (Math.abs(x) < 0.05 ? 0 : 0.03) : -0.03 - y), c.pale],
    ...(c.patch ? [[(x, y, z) => 0.066 - Math.hypot((c.patch === 'left' ? x : -x) - 0.082, (y - 0.062) * 0.86, Math.min(0, z - 0.04) * 2), c.saddle]] : []),
    [(x, y, z) => Math.min(y - 0.125 + 0.4 * Math.abs(x) * (z > 0 ? 1 : 0), 0.06 - z), c.saddle],
    ...(c.blaze ? [[(x, y, z) => (z > 0 ? c.blaze * (1.15 - Math.max(0, y - 0.05) * 5.5) - Math.abs(x) : -1), c.pale]] : [])]);
  head.push(...marks(tube([[0, 0.0, 0.07, 0.092, 0.076, 0.052], [0, -0.012, 0.14, 0.075, 0.062, 0.04], [0, -0.016, 0.2, 0.06, 0.05, 0.034], [0, -0.014, 0.245, 0.046, 0.042, 0.03]], c.pale, { n: 13, m: 16, round: [0.05, 0.22] }), []));
  head.push(...mass([0, 0.02, 0.245], [0.032, 0.024, 0.024], c.nose, { n: 9, m: 12, bend: (x, y) => 1 - 0.2 * Math.max(0, -y) }));
  for (const s of [1, -1]) for (const [y, l] of [[-0.02, 0.05], [-0.07, 0.06]]) head.push(...side(lock([[0.115, y + 0.012, 0.01], [0.152, y - 0.012, -0.012], [0.172, y - 0.036, -0.036], [0.176 + l * 0.2, y - 0.062, -0.06]], 0.032, y < -0.03 ? c.pale : c.coat, { n: 6, m: 7 }), s));
  const jaw = tube([[0, 0.0, 0.0, 0.05, 0.018, 0.028], [0, -0.006, 0.07, 0.044, 0.014, 0.024], [0, 0.0, 0.135, 0.03, 0.01, 0.018]], c.pale, { n: 8, m: 10, round: [0.1, 0.25] });
  const tongue = tube([[0, 0.012, 0.03, 0.026, 0.006], [0, 0.013, 0.09, 0.027, 0.006], [0, 0.006, 0.135, 0.025, 0.006], [0, -0.022, 0.158, 0.02, 0.006]], c.tongue, { n: 8, m: 8, round: [0.05, 0.25] });
  const E = c.earSize, ear = (kind) => {
    const A = kind === 'hang' ? [[0, 0, 0, 0.05, 0.016], [0.045, -0.01, 0, 0.062, 0.018], [0.075, -0.075, 0.01, 0.058, 0.016], [0.08, -0.15, 0.02, 0.026, 0.01]] : kind === 'tipped' ? [[0,-.034,0,.072,.032],[.01,.042,0,.071,.026],[.035,.09,.018,.065,.021],[.049,.097,.066,.053,.022],[.061,.026,.095,.038,.017],[.059,-.01,.09,.008,.005]] : [[0, -0.02, 0, 0.056, 0.026], [0.002, 0.05, 0, 0.057, 0.022], [0.006, 0.115, 0, 0.04, 0.016], [0.01, 0.175, 0.004, 0.01, 0.007]];
    return move(marks(tube(A, c.saddle, { n: 13, m: 12, round: [0.03, 0.12] }), [[(x, y, z, u, v) => (u > 0.12 && u < (kind==='tipped'?.29:.86) && kind !== 'hang' ? -v - 0.25 - Math.abs(x - 0.006) * 12 * (0.5 + u * 0.7) : -1), c.inner]]), { s: E });
  };
  for(const s of [1,-1])head.push(...mass([s*.073,.107,.107],[.026,.011,.014], '#df975b',{n:5,m:7}));
  const e = eyes({ x: 0.076, y: 0.05, z: 0.132, yaw: 0.42, pitch: 0.06, r: 0.031, tall: 1.1, iris: c.eyes.iris, glow: c.eyes.glow, lid: c.patch ? c.coat : c.coat, open: 0.95, slant: -0.12 });
  const chunks = [{ bend: 'body', line: L.map((p) => [p[0], p[1], p[2]]), tris: body }, ...ruff.map((r) => ({ stiff: 'at', u: r.u, tris: r.tris })), { bend: 'tail', line: tail.map((p) => [p[0], p[1], p[2]]), tris: plume }];
  legs({ c, front: [[0.44, 0.075, 0.1, 0.1], [0.28, 0.05, 0.056, 0.056], [0.13, 0.037, 0.04, 0.04], [0.03, 0.037, 0.04, 0.04]], hind: [[0.46, 0.082, 0.13, 0.12], [0.3, 0.056, 0.076, 0.08], [0.15, 0.033, 0.036, 0.04], [0.03, 0.036, 0.04, 0.04]], paw: [0.045, 0.034, 0.058] }).forEach((q, i) => chunks.push(q.line ? { bend: 'leg' + (i >> 1), line: q.line, tris: q.tris } : q));
  chunks.push({ stiff: 'head', tris: head }, { stiff: 'jaw', tris: jaw }, { stiff: 'ear0', tris: ear(c.ears[0]) }, { stiff: 'ear1', tris: mirror(ear(c.ears[1])) });
  if (c.scarf) {                                                // a neckerchief the village tied on: a band and a corner that hangs down
    const band = marks(tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [Math.sin(a) * 0.118, Math.cos(a) * 0.112, 0, 0.026, 0.014]; }), c.scarf, { n: 26, m: 8, round: [0, 0], side: [0, 0, 1] }), []);
    const flap = marks(move(plate([[-0.105, -0.07], [0.105, -0.07], [0.06, 0.02], [0, 0.115], [-0.06, 0.02]], c.scarf, { t: 0.012, dome: 0.018, rim: c.scarfEdge, bevel: 0.86 }), { rx: 1.45, y: -0.17, z: 0.036 }), []);
    chunks.push({ stiff: 'at', u: 0.84, tris: [...band, ...flap, ...mass([0, 0.118, -0.012], [0.03, 0.022, 0.022], c.scarf, { n: 7, m: 8 })] });
  }
  return { chunks, plain: [{ stiff: 'head', tris: e.open, eye: 1 }, { stiff: 'head', tris: c.patch ? e.shut.map((q) => [q[0], q[1], q[2], q[3] === c.coat && (q[0][0] > 0) === (c.patch === 'left') ? c.saddle : q[3]]) : e.shut, eye: 0 }, { stiff: 'jaw', tris: tongue, tongue: 1 }],
    bones: { D: 0.45, back: 0.5, w: 0.082, hipW: 0.082, front: [0.18, 0.17], hind: [0.18, 0.17], shoulder: -0.045, haunch: -0.03, neck: 0.62, neckLen: [0.12, 0.14, 0.12], head: [0, 0.075, 0.045], headY: 0.85, jaw: [0, -0.045, 0.085], ears: [[0.101, 0.102, -0.015], [-0.101, 0.102, -0.015]], ink: 0.013, tail: tl / 6, stride: [0.46, 0.2, 1.75], gauge: 1 } };
}

function toro(c) {
  const L = [[0, 0, -0.2, 0.034, 0.03, 0.04], [0, 0, -0.145, 0.082, 0.066, 0.088], [0, 0, -0.045, 0.084, 0.068, 0.088], [0, 0, 0.055, 0.09, 0.07, 0.1], [0, 0.006, 0.13, 0.082, 0.07, 0.1], [0, 0.04, 0.19, 0.07, 0.064, 0.076], [0, 0.09, 0.225, 0.06, 0.058, 0.062]];
  const st = c.stripes, band = (u, v) => (st ? Math.sin(u * 40 + Math.abs(v) * 1.4) - 0.3 - Math.max(0, -v) * 1.1 - (u > 0.86 ? 2 : 0) : -1);
  const body = marks(tube(L, c.coat, { n: 40, m: 20, round: [0.14, 0.05] }), [[(x, y, z, u, v) => (v > -0.9 ? Math.max(band(u, v), st ? (v - 0.93) * 6 : -1) : -1), c.saddle], [(x, y, z, u, v) => Math.max(-0.8 - v, u > 0.62 ? -v - 0.55 + (u - 0.62) * 1.5 : -1), c.pale]]);
  const T = c.tail, tl = 0.395 * T.long, tail = Array.from({ length: 8 }, (_, i) => { const k = i / 7, w = [0.026, 0.027, 0.028, 0.029, 0.03, 0.031, 0.03, 0.022][i] * T.bushy * 1.16; return [0, 0, -tl * k, w, w, w]; });
  const rope = marks(tube(tail, c.coat, { n: 30, m: 10, round: [0.02, 0.1] }), [[(x, y, z, u) => (st ? Math.sin(u * 34 + 1) - 0.25 : -1), c.saddle], [(x, y, z, u) => u - 0.84, T.tip]]);
  const cheek = (x, y, z) => 1 + 0.2 * Math.max(0, Math.abs(x) - 0.4) * Math.max(0, 0.35 - y) + 0.03 * Math.max(0, z);
  const head = marks(mass([0, 0.015, 0], [0.131, 0.114, 0.105], c.coat, { n: 20, m: 26, bend: cheek }), [
    ...(st ? [[(x, y, z) => (z > -0.02 && y > 0.045 ? 0.0085 - Math.abs(Math.abs(x) - 0.024 - (y - 0.05) * 0.16) : -1), c.saddle], [(x, y, z) => (z > 0 && y > 0.05 ? 0.0065 - Math.abs(x) : -1), c.saddle], [(x, y, z) => (Math.abs(x) > 0.088 && z > -0.03 ? 0.0065 - Math.abs(Math.abs(y + 0.004 - (0.08 - z) * 0.12) - 0.019) : -1), c.saddle], [(x, y, z) => -0.035 - z + 0.02 * Math.sin(y * 60), c.saddle]] : []),
    ...(c.patch ? [[(x, y, z) => (z > 0 ? 0.05 - Math.hypot((c.patch === 'left' ? x : -x) - 0.055, y - 0.03) : -1), c.saddle]] : []), ...(c.blaze ? [[(x, y, z) => (z > 0 ? c.blaze - Math.abs(x) : -1), c.pale]] : []), [(x, y, z) => (z > 0 ? -0.03 - y - Math.abs(x) * 0.15 : -1), c.pale]]);
  head.push(...both(mass([0.023, -0.028, 0.094], [0.037, 0.028, 0.026], c.pale, { n: 9, m: 11 })), ...mass([0, -0.05, 0.085], [0.024, 0.016, 0.02], c.pale, { n: 7, m: 9 }), ...mass([0, -0.007, 0.112], [0.0125, 0.0085, 0.01], c.nose, { n: 7, m: 9, bend: (x, y) => 1 - 0.35 * Math.max(0, -y) }));
  for (const s of [1, -1]) for (const y of [-0.02, -0.055]) head.push(...side(lock([[0.09, y + 0.006, 0.006], [0.122, y - 0.004, -0.008], [0.14, y - 0.014, -0.022], [0.152, y - 0.028, -0.036]], 0.02, c.coat, { n: 5, m: 6 }), s));
  const jaw = tube([[0, 0, 0, 0.022, 0.006, 0.012], [0, 0, 0.03, 0.02, 0.006, 0.01], [0, 0, 0.05, 0.012, 0.004, 0.007]], c.pale, { n: 6, m: 8, round: [0.1, 0.25] });
  const tongue = tube([[0, 0.006, 0.01, 0.011, 0.004], [0, 0.007, 0.035, 0.011, 0.004], [0, 0.002, 0.058, 0.009, 0.004]], c.tongue, { n: 6, m: 7, round: [0.05, 0.25] });
  const E = c.earSize, ear = (kind) => {
    let l = marks(tube([[0, -0.018, 0, 0.046, 0.02], [0.002, 0.03, 0, 0.038, 0.016], [0.005, 0.066, 0, 0.021, 0.011], [0.008, 0.094, 0.002, 0.005, 0.004]], c.coat, { n: 12, m: 12, round: [0.03, 0.08] }), [[(x, y, z, u, v) => (u > 0.2 && u < 0.82 ? -v - 0.2 - Math.abs(x - 0.004) * 18 * (0.4 + u) : -1), c.inner]]); if (kind === 'notched') l = keep(l, (x, y) => Math.hypot(x - 0.036, y - 0.05) - 0.018); return move(l, { s: E });
  };
  const e = eyes({ x: 0.052, y: 0.022, z: 0.0905, yaw: 0.42, pitch: 0.04, r: 0.037, tall: 1.13, iris: c.eyes.iris, glow: c.eyes.glow, lid: c.coat, open: 0.94, slant: 0.045, slit: false });
  const hair = []; for (const [y, d] of [[-0.018, 0.016], [-0.028, -0.004], [-0.037, -0.022]]) hair.push(...both(tube([[0.04, y, 0.107, 0.0013], [0.1, y + d * 0.6, 0.1, 0.0012], [0.158, y + d - 0.008, 0.078, 0.0004]], '#fff6ea', { n: 5, m: 4, round: [0, 0] })));
  const chunks = [{ bend: 'body', line: L.map((p) => [p[0], p[1], p[2]]), tris: body }, { bend: 'tail', line: tail.map((p) => [p[0], p[1], p[2]]), tris: rope }];
  legs({ c, front: [[0.24, 0.045, 0.058, 0.058], [0.155, 0.031, 0.034, 0.034], [0.07, 0.024, 0.026, 0.026], [0.02, 0.025, 0.027, 0.027]], hind: [[0.24, 0.05, 0.078, 0.072], [0.16, 0.034, 0.046, 0.048], [0.08, 0.021, 0.023, 0.026], [0.02, 0.024, 0.026, 0.026]], paw: [0.031, 0.022, 0.038] }).forEach((q, i) => chunks.push(q.line ? { bend: 'leg' + (i >> 1), line: q.line, tris: st ? mark(q.tris, (x, y, z, u, v) => (y > 0.075 && y < 0.2 ? Math.sin(y * 150) - 0.45 - Math.max(0, x * (i % 2 ? 1 : -1)) * 0 : -1), c.saddle) : q.tris } : q));
  chunks.push({ stiff: 'head', tris: head }, { stiff: 'jaw', tris: jaw }, { stiff: 'ear0', tris: ear(c.ears[0]) }, { stiff: 'ear1', tris: mirror(ear(c.ears[1])) });
  return { chunks, plain: [{ stiff: 'head', tris: e.open, eye: 1 }, { stiff: 'head', tris: e.shut, eye: 0 }, { stiff: 'head', tris: hair }, { stiff: 'jaw', tris: tongue, tongue: 1 }],
    bones: { D: 0.28, back: 0.275, w: 0.05, hipW: 0.05, front: [0.1, 0.098], hind: [0.1, 0.098], shoulder: -0.025, haunch: -0.015, neck: 0.45, neckLen: [0.07, 0.07, 0.055], head: [0, 0.045, 0.035], headY: 0.45, jaw: [0, -0.043, 0.058], ears: [[0.066, 0.088, -0.008], [-0.066, 0.088, -0.008]], ink: 0.0095, tail: tl / 7, stride: [0.27, 0.17, 1.2], gauge: 0.6 } };
}
export const bodyOf = (who, coat) => (who ? toro(coat) : kaya(coat));
export { mix };
