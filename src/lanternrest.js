// =============================================================================
// Aglitica — lanternrest.js
// Everything that stands in Lanternrest besides its buildings: walls, trees, washing, wood piles. Plain data, no three.js.
// The buildings, lanes and the places people use are VILLAGE in data.js; world.js (buildVillage) builds both.
// x is east, z is south. yaw 0 faces south. A spot written ['house_a', lx, lz] is measured from that building: lx along its front, lz out of it.
// =============================================================================

/** Low dry-stone walls, corner to corner. */
export const WALLS = [
  [[-26.6, 325.4], [-22.7, 326.3], [-21.7, 331.0]], [[-20.9, 333.6], [-19.5, 338.0], [-23.6, 340.2], [-28.2, 340.6]],         // round the front garden of house_a
  [[-14.3, 327.4], [-13.2, 330.0], [-11.6, 332.2]],                                                                           // between the two cottages on Lamp Lane
  [[-3.0, 267.0], [1.4, 269.2], [3.5, 275.6], [4.6, 283.2]], [[-11.0, 267.4], [-10.0, 267.2]],                                // from the north gate to the smithy's back yard, and to the Hall
  [[-27.0, 272.4], [-29.6, 279.6]],
  [[25.6, 297.5], [23.2, 291.4], [14.0, 288.0]], [[23.4, 304.4], [20.9, 306.6]],                                              // the east gate
  [[-45.3, 305.2], [-43.4, 298.4], [-40.2, 295.0]], [[-46.8, 312.2], [-43.6, 318.2], [-35.0, 321.4]],                         // the west gate
];
/** Wooden fences. */
export const FENCES = [[[-9.4, 343.6], [-6.6, 350.6]], [[-3.4, 341.6], [2.6, 339.2]], [[7.4, 303.0], [7.9, 311.4]], [[-40.6, 330.0], [-38.6, 339.4]]];
/** Hedges: a run of bushes. */
export const HEDGES = [[[-3.0, 308.8], [-2.4, 313.8]], [[-2.4, 313.8], [6.6, 311.6]], [[14.4, 291.6], [21.6, 294.4]], [[-28.4, 341.8], [-34.6, 341.2]], [[-36.4, 288.2], [-39.6, 293.2]], [[-1.2, 325.4], [0.4, 332.6]], [[-16.6, 353.8], [-18.4, 349.8]]];
/** [kind, x, z, size] */
export const TREES = [
  ['blossomTree', -24.3, 289.9, 1.05], ['roundTree', -23.9, 329.2, 0.86], ['roundTree', -13.0, 308.9, 0.82],                   // the three you walk under
  ['roundTree', -41.2, 288.4, 1.1], ['blossomTree', -43.0, 302.6, 1.0], ['roundTree', -39.4, 316.6, 1.0], ['roundTree', -38.6, 327.6, 1.15], ['roundTree', -36.8, 342.6, 1.0],
  ['roundTree', -27.6, 346.6, 0.9], ['roundTree', -1.6, 330.2, 0.95], ['blossomTree', 1.4, 341.6, 1.1], ['roundTree', -0.6, 317.4, 0.95], ['blossomTree', 9.4, 311.4, 0.9],
  ['roundTree', 17.2, 284.2, 1.1], ['roundTree', 1.2, 277.8, 1.0], ['roundTree', -30.6, 273.4, 1.1], ['roundTree', -28.4, 259.6, 1.2], ['blossomTree', -14.2, 259.0, 1.0],
  ['roundTree', 28.2, 293.0, 1.1], ['roundTree', -51.6, 301.6, 1.1], ['blossomTree', -50.6, 316.4, 1.0], ['roundTree', 17.6, 302.6, 0.9], ['roundTree', 4.4, 352.6, 1.1], ['roundTree', 0.6, 262.6, 1.0],
];
/** Beds of flowers and ferns: [kind, x, z, how many, spread in metres] */
export const BEDS = [
  ['flowerPatch', -23.4, 332.0, 5, 1.5], ['flowerPatch', -26.4, 328.4, 5, 1.6], ['flowerPatch', -22.0, 324.4, 3, 0.7], ['flowerPatch', -14.8, 317.0, 3, 0.7], ['fern', -13.4, 309.8, 4, 0.9], ['flowerPatch', -24.6, 291.4, 4, 1.0],
  ['flowerPatch', -15.0, 325.6, 3, 0.5], ['flowerPatch', -11.8, 333.0, 3, 0.7], ['flowerPatch', -3.6, 300.8, 4, 1.0], ['flowerPatch', 6.6, 301.4, 4, 1.0], ['flowerPatch', -27.4, 315.2, 4, 0.8], ['fern', -34.0, 313.6, 4, 1.2],
  ['flowerPatch', -26.4, 277.4, 4, 1.0], ['flowerPatch', 3.4, 291.6, 3, 0.7], ['flowerPatch', 14.8, 294.0, 4, 1.0], ['flowerPatch', -17.4, 340.4, 3, 0.7], ['flowerPatch', -9.0, 341.0, 3, 0.7], ['fern', -24.6, 340.0, 3, 0.8],
];
/** Lamp posts: [x, z, yaw]; the arm reaches along yaw 0 = east. */
export const POSTS = [[-15.5, 332.2, 3.0], [-22.5, 313.0, 0.1], [-12.4, 298.0, 2.6], [5.8, 298.0, 1.5], [-33.0, 313.0, 1.5], [-11.9, 274.4, -0.6], [14.6, 306.0, 3.1], [-15.2, 347.6, 0.3], [-23.4, 283.0, 0.0]];
/** Lantern strings from wall to wall: [from x, z, height, to x, z, height] */
export const STRINGS = [[-26.9, 317.8, 5.3, -13.0, 319.2, 3.9], [-30.3, 304.6, 5.6, -12.2, 306.6, 3.5], [-30.3, 297.4, 5.6, -9.4, 290.2, 3.8]];
/** Gates where a lane leaves the walls: [x, z, yaw] */
export const GATES = [[-6.5, 267.0, 0.05], [24.5, 301.0, 1.30], [-46.0, 308.7, -1.77]];

