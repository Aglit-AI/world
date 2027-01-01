// Cape Town, Company's Garden and eastern approaches. OSM footprints, z14.
// T3 inferred finishes only. Grid anchors are Popular coordinates, not entrances.
import {preserved} from '../handmade.js';

const stops = [[768,294],[738,844],[429,777],[2037,186],[1187,575],[1347,27],[1525,24],[2144,281],[1006,115],[802,154],[437,650]];
const garden = ['#ede3cc','#ded4bf','#f1eadd','#d9c8ab','#e6dfd0'];
const city = ['#d0beab','#dfd8ce','#caa68c','#e3cfa9','#d2ccc4'];
const aggregate = ['#99948a','#928e87','#a49d90','#938d80','#a09c94'];

function bare(h) {
  if (h.unknown !== true || preserved(h) || h.rim?.length !== 1 ||
      h.rim[0].length < 3 || h.coverageTier <= 3 || h.detailTier <= 3) return false;
  const m = h.metadata || {};
  return !(h.authored || h.owner || h.claimed || h.edited || h.inferred ||
    h.interior || h.openings || h.doors || h.entryId || h.mappedEntry ||
    h.plan || h.residence || h.model || h.profile || h.draw || h.styleInfo ||
    h.campusArt || h.part || h.tiered || h.stepped || h.lift || h.reviewedShell ||
    h.houseDistrict || h.name || h.named || h.landmark || h.heritage || h.kind ||
    h.design || h.surveyHeight || h.measured || h.fittings?.length || h.outlets?.length ||
    h.colour || h.tile || h.glass || h.shape || h.roofHeight || h.roofEvidence ||
    h.roofPhoto || h.nearTile || h.nearCoat || m.historic || m.wikidata ||
    m.architecture || m.roofShape || m.roofMaterial || m['building:material']);
}

export function apply(data, frame, key, i, j) {
  if (i !== 9030 || j !== 9835) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!bare(h)) continue;
    let west = Infinity, east = 0, north = Infinity, south = 0;
    for (const [x,z] of h.rim[0]) {
      const u = Math.round((x / frame.span + frame.ox - i) * 4096);
      const v = Math.round((z / frame.span + frame.oz - j) * 4096);
      west = Math.min(west,u);
      east = Math.max(east,u);
      north = Math.min(north,v);
      south = Math.max(south,v);
    }
    if (!(west > 0 && north > 0 && east < 4096 && south < 4096)) continue;
    const x = (west + east) / 2, z = (north + south) / 2;
    if (!stops.some(([u,v]) => Math.hypot(x-u,z-v) < 620)) continue;
    // Stable across changes in ring winding and cell streaming order.
    const tone = (west * 7 + north * 3 + east + south) % garden.length;
    h.colour = (x < 1400 && z > 90 ? garden : city)[tone];
    if (!h.pitched && h.height >= 5) h.tile = aggregate[tone];
  }
}
