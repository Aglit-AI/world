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
  paths: [
    { level: -1, width: 4, limitStart:true, limitEnd:true, points: [
      [37.5052138, 127.0015],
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
  note: t('mall.seoulApproach','Station Exit 8-1 is a street reference. Visit Seoul lists a 137 m approach. No stairs or lift connect to this draft. The north aisle and its 4 m width are estimates.')+' © OpenStreetMap contributors (ODbL).',
};
