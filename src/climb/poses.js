// =============================================================================
// World — climb/poses.js
// Our own body shapes for vaulting, hanging from an edge and pulling up. player.js adds them to its table of moves: name(t seconds, p, C, moving),
// p = the pose, C = the number of each channel (arms: x forward and up, z sideways, e elbow; legs: x forward, k knee; b hips, t chest, h head).
// =============================================================================
const s01 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

export const POSES = {
  /** One hand on the top, both knees tucked and swung past it. */
  vault(t, p, C, moving, rise=1) {
    const high = s01(.42,1.42,rise), tuck = .62+.38*high;
    const t0 = t/.38, load = s01(0,.2,t0), release = s01(.46,.88,t0);
    const swing = load*(1-release), lead = s01(.06,.38,t0)*(1-s01(.54,.93,t0));
    const trail = s01(.17,.49,t0)*(1-s01(.69,1,t0));
    p[C.alx] = .36 + .67*load - 1.29*release;
    p[C.el] = .2 + .74*(1-load) + .35*release;
    p[C.alz] = .17 + .14*swing;
    p[C.arx] = .16 - .64*swing + .54*release;
    p[C.arz] = .22 + .93*swing; p[C.er] = .55;
    p[C.llx] = .12 + 1.4*trail*tuck - .35*release; p[C.kl] = .25 + 1.67*trail*tuck;
    p[C.lrx] = .2 + 1.65*lead*tuck + .28*release; p[C.kr] = .26 + 1.39*lead*tuck;
    p[C.llz] = .08 + .29*trail; p[C.lrz] = .08 + .32*lead;
    p[C.brx] = .08 + (.32+.24*high)*swing; p[C.brz] = .29*swing;
    p[C.trx] = .2*swing; p[C.hrz] = -.15*swing;
    p[C.bry] = -.32*lead; p[C.try] = .46*lead; p[C.hry] = -.14*lead;
    p[C.hrx] = -.39*swing;
    // Load the planted arm, then unfold the leading leg for touchdown.
    p[C.by] = -.09*load*(1-s01(.18,.39,t0)) - (.14+.19*high)*lead - .06*trail;
    p[C.bz] = -.075*load*(1-release);
  },
  /** Both hands over the edge, feet against the face; the hips sway a little. */
  hang(t, p, C, moving) {
    const w = Math.sin(t * 2.1), q = Math.sin(t * 9) * Math.min(1, moving);
    p[C.alx] = 2.95 + q * 0.12; p[C.arx] = 2.95 - q * 0.12; p[C.alz] = 0.2 + Math.max(0, q) * 0.2; p[C.arz] = 0.2 + Math.max(0, -q) * 0.2; p[C.el] = 0.22; p[C.er] = 0.22;
    p[C.llx] = 0.55 + w * 0.05; p[C.kl] = 1.05; p[C.lrx] = 0.22 - w * 0.05; p[C.kr] = 0.75; p[C.llz] = 0.12; p[C.lrz] = 0.12;
    p[C.brx] = -0.06; p[C.brz] = w * 0.03; p[C.hrx] = -0.42;
  },
  /** Elbows come over, the hands push down, one knee goes up onto the edge. */
  pull(t, p, C, moving, rise=1.85) {
    const f=t/.6, high=s01(.95,1.9,rise);
    const catchEdge=s01(0,.18,f), drive=s01(.17,.57,f), press=s01(.43,.73,f);
    const lead=s01(.27,.65,f), trail=s01(.58,.85,f), stand=s01(.76,1,f);
    const shift=lead*(1-stand), weight=drive*(1-stand);
    // Hands meet the lip at shoulder height on a low ledge, overhead
    // on a high one. Draw the elbows back as the chest passes the hands.
    const reach=mix(1.15,2.85,high);
    p[C.alx]=p[C.arx]=mix(reach, .61, drive)-.86*press+.34*stand;
    p[C.el]=p[C.er]=.24+.93*catchEdge*(1-press)+.22*stand;
    p[C.alz]=.19+.24*weight; p[C.arz]=.19+.32*weight;
    p[C.llx]=(.27+1.72*lead)*(1-stand);
    p[C.kl]=(.54+1.36*lead)*(1-stand);
    p[C.lrx]=(.36-.69*drive+1.39*trail)*(1-stand);
    p[C.kr]=(.56-.32*drive+1.32*trail)*(1-stand);
    p[C.llz]=.09+.28*shift; p[C.lrz]=.09+.13*weight;
    p[C.brx]=.12*(1-stand)+.48*weight; p[C.trx]=.17*weight;
    p[C.bry]=-.29*shift; p[C.try]=.38*shift;
    p[C.brz]=-.12*shift; p[C.hrx]=-.28*(1-stand)-.25*weight;
    p[C.by]=-.06*catchEdge*(1-drive)-.24*shift-.11*trail*(1-stand);
    p[C.bz]=-.09*(1-press);
  },
};