/** [kind, spot, yaw (added to the building's), data] */
export const THINGS = [
  ['bench', [-25.6, 288.4], 0.5], ['bench', ['elder_hall', 5.4, 6.0], 0], ['bench', ['house_c', -2.6, 3.7], 0], ['bench', ['house_a', -2.9, 4.2], 0],
  ['planter', ['elder_hall', -4.4, 6.6], 0, { i: 0 }], ['planter', ['elder_hall', 3.5, 6.6], 0, { i: 1 }],
  ['trough', [-26.4, 294.6], 1.9], ['pots', ['house_b', 2.7, 4.0], 0], ['pots', ['house_d', -2.5, 3.6], 0], ['pots', ['house_e', 3.3, 4.0], 0], ['pots', ['house_g', -2.6, 3.6], 0], ['pots', ['house_f', 2.6, 3.6], 0],
  ['wood', ['house_b', 4.1, -0.4], 1.5708], ['wood', ['smithy', -5.1, 0.6], 1.5708], ['wood', ['house_e', -4.6, -0.6], 1.5708], ['wood', ['house_f', 4.1, 0], 1.5708],
  ['barrels', ['kettle_inn', 5.4, 5.6], 1.5708], ['barrels', ['smithy', 5.4, 2.6], 0], ['barrels', ['stall_b', -2.9, -0.4], 0.3], ['barrels', ['house_g', 4.3, 1.8], 0],
  ['wash', [-6.0, 329.4], 0.30, { len: 5.4 }], ['wash', [-36.6, 292.0], 1.2, { len: 4.4 }], ['wash', [11.6, 283.0], 0.2, { len: 5 }],
  ['garden', [-24.7, 336.2], 1.75], ['garden', [-5.4, 312.4], -1.6], ['garden', [18.8, 288.0], 0.1],
  ['flowerbed', [-28.0, 297.2], 0], ['bench', [-28.3, 299.5], 1.2],                                                       // beside the well
  ['wagon', [-37.4, 314.2], 1.35], ['cart', [16.6, 296.6], 0.25], ['baskets', ['loomhouse', 2.3, 1.2], 0],
];
