// © OpenStreetMap contributors https://www.openstreetmap.org/copyright
// Extract under ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/
// Overpass OSM base 2026-12-25T23:26:25Z, 75 m around 35.6595,139.7005.
// Ground-level footway=crossing, crossing:scramble=yes, crossing:markings=zebra.
// WGS84 [lat,lon] centerlines. No way has a width tag. Use a conservative
// 6 m rendering estimate throughout. Only one diagonal is mapped as striped.
export const shibuyaCrossings=[
  // Station to northwest sidewalk
  {id:754454449,points:[[35.6593767,139.7006562],[35.6594821,139.7005723],[35.6596179,139.7004627]],width:6},
  // West, north and east
  {id:355248078,points:[[35.6596031,139.7002431],[35.6595250,139.7002239],[35.6594464,139.7002046]],width:6},
  {id:355248080,points:[[35.6596718,139.7005524],[35.6596585,139.7006329],[35.6596451,139.7007147]],width:6},
  {id:355248081,points:[[35.6593874,139.7007538],[35.6594668,139.7007678],[35.6595341,139.7007797]],width:6},
  // South: ways 355248083 → 1157451161 → 1033129756 share end nodes.
  {id:355248083,points:[[35.6593640,139.7002964],[35.6593580,139.7003347],[35.6593166,139.7005737],[35.6593116,139.7006057]],width:6},
];
