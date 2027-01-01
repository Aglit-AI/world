// Redwood City, z14/2629/6349. OpenStreetMap contributors via the local
// OpenFreeMap building layer, 4096 units. T3 inferred finishes only.
// Courthouse Square retail pair, plaza and museum excluded.
const finishes = [
  [[[678,1400],[683,1481],[658,1482],[653,1402]], '#c99173', '#918e85'],
  [[[901,1238],[952,1235],[954,1264],[903,1267]], '#eedec6', '#a9aaa4'],
  [[[906,1274],[972,1269],[971,1248],[1000,1246],[1006,1329],[910,1335]], '#d5c5ad', '#847e75'],
  [[[834,1497],[866,1496],[868,1541],[835,1542]], '#e7c796', '#979c99'],
  [[[1107,1630],[1104,1578],[1148,1576],[1148,1582],[1166,1581],[1168,1619],[1150,1620],[1151,1628]], '#d8cec2', '#918e85'],
  [[[1101,1527],[1146,1525],[1147,1532],[1159,1531],[1159,1542],[1102,1545]], '#b5765c', '#a9aaa4'],
  [[[836,1672],[864,1694],[837,1728],[963,1825],[937,1859],[788,1736]], '#d4c0a5', '#847e75'],
  [[[1331,1312],[1311,1313],[1310,1288],[1314,1266],[1327,1266]], '#ede0c8', '#979c99'],
  [[[1325,1427],[1321,1355],[1379,1352],[1387,1355],[1389,1360],[1393,1423]], '#c8cfca', '#918e85'],
  [[[1293,1358],[1321,1356],[1324,1404],[1296,1406]], '#cb906d', '#a9aaa4'],
  [[[1311,1313],[1226,1318],[1224,1284],[1229,1266],[1315,1261],[1310,1288]], '#d7bea4', '#847e75'],
  [[[1260,1365],[1293,1363],[1296,1422],[1263,1424]], '#efdfbd', '#979c99'],
  [[[1334,1212],[1382,1209],[1383,1228],[1335,1231]], '#d0b39d', '#918e85'],
  [[[419,1420],[421,1465],[413,1465],[388,1446],[386,1418],[419,1416]], '#dfc8a9', '#a9aaa4'],
  [[[437,1419],[439,1464],[421,1465],[419,1420]], '#c48568', '#847e75'],
  [[[389,1337],[409,1336],[410,1362],[391,1363]], '#e5dcca', '#979c99'],
  [[[397,1505],[419,1523],[409,1535],[387,1517]], '#bca890', '#918e85'],
  [[[462,1414],[466,1487],[452,1488],[452,1484],[447,1484],[440,1478],[437,1415]], '#e7c9a2', '#a9aaa4'],
  [[[467,1500],[462,1414],[499,1411],[504,1497]], '#c6c4b7', '#847e75'],
]

function available(h) {
  const m = h.metadata
  return !(h.protected || h.authored || h.claimed || h.owner || h.edited ||
    h.detailTier <= 3 || h.coverageTier <= 3 || h.campusArt || h.model ||
    h.profile || h.draw || h.reviewedShell || h.measured || h.inferred ||
    h.houseDistrict || h.styleInfo || h.glass || h.part || h.lift || h.tiered ||
    h.entryId || h.mappedEntry || h.plan || h.residence || h.interior ||
    h.openings?.length || h.doors?.length || h.fittings?.length ||
    h.name || h.landmark || h.material || h.colour || h.tile || h.nearTile ||
    h.nearCoat || h.roofEvidence || h.roofPhoto || h.roofWarm ||
    h.streetscape?.wallTone || h.streetscape?.roofTone ||
    m?.['building:material'] || m?.['building:colour'] || m?.roofMaterial ||
    m?.['roof:colour'] || m?.historic || m?.wikidata)
}

function signature(points) {
  return points.map(([x,z]) => x + 4096*z).sort((a,b) => a-b).join(',')
}
const byRing = new Map(finishes.map(([ring,wall,roof]) => [signature(ring), {wall,roof}]))

export function apply(data, frame, key, i, j) {
  if (i !== 2629 || j !== 6349) return
  const scale = 4096 / frame.span
  const matches = new Map()
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.rim?.length !== 1) continue
    const points = h.rim[0].map(([x,z]) => [
      Math.round((frame.ox-i)*4096 + x*scale),
      Math.round((frame.oz-j)*4096 + z*scale)
    ])
    if (points.some(([x,z]) => x<0 || x>=4096 || z<0 || z>=4096)) continue
    const finish = byRing.get(signature(points))
    if (!finish) continue
    if (!matches.has(finish)) matches.set(finish, new Set())
    matches.get(finish).add(h)
  }
  for (const [finish, hosts] of matches) {
    if (hosts.size !== 1) continue
    const [h] = hosts
    if (!available(h)) continue
    h.colour = finish.wall
    h.tile = finish.roof
  }
}
