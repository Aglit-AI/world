// Monti approaches to Via Cavour and the Forum. OpenStreetMap contributors,
// World OpenFreeMap pack, 14/8760/6088, 4096-unit rings checked 2026-12-30.
// Tier 3: infer low clay ridges and lime render from the local street fabric.
// Keep the archaeological precinct, Mercati and multipart roofs out of scope.
import {preserved} from "../handmade.js";

const finishes = [
  ["#dfb783", "#ac6245"],
  ["#d59972", "#995039"],
  ["#e5cba2", "#b56f50"],
  ["#c98b69", "#9d573f"]
];

// Finish, then four corners. Match the complete outline even when the
// streamed ring starts at another vertex or the local origin has moved.
const wings = [
  [0,1475,2090,1498,2083,1502,2109,1479,2114],
  [2,1501,2103,1498,2083,1530,2075,1533,2095],
  [1,1575,2127,1610,2114,1621,2145,1584,2158],
  [0,1681,2169,1689,2193,1665,2202,1657,2177],
  [3,1657,2177,1665,2202,1644,2209,1636,2185],
  [2,1773,2288,1765,2263,1799,2248,1809,2273],
  [1,1763,2352,1784,2343,1793,2364,1772,2373],
  [0,1801,2385,1781,2394,1772,2373,1793,2364],
  [2,1801,2435,1794,2408,1810,2403,1819,2429],
  [1,1836,1913,1868,1905,1875,1932,1844,1939],
  [3,1667,2042,1691,2032,1701,2054,1677,2065],
  [0,1733,1968,1749,1960,1764,1986,1744,1994],
  [2,1767,1942,1755,1907,1775,1901,1787,1935],
  [1,1739,1800,1766,1790,1784,1837,1757,1847],
  [2,1340,2010,1336,1992,1357,1988,1362,2004],
  [0,1406,1853,1393,1856,1382,1805,1397,1804]
];

function eligible(h) {
  const m = h.metadata;
  return h.unknown === true && h.rim?.length === 1 && h.rim[0].length === 4 &&
    h.height > 4 && h.height < 12 && !preserved(h) &&
    !(h.coverageTier < 3 || h.detailTier < 3 || h.owner || h.claimed || h.authored ||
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
  if (i !== 8760 || j !== 6088) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!eligible(h)) continue;
    const ring = h.rim[0];
    const uv = ring.map(([x,z]) => [
      (frame.ox - i + x / frame.span) * 4096,
      (frame.oz - j + z / frame.span) * 4096
    ]);
    const wing = wings.find(row => [1,3,5,7].every(k =>
      uv.some(([u,v]) => Math.hypot(u - row[k], v - row[k+1]) < .2)));
    if (!wing) continue;
    const width = Math.min(...ring.map(([x,z],k) => {
      const [u,v] = ring[(k+1)%4];
      return Math.hypot(u-x,v-z);
    }));
    const [colour,tile] = finishes[wing[0]];
    // Fit the rise inside the existing height. Keep at least 3.2 m below it.
    const roofHeight = Math.min(1.65, width * .14, h.height - 3.2);
    Object.assign(h, {shape:"gabled", pitched:true, roofHeight, colour, tile});
  }
}
