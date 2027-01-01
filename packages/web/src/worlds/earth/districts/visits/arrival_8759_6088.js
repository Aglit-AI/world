// Piazza Navona approach, OpenFreeMap / OpenStreetMap contributors.
// z14/8759/6088, extent 4096. T3 inferred ochre limewash and fired clay.
// Keep the irregular roof silhouette, existing openings and mapped height.
import {preserved} from "../handmade.js";

const outline = [
  [2350,724],[2351,698],[2356,671],[2371,622],[2392,626],
  [2400,638],[2402,649],[2400,654],[2367,729]
];

// Simple outer rings in the grouped 5 m layer. T3 finishes only.
// Match all corners regardless of winding or streaming origin.
const approaches = [
  [0,2573,598,2614,598,2614,616,2574,616],
  [2,3607,2079,3612,2059,3636,2061,3632,2083],
  [1,3533,731,3537,754,3506,760,3503,736],
  [3,2520,1756,2488,1788,2471,1773,2502,1741],
  [2,1524,3335,1534,3358,1512,3365,1505,3341],
  [1,1766,1078,1735,1114,1714,1094,1747,1061],
  [0,2314,1224,2278,1213,2286,1170,2325,1179],
  [1,3732,1861,3762,1860,3764,1887,3732,1889],
  [2,3786,2657,3798,2630,3817,2639,3809,2666],
  [3,2582,1359,2611,1367,2595,1428,2566,1420],
  [1,2485,548,2479,524,2503,524,2505,549],
  [0,4028,1981,4006,1959,4021,1945,4039,1965],
  [3,3409,1080,3408,1060,3426,1059,3427,1078],
  [2,3909,546,3879,548,3879,499,3908,500],
  [0,2328,3048,2309,3053,2304,3033,2323,3028],
  [1,1920,2911,1888,2927,1874,2899,1906,2883],
  [2,2474,1211,2435,1213,2434,1181,2474,1178],
  [3,2423,837,2425,860,2404,860,2407,839]
];
const plaster = ["#dfb584", "#cc9271", "#e4caa2", "#d6a16d"];
const clay = ["#a95e43", "#99523d", "#ad694d", "#985740"];

function finish(ring, frame) {
  const points = ring.map(([x,z]) => [
    (frame.ox - 8759 + x / frame.span) * 4096,
    (frame.oz - 6088 + z / frame.span) * 4096
  ]);
  if (ring.length === 4) {
    const match = approaches.find(row => [1,3,5,7].every(k =>
      points.some(([x,y]) => Math.hypot(x-row[k], y-row[k+1]) < .2)));
    return match?.[0];
  }
  return outline.every(([u,v]) =>
    points.some(([x,y]) => Math.hypot(x-u,y-v) < .2)) ? 0 : undefined;
}

export function apply(data, frame, key, i, j) {
  if (i !== 8759 || j !== 6088) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.unknown !== true || h.rim?.length !== 1 ||
        preserved(h)) continue;
    const n = h.rim[0].length;
    if (!(n === 4 && h.height === 5 || n === outline.length && h.height === 17)) continue;
    if (h.fittings?.length || h.outlets?.length || h.measured || h.surveyHeight) continue;
    const m = h.metadata;
    if (h.coverageTier < 3 || h.detailTier < 3 || h.owner || h.claimed ||
        h.authored || h.edited || h.inferred || h.model || h.profile || h.draw ||
        h.styleInfo || h.campusArt || h.part || h.tiered || h.stepped || h.lift ||
        h.reviewedShell || h.houseDistrict || h.kind || h.design || h.colour ||
        h.tile || h.glass || h.roofEvidence || h.roofPhoto || h.nearTile ||
        h.nearCoat || m?.historic || m?.wikidata || m?.architecture ||
        m?.roofMaterial || m?.["building:material"]) continue;
    const index = finish(h.rim[0], frame);
    if (index === undefined) continue;
    h.colour = plaster[index];
    h.tile = clay[index];
  }
}
