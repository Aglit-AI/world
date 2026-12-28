import {t} from '../i18n.js';
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
// OSM nodes 5614711178 (mall/B1), 3146857129 (station exit).
// Exit access https://english.visitseoul.net/attractions/Goto-Mall/ENP029546
// Twin aisles https://www.koreatodo.com/express-bus-terminal-shopping
// Estimate the northern aisle halfway between the footprint axis and north edge
// of way 1354860678. Stop before the widened ends. No inferred stair or cross links.
export const mallSeoul = {
  id: 'goto-mall',
  visitorMap: 'https://gotomall.kr/en/map',
  name: 'GOTO Mall',
  city: 'Seoul',
  aliases: ['고투몰', '강남터미널지하쇼핑몰', 'Gangnam Terminal Underground Mall',
    'Express Bus Terminal Underground Shopping Center', 'GoToMall'],
  source: 'https://www.openstreetmap.org/way/1354860678',
  entrances: [
    { name: 'Express Bus Terminal Station Exit 8-1 · Unconnected', approachOnly:true, lat: 37.5060148, lon: 127.0038235, level: -1 },
  ],
  // The operator tour shows polished tile. Joint spacing is estimated.
  // https://gotomall.kr/tour/gotomall
  tiledAisle:true,
  // Seoul Facilities Corporation, terminal Zone 2, undated, reviewed 2026:
  // https://www.sisul.or.kr/open_content/undershop/undershop/undershopDetail.do?shop_seq=32&page_div=02&menu_div=euljiro
  // On the 4961 px plan at x=1520 and 1780 the clear bands are y=1016..1107
  // and 1282..1373 across ~540 px of shops and aisles. Paired rows: high
  // confidence. Widths: low, schematic proportions only. Scale 92/540 by
  // the local normal span of OSM way 1354860678 (2026 snapshot, ~29-30 m
  // west and ~25-27 m east). Use an existing bend as the estimated change.
  // Keep the floor, wall runs and collision joined on the same B1 point.
  // Service symbols do not resolve door positions or the station landing.
  paths: [
    { level: -1, width: 5, limitStart:true, points: [
      [37.5052138, 127.0015],
      [37.5055442, 127.0025881],
    ] },
    { level: -1, width: 4.4, limitEnd:true, points: [
      [37.5055442, 127.0025881],
      [37.5059156, 127.0038235],
      [37.5061226, 127.0045152],
      [37.5063469, 127.0052858],
      [37.5069014, 127.0071444],
      [37.5073704, 127.0087],
    ] },
  ],
  // G-008 conflicts with the visitor directory. Keep the unit out of
  // search and scene signs until a dated storefront matches its location.
  shops: [],
  note: t('mall.seoulAisleEstimate','Station Exit 8-1 is a street reference. Visit Seoul lists a 137 m approach. No stairs or lift connect to this draft. The north aisle is estimated at 5 m wide in the west and 4.4 m farther east.')+' © OpenStreetMap contributors (ODbL).',
};
