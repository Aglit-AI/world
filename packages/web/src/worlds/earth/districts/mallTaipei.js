// © OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright
// OSM way 450732440 gives addr:floor=B1 despite level=-2 on the corridors.
// B1 confirmed by https://media.taiwan.net.tw/en-us/portal/travel/details/tourismservicesite_a15010000h_000193
// Entrances use surface coordinates and the destination floor. Stop corridors
// at same-level entrance nodes where the stairs branch off. Never project
// the sloping ways onto the flat floor. End caps stay on the mapped line.
const place = (name, lat, lon) => ({ name, lat, lon, level: -1 });
const corridor = points => ({ level: -1, points, width: 4 });

const crossing = points => ({...corridor(points),limitStart:true,limitEnd:true});

// This node is inside the Y3 cross-passage, between the two aisles.
const eastJunction=[25.0485107,121.5180158]; // 11222641912

// OSM 1215533503/04 + 1477792956/57/52 and 1215533495/94 +
// 1477792954/55/53. The branch is distinct from the end of the hall.
// Qsquare's storey numbers are destination labels, not mall elevations.
const y3Branch=[25.0487438,121.5180627],y5Branch=[25.048849,121.5173775];
const y3Sidewalk=[25.0487237,121.5179989],y5Sidewalk=[25.0488283,121.5173573];

export const mallTaipei = {
  id: 'taipei-city-mall',
  visitorMap: 'https://media.taiwan.net.tw/en-us/portal/travel/details/tourismservicesite_a15010000h_000193',
  name: 'Taipei City Mall',
  city: 'Taipei',
  aliases: ['台北地下街', '臺北地下街', 'Taipei City Mall (Y Zone)', 'Y Underground Street', '台北地下街（Y區）'],
  source: 'https://www.openstreetmap.org/way/450732440',
  entrances: [
    {...place('Y3',25.0487981,121.5180143),accessPlan:{
      destination:'Qsquare B2',branch:y3Branch,
      landing:[[25.048766,121.5179294],[25.0488107,121.5179385]],
      facade:[25.04879,121.5180127],sidewalk:y3Sidewalk}},
    {...place('Y5',25.0488964,121.5173706),accessPlan:{
      destination:'Qsquare B1',branch:y5Branch,
      landing:[[25.0488704,121.5172407],[25.0489154,121.5172493]],
      facade:[25.0488913,121.5173696],sidewalk:y5Sidewalk}},
    place('Y27', 25.0503037, 121.510663),
    place('Y1', 25.0485849, 121.5186581), // 3505143997, surface only
  ],
  paths: [
    // 1174010662, both aisles and the west turn
    corridor([
      [25.0484216, 121.517998], [25.0485291, 121.5173101],
      [25.0486503, 121.516535], [25.0487999, 121.5156223],
      [25.0488605, 121.5153019], [25.0489239, 121.5150184],
      [25.0491536, 121.5140436], [25.049343, 121.5133233],
      [25.0495784, 121.5125962], [25.0497529, 121.5120624],
      [25.0497951, 121.5119142], [25.0498299, 121.5117482],
      [25.0499987, 121.5108841], [25.0501772, 121.510927],
      [25.0501657, 121.5109874], [25.0500162, 121.5117737],
      [25.0499693, 121.5119761], [25.049938, 121.5120886],
      [25.0499211, 121.5121493], [25.0497481, 121.5126713],
      [25.0495058, 121.513392], [25.0493311, 121.5140976],
      [25.0491098, 121.5150054], [25.0490316, 121.5153558],
      [25.0489853, 121.5156467], [25.0488314, 121.5165698],
      [25.0487114, 121.5173487], [25.0486057, 121.5180348],
    ]),
    // Cross-passages east to west, retaining shared OSM junctions.
    crossing([ // 1043812652
      [25.0483526, 121.5179842], [25.0484216, 121.517998],
      eastJunction, [25.0486057, 121.5180348],
      [25.048713, 121.5180563], y3Branch, // steps 1215533503 branch west
      [25.0488035, 121.518075], // entrance 11262183528, still -2
    ]),
    // 1211274428 reversed. Both stair branches at 11225066907
    // (Y1 and Y2U) leave this floor. Stop before steps 1211274425.
    {...corridor([eastJunction, [25.0484424,121.5184693],
      [25.0484094,121.518688]]),limitEnd:true},
    crossing([ // 1215533496
      [25.0484523, 121.5172939], [25.0485291, 121.5173101],
      [25.0487114, 121.5173487], y5Branch, // steps 1215533495 branch west
      [25.0489014, 121.5173883], // entrance 11262183520, still -2
    ]),
    crossing([ // 1174010665
      [25.0489048, 121.5165839], [25.0488314, 121.5165698],
      [25.0486503, 121.516535], [25.0485925, 121.5165239],
    ]),
    corridor([[25.0490316, 121.5153558], [25.0488605, 121.5153019]]), // 1174010666
    corridor([[25.0493311, 121.5140976], [25.0491536, 121.5140436]]), // 1174010664
    corridor([[25.0495058, 121.513392], [25.049343, 121.5133233]]), // 1211274427
    corridor([[25.0497481, 121.5126713], [25.0495784, 121.5125962]]), // 1174010663
    corridor([[25.0499693, 121.5119761], [25.0497951, 121.5119142]]), // 1174010661
  ],
  shops: [
    place('全家便利商店', 25.0489295, 121.5152815), // 8503483917, unit 159
    place('昇興食品坊', 25.0494335, 121.5133019), // 7004093430
    place('高湯屋', 25.0495818, 121.5127071), // 7004093433
    place('鼎記牛肉麵', 25.0496958, 121.5122836), // 7004093437
    place('新美心印尼餐廳', 25.0499457, 121.5116572), // 7004093445
    place('阿昌哥印尼料理', 25.0500631, 121.5109192), // 7004093446
  ],
  note: 'Y Zone, B1. Y1, Y3, Y5 and Y27 mark street locations only. Stairs are unconnected. Shop pins are unconfirmed. Corridor widths are unknown and default to 4 m. © OpenStreetMap contributors (ODbL).',
};
