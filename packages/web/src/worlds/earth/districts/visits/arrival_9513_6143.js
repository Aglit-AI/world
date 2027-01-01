// Kadikoy Fighting Bull. Tier 3 inferred finishes on mapped Overture shells.
// The first four frontages face the junction from east, southwest and north.
import {preserved} from "../handmade.js";

const square = new Map([
  ["7482c3aa", "#e5d4bc"], ["bd3fe727", "#d1c5ba"],
  ["27eac6ba", "#e9e3d6"], ["02ae67ff", "#d7b59e"]
]);
const plaster = ["#ded4c4", "#ebe4d6", "#c8c6be", "#e1c5ac", "#d2c0b4", "#e5d9bd"];
const clay = ["#a75c44", "#914e3d", "#ad6a52", "#965944"];
const flat = ["#878481", "#95938d", "#777b80", "#908981"];

export function apply(data, frame, key, i, j) {
  if (i !== 9513 || j !== 6143) return;
  const [x,z] = frame.position(40.99045933, 29.02913403);
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.source !== "Overture" || !/^overture-[0-9a-f]{8}-/.test(h.id) ||
        h.rim?.length !== 1 || h.rim[0].length < 3 || preserved(h) ||
        h.detailTier <= 2 || h.coverageTier <= 2 || h.owner || h.claimed ||
        h.authored || h.edited || h.model || h.draw || h.profile || h.campusArt ||
        h.heritage || h.reviewedShell || h.houseDistrict || h.mappedEntry ||
        h.metadata?.historic || h.metadata?.architecture ||
        !(Math.hypot(h.x-x, h.z-z) <= 350)) continue;
    const prefix = h.id.slice(9,17);
    const n = parseInt(prefix,16);
    if (!h.colour && !h.nearCoat && !h.streetscape?.wallTone &&
        !h.metadata?.["building:material"])
      h.colour = square.get(prefix) ?? plaster[n % plaster.length];
    if (!h.tile && !h.nearTile && !h.streetscape?.roofTone && !h.roofPhoto &&
        !h.roofEvidence && !h.roofWarm && !h.metadata?.roofMaterial)
      h.tile = (h.pitched ? clay : flat)[(n >>> 8) % 4];
  }
}
