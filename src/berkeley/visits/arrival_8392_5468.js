// Grote Markt, Antwerp. OpenStreetMap contributors via OpenFreeMap 20261227,
// 14/8392/5468. Tier 3 roof profiles inferred from narrow, deep parcels.
// South frontage and return, east approach, then north side. No City Hall parts.
import {preserved} from "../handmade.js";

const parcels = [
  [[1005,4060],[993,4062],[988,4016],[1001,4015]],
  [[1023,4013],[1028,4050],[1018,4051],[1013,4014]],
  [[990,4031],[993,4062],[980,4063],[977,4032]],
  [[1073,3999],[1113,3997],[1114,4009],[1075,4011]],
  [[973,3811],[996,3743],[1022,3752],[996,3816]],
  [[948,3775],[965,3779],[956,3807],[939,3804]],
  [[956,3807],[974,3751],[991,3757],[973,3811]],
  [[1055,3837],[1075,3799],[1090,3807],[1069,3844]],
  [[1095,3853],[1126,3797],[1144,3808],[1116,3860]]
];

function eligible(h) {
  const m = h.metadata;
  return h.unknown === true && h.rim?.length === 1 && h.rim[0].length === 4 &&
    h.height > 4 && h.height < 21 && !preserved(h) &&
    !(h.coverageTier < 3 || h.detailTier < 3 || h.nearCoat || h.streetscape?.roofs?.length || h.tenants?.length || h.owner || h.claimed || h.authored ||
      h.edited || h.inferred || h.model || h.profile || h.draw || h.styleInfo ||
      h.campusArt || h.part || h.tiered || h.stepped || h.lift || h.reviewedShell ||
      h.houseDistrict || h.entryId || h.mappedEntry || h.plan || h.residence ||
      h.name || h.named || h.landmark || h.heritage || h.kind || h.design ||
      h.surveyHeight || h.measured || h.levels || h.fittings?.length || h.outlets?.length ||
      h.colour || h.tile || h.glass || h.shape || h.roofHeight || h.roofEvidence ||
      h.roofPhoto || h.nearTile || h.nearCoat || m?.historic || m?.wikidata ||
      m?.architecture || m?.roofShape || m?.roofMaterial || m?.["building:material"]);
}

export function apply(data, frame, key, i, j) {
  if (i !== 8392 || j !== 5468) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!eligible(h)) continue;
    const ring = h.rim[0];
    const corners = ring.map(([x,z]) => [
      (frame.ox - i + x / frame.span) * 4096,
      (frame.oz - j + z / frame.span) * 4096
    ]);
    if (!parcels.some(parcel => parcel.every(([u,v]) =>
      corners.some(([a,b]) => Math.hypot(a-u,b-v) < .2)))) continue;

    // Align the ridge with the deep lot using the renderer's gable fit.
    // Keep the mapped envelope and leave headroom above the shopfront.
    const width = Math.min(...ring.map(([x,z],k) => {
      const [a,b] = ring[(k+1)%4];
      return Math.hypot(a-x,b-z);
    }));
    const roofHeight = Math.min(width * .34, h.height - 3.3, 3.2);
    Object.assign(h, {shape:"gabled", pitched:true, roofHeight});
  }
}
