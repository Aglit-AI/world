// Authored home ranges in Berkeley's east/south frame, in metres.
// These are gameplay placements, never survey observations or range data.
// Each route is [x,z,heading,travel]. A resident is one individual, not a
// new species. Use the existing native ID so Examine and the Journal agree.
export const foxLawns=[
  // Memorial Glade. Fan out from the arrival path, clear of the games
  // and the factory. The first pair is within a few steps of arrival.
  [-181.8,-120.6,.35,1.14],[-183.3,-117.8,1.18,1.36],
  [-177.8,-116.4,-.54,1.74],[-178.7,-111.9,1.7,1.43],
  [-171.3,-114.2,-1.36,1.41],[-164.2,-111.6,.68,1.66],
  [-156.6,-114.3,-1.24,1.38],[-149.6,-107.8,.42,1.3],
  // Lawn pockets south of Campanile Way, either side of the Durant walk.
  [-185.8,65.4,.29,1.22],[-168.2,74.8,1.32,1.48],
  // Mining Circle, outside the stepped rim and inside the footway.
  [92.2,-186.8,.45,1.35],[61.8,-192.2,-1.44,1.24],
  // South Fork, dry ground clear of the Dwinelle bridge landings.
  [-266.8,229.4,-.8,1.13],[-254.3,216.8,1.21,1.02],
  // Lawn between the west gym wall and the campus walk.
  [31.2,280.4,.45,1.21],[35.9,302.8,-.3,1.1],
  // Scenic Avenue, off the library approach.
  [-385.1,-387.7,1.42,1.11],[-384.2,-375.7,-.71,1.32],
  // Campanile lawn and the tree-lined esplanade.
  [11.8,14.2,-1.38,1.84],[11.6,15.9,1.56,1.92],
  [17.4,17.7,-.84,1.35],[13.8,23.1,1.19,1.45],
  [-6.8,-17.5,-.74,1.26],[-14.6,-26.4,1.87,1.52],
];

// Other local species use the standard walking, hopping or flying animation.
// Add routes to the same group to share one instanced draw per species.
export const campusResidents=[
  {id:'native_corvus_brachyrhynchos',name:'American crow',
    // A short lawn run between Stanley Hall and the reflecting pool.
    routes:[[15.9,14.1,2.1,.74],[-141,-98,.7,.74],[92,-177,-.62,1.1]]},
];
