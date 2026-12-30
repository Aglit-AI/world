// Checks src/mechanics/move/feel.js without a browser: simulates starting, stopping and reversing a run, and prints the numbers.
// Run: node tools/move-check.mjs   (exits non-zero if a curve goes wrong)
import { FEEL, groundAccel, turnRate, runLean, rollLanding, canVault, vaultArc, windOnKite } from '../src/mechanics/move/feel.js';

const WALK = 6, SPRINT = 10, DT = 1 / 60;
let bad = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) bad++; };

function timeTo(from, to, dot) {
  let v = from, t = 0;
  while (Math.abs(v - to) > 0.05 && t < 5) {
    const wishing = to > 0;
    const a = groundAccel(Math.abs(v), to, dot, wishing) * DT;
    v += Math.max(-a, Math.min(a, to - v)); t += DT;
  }
  return t;
}
const start = timeTo(0, SPRINT, 1), stop = timeTo(SPRINT, 0, 1);
ok(start > 0.15 && start < 0.4, `standstill to sprint in ${start.toFixed(2)} s (old fixed rate: ${(SPRINT / 44).toFixed(2)} s)`);
ok(stop > 0.12 && stop < 0.3, `sprint to stop in ${stop.toFixed(2)} s (old: ${(SPRINT / 38).toFixed(2)} s)`);
ok(groundAccel(SPRINT, SPRINT, -1, true) > groundAccel(SPRINT, SPRINT, 1, true), 'reversing skids harder than running on');
ok(groundAccel(0, SPRINT, 1, true) > groundAccel(9, SPRINT, 1, true), 'first steps are quicker than the last');
ok(turnRate(WALK, SPRINT, WALK) > turnRate(SPRINT, SPRINT, WALK), `turns: ${turnRate(WALK, SPRINT, WALK)} walking, ${turnRate(SPRINT, SPRINT, WALK)} sprinting`);
ok(runLean(1, 0) > runLean(0.3, 0) && runLean(1, 500) <= FEEL.leanMax, 'lean grows with speed and stays within its limit');
ok(rollLanding(14, 1, 8) && !rollLanding(14, 0, 8) && !rollLanding(6, 1, 8), 'rolls only on hard, moving landings');
ok(canVault(0, 1, 1.1) && !canVault(0, 2.5, 2.5) && !canVault(0, 1, 2), 'vaults low level ledges, not walls or slopes');
ok(Math.abs(vaultArc(1, 1) - 1) < 1e-6 && vaultArc(0.5, 1) > 1, 'vault arc ends on top and peaks above it');
const w = windOnKite(Math.PI, 0, 1, {});           // facing -z into a wind blowing +z
const d = windOnKite(0, 0, 1, {});                 // flying with the wind
ok(w.lift > 0.5 && d.lift === 0, `kite lift into the wind ${w.lift.toFixed(2)}, with it ${d.lift}`);
process.exit(bad ? 1 : 0);
