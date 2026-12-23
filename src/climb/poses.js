// =============================================================================
// Aglitica — climb/poses.js
// Our own body shapes for vaulting, hanging from an edge and pulling up. player.js adds them to its table of moves: name(t seconds, p, C, moving),
// p = the pose, C = the number of each channel (arms: x forward and up, z sideways, e elbow; legs: x forward, k knee; b hips, t chest, h head).
// =============================================================================
const s01 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

export const POSES = {
  /** One hand on the top, both knees tucked and swung past it. */
  vault(t, p, C) {
    const up = s01(0, 0.12, t), out = s01(0.2, 0.38, t), tuck = up * (1 - out);
    p[C.alx] = mix(0.5, 1.0, up) - out * 1.2; p[C.el] = mix(0.7, 0.12, up); p[C.alz] = 0.22;           // the leaning arm: straight down on the stone, then left behind
    p[C.arx] = mix(0.2, 0.9, up); p[C.arz] = 0.25 + 0.75 * up; p[C.er] = 0.6;                           // the other one keeps the balance
    p[C.llx] = 0.3 + 1.15 * tuck; p[C.kl] = 0.4 + 1.35 * tuck; p[C.lrx] = 0.1 + 1.5 * tuck + 0.5 * out; p[C.kr] = 0.4 + 1.1 * tuck; p[C.llz] = 0.1 + 0.25 * tuck; p[C.lrz] = 0.3 * tuck;
    p[C.brx] = 0.42 * up - 0.3 * out; p[C.brz] = 0.24 * tuck; p[C.hrx] = -0.3 * up;
  },
  /** Both hands over the edge, feet against the face; the hips sway a little. */
  hang(t, p, C, moving) {
    const w = Math.sin(t * 2.1), q = Math.sin(t * 9) * Math.min(1, moving);
    p[C.alx] = 2.95 + q * 0.12; p[C.arx] = 2.95 - q * 0.12; p[C.alz] = 0.2 + Math.max(0, q) * 0.2; p[C.arz] = 0.2 + Math.max(0, -q) * 0.2; p[C.el] = 0.22; p[C.er] = 0.22;
    p[C.llx] = 0.55 + w * 0.05; p[C.kl] = 1.05; p[C.lrx] = 0.22 - w * 0.05; p[C.kr] = 0.75; p[C.llz] = 0.12; p[C.lrz] = 0.12;
    p[C.brx] = -0.06; p[C.brz] = w * 0.03; p[C.hrx] = -0.42;
  },
  /** Elbows come over, the hands push down, one knee goes up onto the edge. */
  pull(t, p, C) {
    const up = s01(0.02, 0.26, t), knee = s01(0.24, 0.42, t), stand = s01(0.42, 0.6, t);
    p[C.alx] = mix(2.95, 0.75, up) - 0.6 * stand; p[C.arx] = p[C.alx]; p[C.el] = mix(0.25, 1.7, s01(0, 0.16, t)) - 1.5 * s01(0.18, 0.34, t); p[C.er] = p[C.el]; p[C.alz] = 0.2 + 0.25 * up * (1 - stand); p[C.arz] = p[C.alz];
    p[C.llx] = mix(0.5, 1.75, knee) * (1 - stand); p[C.kl] = mix(0.9, 1.9, knee) * (1 - stand); p[C.lrx] = mix(0.2, -0.35, knee) * (1 - stand); p[C.kr] = mix(0.7, 0.35, knee) * (1 - stand);
    p[C.brx] = mix(0, 0.62, up) * (1 - stand); p[C.by] = -0.1 * knee * (1 - stand); p[C.hrx] = mix(-0.4, -0.25, up) * (1 - stand);
  },
};
