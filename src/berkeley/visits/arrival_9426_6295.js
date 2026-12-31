// Konak, Izmir. Ship Frame Sculpture (38.41988486, 27.12717399) and First Bullet Monument (38.4193895, 27.12835102).
// Tier 3 inferred plaster and flat roof finishes on mapped shells only.
import {preserved} from "../handmade.js";

function vacant(h) {
  const m = h.metadata;
  return h.unknown === true && h.rim?.length === 1 && h.rim[0].length >= 3 &&
    !h.protected && !preserved(h) && !(h.coverageTier <= 3 || h.detailTier <= 3 ||
      h.owner || h.claimed || h.authored || h.edited || h.inferred ||
      h.model || h.profile || h.draw || h.styleInfo || h.campusArt ||
      h.part || h.tiered || h.stepped || h.lift || h.reviewedShell ||
      h.houseDistrict || h.entryId || h.mappedEntry || h.plan || h.residence ||
      h.name || h.named || h.landmark || h.heritage || h.kind || h.design ||
      h.surveyHeight || h.measured || h.fittings?.length || h.outlets?.length ||
      h.colour || h.tile || h.glass || h.shape || h.roofHeight || h.roofEvidence ||
      h.roofPhoto || h.nearTile || h.nearCoat || m?.historic || m?.wikidata ||
      m?.architecture || m?.roofShape || m?.roofMaterial || m?.["building:material"]);
}

const limestone = ["#f0e3cc", "#ede6d9", "#d9d2c6", "#e4c5ab"];
const inland = ["#e1cfb9", "#d6b49c", "#eadbc9", "#d9d4c8"];
const roofs = ["#b9b1a3", "#b4aca1", "#bcb8af", "#afa797"];

export function apply(data, frame, key, i, j) {
  if (i !== 9426 || j !== 6295) return;
  const scale = 4096 / frame.span;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!vacant(h) || h.pitched || h.interior || h.openings?.length || h.doors?.length) continue;
    let nearest = Infinity, west = Infinity;
    for (const [x,z] of h.rim[0]) {
      const u = Math.round((frame.ox-i)*4096 + x*scale);
      const v = Math.round((frame.oz-j)*4096 + z*scale);
      if (!(u > 0 && v > 0 && u < 4096 && v < 4096)) {
        nearest = Infinity;
        break;
      }
      nearest = Math.min(nearest, Math.hypot(u-2408, v-1877), Math.hypot(u-2627, v-1995));
      west = Math.min(west, u*4096 + v);
    }
    if (nearest > 1380) continue;
    const finish = (Math.floor(west/4096)*3 + west) % 4;
    h.colour = (nearest < 450 ? limestone : inland)[finish];
    h.tile = roofs[finish];
  }
}
