// Beyoğlu, z14/9511/6140. World geography, OpenStreetMap and Overture.
// Tier 3 inferred plaster and roof finishes only. Keep measured geometry intact.
import {preserved} from '../handmade.js';

// French Institute, North Macedonia Cultural Centre and Republic Monument
// projected onto the same 4096-unit tile as the mapped rings.
const arrivals = [[517.74,2448.74], [968.01,2145.99], [586.72,2307.17]];
const render = ['#dfceac','#d3b39a','#ece1cb','#cebcab','#c4afa1','#e4c6a5'];
const roofs = ['#955947','#ab6248','#935347','#ac7056'];

function eligible(h) {
  const m = h.metadata;
  return h.unknown === true && !preserved(h) && h.rim?.length === 1 &&
    h.rim[0].length >= 3 && h.height >= 4 && h.height <= 32 &&
    !(h.coverageTier < 3 || h.detailTier < 3 || h.owner || h.claimed || h.authored ||
      h.edited || h.inferred || h.model || h.profile || h.draw || h.styleInfo ||
      h.campusArt || h.part || h.tiered || h.stepped || h.lift || h.reviewedShell ||
      h.houseDistrict || h.entryId || h.mappedEntry || h.plan || h.residence ||
      h.name || h.named || h.landmark || h.heritage || h.kind || h.design ||
      h.fittings?.length || h.outlets?.length || h.colour || h.tile || h.glass ||
      h.roofEvidence || h.roofPhoto || h.nearTile || h.nearCoat || m?.historic ||
      m?.wikidata || m?.architecture || m?.roofMaterial || m?.['building:material'] ||
      m?.is_underground || m?.name || h.interior || h.underground);
}

export function apply(data, frame, key, i, j) {
  if (i !== 9511 || j !== 6140) return;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!eligible(h)) continue;
    const ring = h.rim[0];
    let u = 0, v = 0;
    for (const [x,z] of ring) {
      const a = (frame.ox-i+x/frame.span)*4096;
      const b = (frame.oz-j+z/frame.span)*4096;
      if (!(a>0 && a<4096 && b>0 && b<4096)) { u = NaN; break; }
      u += a;
      v += b;
    }
    u /= ring.length;
    v /= ring.length;
    // Cover the approaches within 225 metres. Leave the monument island alone.
    if (!arrivals.some(([x,y]) => Math.hypot(u-x,v-y)<499) ||
        Math.hypot(u-594,v-2280)<45) continue;
    const lot = Math.round(u)*31 + Math.round(v)*17;
    h.colour = render[lot % render.length];
    h.tile = h.pitched || h.height < 17 ? roofs[lot % roofs.length] :
      ['#91887d','#a9a094','#878681'][lot % 3];
  }
}
