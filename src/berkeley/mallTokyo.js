// Geometry and POIs © OpenStreetMap contributors, ODbL 1.0.
// https://www.openstreetmap.org/copyright — way IDs beside each path.
// B1 and tenants cross-checked at https://www.yaechika.com/access/
// and /shop/sp134/ (Starbucks), /shop/sp340/ (Bubby’s).
const west = [35.6803494, 139.769006];
const north = [35.6798976, 139.7705259];
const south = [35.6797051, 139.7704006];
const first = [35.6795691, 139.7713007];
const second = [35.6793738, 139.7711911];
const east = [35.6795916, 139.7715875]; // entrance node 5826439470
const passage = (...points) => ({ level: -1, points, width: 4 });

export const mallTokyo = {
  name: 'Yaesu Shopping Mall',
  city: 'Tokyo',
  aliases: ['Yaechika', 'Yaesu Underground Mall', '八重洲地下街', 'ヤエチカ'],
  source: 'https://www.openstreetmap.org/way/616232352',
  entrances: [
    { name: 'Yaechika east entrance', lat: east[0], lon: east[1], level: -1 },
  ],
  paths: [
    passage(west, [35.6804476, 139.7690695], [35.6801999, 139.7696791], north), // 682976578
    passage(south, [35.6800885, 139.7696148], west), // 1363836459
    passage(north, south), // 682977072
    passage(north, first), // 616232352
    passage(south, second), // 616232351
    passage(first, second), // 616232349
    passage(first, [35.6795999, 139.771381], east), // 616232350
    passage(second, [35.6793296, 139.7711664]), // 616232353 to stair landing
  ],
  shops: [
    { name: 'Starbucks', lat: 35.6799399, lon: 139.7704676, level: -1 }, // 13608896291
    { name: 'Bubby’s Yaechika', lat: 35.6799925, lon: 139.7701276, level: -1 }, // 5640927727
  ],
  note: 'Partial B1 passages © OpenStreetMap contributors (ODbL). Eastern tunnels continue the mapped B1 paths at layer -1. Widths are unknown and default to 4 m.',
};
