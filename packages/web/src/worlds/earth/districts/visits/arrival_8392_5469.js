// Handschoenmarkt 10–12, Antwerp. Flemish heritage inventory 4106:
// two storeys, flat roof, timber shopfronts with side and centre portals.
// OpenStreetMap via OpenFreeMap 20261227. First edge faces the square.
// Height and side portal setback are estimates, not measured dimensions.
import {preserved} from "../handmade.js";

const fronts = [
  [[1004,68],[1013,76],[1006,82],[999,74]],
  [[1013,76],[1030,92],[1020,99],[1006,82]]
];

export function apply(data, frame, key, i, j) {
  if (i !== 8392 || j !== 5469) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!h.unknown || preserved(h) || h.rim?.length !== 1 || h.rim[0].length !== 4 ||
        h.authored || h.owner || h.claimed || h.edited || h.inferred || h.model ||
        h.part || h.lift || h.draw || h.plan || h.profile || h.campusArt || h.reviewedShell ||
        h.name || h.kind || h.design || h.styleInfo || h.measured || h.surveyHeight ||
        h.levels || h.shape || h.roofHeight != null || h.roofEvidence || h.tile ||
        h.roofShape || h.roofMaterial || h.roofPhoto || h.pitchedRoof || h.roofWarm ||
        h.nearTile || h.tiered || h.stepped || h.houseDistrict || h.estimate ||
        h.metadata?.roofMaterial || h.metadata?.roofHeight != null ||
        Object.keys(h.metadata || {}).some(k => /^(building:)?roof:/.test(k)) ||
        h.colour || h.glass || h.nearCoat || h.streetscape?.roofs?.length ||
        h.doorType || h.mappedEntry || h.entryId || h.front?.entrance != null ||
        h.tenants?.length || h.outlets?.length || h.fittings?.length ||
        h.metadata?.historic || h.metadata?.architecture || h.metadata?.roofShape ||
        h.detailTier < 3 || h.coverageTier < 3) continue;

    // streets.js marks every short extrusion pitched, even when no roof
    // was surveyed. Accept only the unestimated 5 m or one-storey fallback.
    if (h.pitched && (h.pitched !== true || h.unknown !== true ||
        (h.height !== 5 && h.height !== 4.4))) continue;

    const ring = h.rim[0];
    const points = ring.map(([x,z]) => [
      (frame.ox-i+x/frame.span)*4096, (frame.oz-j+z/frame.span)*4096
    ]);
    for (const parcel of fronts) {
      const ids = parcel.map(([u,v]) => points.findIndex(([x,z]) => Math.hypot(x-u,z-v)<.2));
      if (ids.includes(-1)) continue;
      const [a,b] = ids;
      const edge = (a+1)%4 === b ? a : (b+1)%4 === a ? b : -1;
      if (edge < 0 || h.shared?.has(edge)) continue;
      const [x,z] = ring[a], [u,v] = ring[b];
      const length = Math.hypot(u-x,v-z);
      if (length < 4.1) continue;
      const t = parcel === fronts[0] ? 1.65/length : .5;
      // The shared frontage solver projects the portal onto this wall and
      // supplies the same opening to glazing, door motion and collision.
      Object.assign(h, {
        levels:2, height:7.6, shape:"flat", pitched:false, kind:"retail", doorType:"glazed",
        mappedEntry:[x+(u-x)*t,z+(v-z)*t]
      });
      break;
    }
  }
}
