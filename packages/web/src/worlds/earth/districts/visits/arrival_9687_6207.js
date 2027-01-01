// Ankara, Kizilay. OpenStreetMap via OpenFreeMap 14/9687/6207, 2026-12-27. Tier 3 inferred finishes.
import {preserved} from '../handmade.js';

// Human Rights Monument and Guven Monument on the 4096-unit tile grid.
const arrivals = [[1277,1762], [805,1562]];
const yuksel = ['#dfd1bf','#d6bcac','#e6dac8','#cbb8aa'];
const guvenpark = ['#c3bdb4','#e0dcd1','#c5c6c3','#d5cbbd'];

function vacant(h) {
  const m = h.metadata;
  return h.unknown === true && h.rim?.length === 1 && h.rim[0].length >= 3 &&
    !preserved(h) && !(h.coverageTier <= 3 || h.detailTier <= 3 ||
      h.interior || h.openings || h.doors || h.owner || h.claimed || h.authored || h.edited || h.inferred ||
      h.model || h.profile || h.draw || h.styleInfo || h.campusArt ||
      h.part || h.tiered || h.stepped || h.lift || h.reviewedShell ||
      h.houseDistrict || h.entryId || h.mappedEntry || h.plan || h.residence ||
      h.name || h.named || h.landmark || h.heritage || h.kind || h.design ||
      h.surveyHeight || h.measured || h.fittings?.length || h.outlets?.length ||
      h.colour || h.tile || h.glass || h.shape || h.roofHeight || h.roofEvidence ||
      h.roofPhoto || h.nearTile || h.nearCoat || m?.historic || m?.wikidata ||
      m?.architecture || m?.roofShape || m?.roofMaterial || m?.["building:material"]);
}

export function apply(data, frame, key, i, j) {
  if (i !== 9687 || j !== 6207) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!vacant(h)) continue;
    const ring = h.rim[0];
    const points = ring.map(([x,z]) => [
      Math.round((frame.ox - i + x / frame.span) * 4096),
      Math.round((frame.oz - j + z / frame.span) * 4096)
    ]);
    if (points.some(([x,z]) => x <= 0 || z <= 0 || x >= 4096 || z >= 4096)) continue;
    const district = arrivals.findIndex(([u,v]) =>
      points.some(([x,z]) => Math.hypot(u-x,v-z) <= 690));
    if (district < 0) continue;

    // Use the westmost grid point so the finish survives a ring reversal.
    const west = Math.min(...points.map(([x,z]) => x * 4096 + z));
    const finish = (Math.floor(west / 4096) + west) % 4;
    h.colour = (district === 1 ? guvenpark : yuksel)[finish];

    // Keep roof form and height. Use muted aggregate on bare flat roofs.
    if (!h.pitched && h.height >= 5) {
      h.tile = ['#918780','#a3988c','#887f78','#99948d'][finish];
    }
  }
}
