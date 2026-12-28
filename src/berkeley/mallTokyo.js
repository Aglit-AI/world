// Geometry and POIs © OpenStreetMap contributors, ODbL 1.0.
// https://www.openstreetmap.org/copyright — way IDs beside each path.
// B1 and tenants cross-checked at https://www.yaechika.com/access/
// and /shop/sp134/ (Starbucks), /shop/sp340/ (Bubby’s).
const west = [35.6803494, 139.769006];
const north = [35.6798976, 139.7705259];
const south = [35.6797051, 139.7704006];
const northTurn = [35.6801999, 139.7696791]; // 6397114514
const southTurn = [35.6800885, 139.7696148]; // 6397114517
const first = [35.6795691, 139.7713007];
const second = [35.6793738, 139.7711911];
const east = [35.6795916, 139.7715875]; // entrance node 5826439470
const passage = (...points) => ({ level: -1, points, width: 4 });

const stub = (...points) => ({...passage(...points),limitEnd:true});

export const mallTokyo = {
  id: 'yaechika',
  lowerGuide:true,
  // https://www.yaechika.com/floormap/ (2026). B1 tile pitch 0.60 m estimated, confidence 1.
  tiledAisle: true,
  visitorMap: 'https://www.yaechika.com/floormap/',
  name: 'Yaesu Shopping Mall',
  city: 'Tokyo',
  aliases: ['Yaechika', 'Yaesu Underground Mall', '八重洲地下街', 'ヤエチカ'],
  source: 'https://www.openstreetmap.org/way/616232352',
  entrances: [
    { name: 'Yaechika east entrance', lat: east[0], lon: east[1], level: -1 },
  ],
  paths: [
    passage(west, [35.6804476, 139.7690695], northTurn, north), // 682976578
    passage(south, southTurn, west), // 1363836459
    passage(north, south), // 682977072
    passage(north, first), // 616232352
    passage(south, second), // 616232351
    passage(first, second), // 616232349
    stub(first, [35.6795999, 139.771381], east), // 616232350
    stub(second, [35.6793296, 139.7711664]), // 616232353 to stair landing
    // Tunnel footways share the B1 aisle nodes. Only include the runs
    // to the first bends. No numbered staircase or station connection.
    stub(northTurn, [35.6802817, 139.7697336]), // 682977524 to 6397114515
    stub(southTurn, [35.6800025, 139.7695606]), // 682977525 to 6397114518
  ],
  // Orange restaurant numbers on the December 2026 visitor guide, page 1.
  // https://www.yaechika.com/wp-content/themes/yaechika_v1/_floormap/map_abroad.pdf
  // Official listings above (undated), 2026 OSM nodes. Tenant confidence 3, doors unknown.
  shops: [
    { name: 'Starbucks Coffee', guideNumber:17, lat: 35.6799399, lon: 139.7704676, level: -1 }, // 13608896291
    { name: 'Bubby’s Yaechika', guideNumber:18, lat: 35.6799925, lon: 139.7701276, level: -1 }, // 5640927727
  ],
  note: 'East entrance marked at street level. The connection to B1 is unconfirmed. Partial B1 passages © OpenStreetMap contributors (ODbL). Eastern tunnels continue the mapped B1 paths at layer -1. Widths are unknown and default to 4 m.',
};
