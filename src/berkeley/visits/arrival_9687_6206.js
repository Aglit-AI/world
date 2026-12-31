// Ankara, OpenStreetMap via World OpenFreeMap 14/9687/6206.
// Tier 3 inferred finishes. Preserve the mapped footprint and total height.
import {preserved} from "../handmade.js";

// Ulus Victory Monument, Column of Julian and Mimar Sinan Monument,
// projected to the tile's 4096-unit grid.
const arrivals = [[1037,414], [1279,39], [1106,3186]];
const ulus = ["#d8c6ae", "#c7b6a5", "#e4d6c0", "#caab94"];
const sinan = ["#dedad0", "#c9c3b8", "#d8c9b3", "#c4bcb1"];

function vacant(h) {
  const m = h.metadata;
  return h.unknown === true && h.rim?.length === 1 && h.rim[0].length >= 3 &&
    !preserved(h) && !(h.coverageTier <= 3 || h.detailTier <= 3 ||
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

// Tier 3 only. Exact unlabelled OpenFreeMap outlines with two or three
// estimated storeys. The Ankara streetscape supplies the clay palette.
const lowBlocks = new Set([
  "608,108;614,53;634,112;645,55",
  "663,117;672,63;691,121;698,65",
  "691,121;698,65;717,126;722,67",
  "717,126;722,67;739,128;745,71",
  "739,128;745,71;765,133;772,73",
  "765,133;772,73;795,136;803,78",
  "1427,363;1428,342;1450,365;1452,344",
  "1399,364;1400,334;1422,366;1424,336",
  "1599,252;1599,272;1625,251;1626,272",
  "1570,220;1570,239;1592,220;1592,240",
  "1642,198;1644,178;1660,199;1663,181",
  "1628,165;1634,143;1643,169;1651,149",
  "1671,120;1676,98;1690,123;1692,101",
  "1741,44;1752,21;1766,55;1778,30",
  "1793,18;1802,1;1814,28;1823,11",
  "1595,376;1606,335;1624,382;1632,340",
  "1573,372;1583,332;1595,376;1606,335",
  "1312,767;1312,782;1344,767;1344,783",
  "1378,798;1380,769;1406,799;1407,769",
  "947,3596;950,3621;970,3592;974,3618",
  "1516,3277;1518,3304;1530,3277;1531,3303",
  "1586,2988;1587,3009;1625,2986;1626,3007"
]);

function defaultSlope(h, points) {
  const street = h.streetscape;
  // streets and estimateHeights both set pitched for low shells. Require
  // the estimator's height as well as the flag, never a flat override.
  if (h.pitched !== true || ![2,3].includes(h.estimate) ||
      h.height !== 3.2*h.estimate + .85 || h.levels || h.roofMaterial ||
      h.roofWarm || h.roof || h.roofShape || h.roofColour || h.roofColor ||
      h.mappedCanopy || h.mappedPost || h.previewPart || h.arcade ||
      h.collegiate || street?.flat || street?.roof || street?.roofs ||
      street?.place?.city?.roof !== "clay") return false;
  return lowBlocks.has(points.map(String).sort().join(";"));
}

export function apply(data, frame, key, i, j) {
  if (i !== 9687 || j !== 6206) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!vacant(h)) continue;
    const ring = h.rim[0];
    const points = ring.map(([x,z]) => [
      Math.round((frame.ox - i + x / frame.span) * 4096),
      Math.round((frame.oz - j + z / frame.span) * 4096)
    ]);
    if (points.some(([x,z]) => x <= 0 || z <= 0 || x >= 4096 || z >= 4096)) continue;
    const district = arrivals.findIndex(([u,v]) =>
      points.some(([x,z]) => Math.hypot(u-x,v-z) <= 520));
    if (district < 0) continue;

    // Use the westmost grid point so the finish survives a ring reversal.
    const west = Math.min(...points.map(([x,z]) => x * 4096 + z));
    const finish = (Math.floor(west / 4096) + west) % 4;
    h.colour = (district === 2 ? sinan : ulus)[finish];

    // Low clay ridges only on small, nearly rectangular blocks.
    if (ring.length !== 4 || !defaultSlope(h, points)) continue;
    const edges = ring.map(([x,z],k) => {
      const [u,v] = ring[(k+1)%4];
      return [u-x,v-z];
    });
    const lengths = edges.map(([x,z]) => Math.hypot(x,z));
    if (Math.min(...lengths) < 5 || Math.max(...lengths) > 32) continue;
    if (edges.some(([x,z],k) => {
      const next = (k+1)%4;
      const [u,v] = edges[next];
      return Math.abs(x*u + z*v) > .16 * lengths[k] * lengths[next];
    })) continue;
    Object.assign(h, {shape:"gabled", pitched:true,
      roofHeight:Math.min(1.6, Math.min(...lengths)*.15, h.height-3.2),
      tile:["#995847", "#a26450", "#914f3d", "#ad6951"][finish]});
  }
}
