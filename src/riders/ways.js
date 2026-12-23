// =============================================================================
// Aglitica: riders/ways.js
// The rounds of the two riders over the lanes and trails (VILLAGE.lanes, world.js ROADS), and where their bikes stand at night.
// An entry with a third number is a stop of that many seconds; the fifth says what they do there: ring, post, mend, rest.
// =============================================================================
import { COUNTER_SPOT, WAY_IN, BIKE_SPOT, at } from '../cafe/plan.js';

/** Between the coffee machine and the cakes, where a small person can be seen. */
const JOB = { x: at(0.74, -0.7)[0], z: at(0.74, -0.7)[1], yaw: COUNTER_SPOT.yaw };

/** Turning round at the end of a lane: a small loop ahead of (x, z), for somebody who comes with this yaw. */
const turn = (x, z, yaw, r = 2.6) => { const c = Math.cos(yaw), q = Math.sin(yaw), at = (a, f) => [x - c * a + q * f, z + q * a + c * f]; return [at(r, r * 1.1), at(r * 0.75, r * 2.6), at(-r * 0.75, r * 2.6), at(-r, r * 1.1)]; };

export const WAYS = {
  ash: {
    from: 6.2, to: 20.4, pace: 4.3,
    way: [[-19.4, 332.6], [-14.6, 340.4, 9, null, 'post'], ...turn(-13.8, 342.2, 0.45), [-17, 334.5], [-19, 324], [-18.4, 314], [-20, 304], [-20.6, 294], [-19.6, 285], [-18, 282.5], [-10, 277.6], [-6.6, 270], [-6.4, 262], [-8, 250, 7, null, 'ring'], [-2, 215], [14, 182], [60, 186], [88, 186, 14, null, 'post'], ...turn(90, 186, 1.57), [60, 186], [14, 182], [-2, 215], [-8, 250], [-6.4, 262], [-6.6, 270], [-10, 277.6], [-18, 282.5],
      [-19.6, 287], [-19, 296], [-10, 295], [3, 294.4], [12, 297.6], [25, 301.2, 7, null, 'ring'], [40, 300], [90, 292], [112, 291.2, 14, null, 'post'], ...turn(114, 291.1, 1.61), [90, 292], [40, 300], [25, 301.2], [12, 297.6], [3, 294.4], [-10, 295], [-19, 298], [-20, 304], [-18.4, 314], [-19, 324]],
  },
  cindy: {
    // mornings on the road, afternoons behind the counter of Seb's Cafe (cafe/plan.js), and one more round before supper
    pace: 3.9, park: [BIKE_SPOT.x, BIKE_SPOT.z], job: { ...JOB, way: [...WAY_IN, [JOB.x, JOB.z]] },
    turns: [{ from: 7.1, to: 13.2, go: 'home', end: 'job' }, { from: 17.4, to: 20.2, go: 'job', end: 'home' }],
    way: [[...at(3.2, 6.7), 4, null, 'rest'], [5.7, 316.8], [7.1, 316.6], [9.1, 315], [10.7, 312.1], [11, 306], [11.4, 299], [3, 294.4], [-10, 295], [-18.4, 297.5], [-20.6, 304.6], [-27, 309.4], [-38, 310.2], [-49, 308, 8, null, 'ring'], [-80, 300], [-150, 290], [-190, 276.6, 18, null, 'mend'], ...turn(-191.6, 276, -1.9), [-150, 290], [-80, 300], [-49, 308], [-38, 310.2], [-27, 309.4], [-20, 305], [-18.8, 297.5], [-10, 295], [3, 294.4], [11.4, 299], [12.6, 304.6], [11.5, 310.3, 16, null, 'mend'], [10.6, 312.9], [7.7, 312.8]],
  },
};
