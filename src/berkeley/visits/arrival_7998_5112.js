// Gallery Apartments, Port Dundas Place. OSM ring and Overture height
// (65c69328-7ee5-4c1a-8c8a-bb6823348087). Homes for Students exterior
// views show six upper storeys over the glazed ground floor, metal
// window bands, terracotta cladding and a flat parapet.
import {preserved} from '../handmade.js';

const corners = [[1707,3297],[1739,3303],[1736,3319],[1785,3332],[1827,3318],
  [1841,3322],[1858,3320],[1868,3361],[1785,3385],[1691,3366]];

function matches(ring, frame) {
  if (ring.length !== corners.length) return false;
  const points = ring.map(([x,z]) => [
    (frame.ox - 7998 + x / frame.span) * 4096,
    (frame.oz - 5112 + z / frame.span) * 4096
  ]);
  return corners.every(([u,v]) => points.some(([x,z]) => Math.hypot(x-u,z-v) < 1));
}

export function apply(data, frame, key, i, j) {
  if (i !== 7998 || j !== 5112) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.rim?.length !== 1 || !matches(h.rim[0], frame)) continue;
    if (preserved(h) || (h.detailTier ?? 4) < 3 || (h.coverageTier ?? 4) < 3 ||
        h.owner || h.claimed || h.authored || h.edited || h.model || h.draw ||
        h.profile || h.styleInfo || h.campusArt || h.part || h.lift || h.tiered ||
        h.stepped || h.reviewedShell || h.heritage || h.measured || h.roofHeight ||
        h.shape && h.shape !== 'flat' || h.levels && h.levels !== 7 ||
        h.name && h.name !== 'Gallery Apartments') continue;
    const fallback = h.unknown === true && h.height === 5;
    if (!fallback && !(Math.abs(h.height - 25.07038) < .02)) continue;

    // Keep the street solver's entrance, terrain and shop clearances.
    // The modern facade draws glazed bays and a paired glazed entry.
    if (fallback) h.height = 25.07038;
    h.unknown = false;
    h.levels = 7;
    h.shape = 'flat';
    h.pitched = false;
    h.colour = '#b7694b';
    h.tile = '#666669';
    if (!h.doorType || h.doorType === 'unknown') h.doorType = 'glazed';
    h.styleInfo = {type:'modern', mode:'flat', floors:7,
      coat:h.colour, tile:h.tile, frame:'#47515b'};
  }
}
