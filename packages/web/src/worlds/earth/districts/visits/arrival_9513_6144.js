// Sadun and Oda Boro Monument, Kalamış. Overture Popular pack 14/9513/6144,
// inspected 2026-12-30. Tier 3 inferred render and roof finishes only.
// The low marina frontage runs west of the paired three-storey blocks.
import {preserved} from "../handmade.js";

const quay = ["#e8dfcc", "#d2dad6", "#eedcc1", "#cec4b4"];
const avenue = ["#dfd3c5", "#d4c4b0", "#e6e1d7", "#cecacc"];
const clay = ["#a25b43", "#99513d", "#ae654b", "#975b49"];
const cap = ["#858481", "#797d80", "#94918b", "#777373"];

export function apply(data, frame, key, i, j) {
  if (i !== 9513 || j !== 6144) return;
  const [x,z] = frame.position(40.97658137, 29.04105536);
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.source !== "Overture" || !h.id?.startsWith("overture-") ||
        h.rim?.length !== 1 || h.rim[0].length < 3 || preserved(h) ||
        h.detailTier <= 2 || h.coverageTier <= 2 || h.owner || h.claimed ||
        h.authored || h.edited || h.model || h.draw || h.profile || h.campusArt ||
        h.part || h.lift || h.tiered || h.residence || h.entryId || h.plan ||
        h.styleInfo || h.design || h.glass || h.material || h.landmark ||
        h.heritage || h.reviewedShell || h.houseDistrict || h.mappedEntry ||
        h.metadata?.historic || h.metadata?.architecture) continue;
    const east = h.x - x, south = h.z - z;
    if (!(Math.hypot(east, south) <= 275)) continue;
    // Keep both finishes stable across reloads and changes of world origin.
    const bay = parseInt(h.id.slice(9, 11), 16);
    if (!Number.isFinite(bay)) continue;
    const walls = east < 0 && h.height < 13 ? quay : avenue;
    if (!h.colour && !h.nearCoat && !h.streetscape?.wallTone &&
        !h.metadata?.["building:material"]) h.colour = walls[bay % 4];
    if (!h.tile && !h.nearTile && !h.streetscape?.roofTone &&
        !h.roofPhoto && !h.roofEvidence && !h.roofWarm && !h.metadata?.roofMaterial)
      h.tile = (h.pitched ? clay : cap)[(bay >> 2) % 4];
  }
}
