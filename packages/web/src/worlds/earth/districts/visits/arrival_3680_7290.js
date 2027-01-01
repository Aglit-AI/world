// Mesones, Edificio Sancho Miquel. OSM via OpenFreeMap 14/3680/7290,
// Overture Buildings 20c0e8db-5da0-4c61-ab9e-e08cc5bbd75f.
// September 2024 street views from 56 and 58 Mesones. Tier 3 estimates:
// the portal is west of the restaurant, under the raised parapet.
// Preserve the shared street solver for glazing, moving leaves and sills.
import {preserved} from '../handmade.js';

const outline = [[754,1376],[770,1378],[763,1423],[747,1421]];
const id = 'mesones-sancho-miquel-front';

function stock(h) {
  return !preserved(h) && h.rim?.length === 1 && h.rim[0].length === 4 &&
    h.height === 11 && (!h.levels || h.levels === 3) &&
    !((h.detailTier ?? 4) <= 3 || (h.coverageTier ?? 4) <= 3 || h.authored || h.owner ||
      h.claimed || h.reserved || h.edited || h.campusArt || h.draw || h.plan ||
      h.hidden || h.model || h.reviewedShell || h.part || h.lift || h.profile ||
      h.measured || h.heritage || h.tiered || h.stepped || h.inferred ||
      h.styleInfo || h.design || h.shape || h.roofEvidence || h.roofPhoto ||
      h.roofHeight != null || h.tile || h.pitchedRoof || h.surveyHeight || h.structureKind || h.fittings?.length ||
      h.metadata?.roofShape || h.metadata?.roofMaterial || h.metadata?.historic ||
      h.colour || h.glass || h.entryId || h.mappedEntry || h.doorType ||
      h.front?.entrance != null || h.tenants?.length || h.outlets?.length ||
      h.name && h.name !== 'Edificio Sancho Miquel');
}

export function apply(data, frame, key, i, j) {
  if (i !== 3680 || j !== 7290 || !(frame.span > 0)) return;
  const points = outline.map(([u,v]) => [
    (i-frame.ox+u/4096)*frame.span, (j-frame.oz+v/4096)*frame.span
  ]);
  let target;
  for (const cell of data.cells.values()) {
    if (cell.sites?.some(s => s.id === id)) return;
    for (const h of cell.houses) {
      const ring = h.rim?.[0];
      if (ring?.length !== 4) continue;
      const indices = points.map(([a,b]) => ring.findIndex(([x,z]) => Math.hypot(x-a,z-b)<.02));
      if (indices.includes(-1)) continue;
      const [a,b] = indices;
      const edge = (a+1)%4 === b ? a : (b+1)%4 === a ? b : -1;
      if (target || edge < 0 || !stock(h) || h.shared?.has(edge) ||
          data.authoredSpans?.some(s => s.matchesSpan?.(h))) return;
      target = {cell,h,edge};
    }
  }
  if (!target?.cell.sites) return;
  const {cell,h,edge} = target;
  const [[x,z],[u,v]] = points;
  const length = Math.hypot(u-x,v-z);
  if (length < 8.6 || length > 9.8) return;
  const c = (u-x)/length, s = (v-z)/length, yaw = -Math.atan2(s,c);
  const entry = [x+.22*(u-x),z+.22*(v-z)];
  // The parser infers pitch solely from height on this untagged extrusion.
  Object.assign(h,{levels:3,shape:'flat',pitched:false,colour:'#e3dece',
    mappedEntry:entry,doorType:'metal',detailTier:3});
  cell.sites.push({id,kind:'monument',detailTier:3,x:h.x,z:h.z,
    draw(site,ground,{box}) {
      if (!cell.houses.includes(h) || h.mappedEntry !== entry || preserved(h) ||
          h.shared?.has(edge) || h.campusArt || h.model || h.authored) return;
      const datum = h.anchor || h;
      let base = ground(datum.x,datum.z);
      for (const p of datum.supportPoints || []) base = Math.max(base,ground(...p));
      const top = h.eave ?? base+h.height;
      const sill = ground(...entry);
      if (!Number.isFinite(top+sill)) return;
      function band(t,y,out,width,height,depth,tint) {
        box(x+c*t+s*out,y,z+s*t-c*out,width,height,depth,yaw,tint);
      }
      const stone = '#c7bda9', plaster = '#e3dece', iron = '#65484a';
      // Raised west bay, stepped shoulders and a thin weathering course.
      const mid = .22*length;
      band(length/2,top+.07,0,length,.16,.27,stone);
      band(mid,top+.32,0,.44*length,.38,.26,plaster);
      band(mid,top+.55,0,.36*length,.12,.29,stone);
      for (const t of [.025,.415,.975])
        band(length*t,top+.25,.04,.24,.64,.34,plaster);
      // Wrap the portal hood around the stock transom, clear of leaf travel.
      band(mid,sill+3.13,.73,3.36,.13,1.54,stone);
      band(mid,sill+3.22,1.47,3.42,.12,.16,iron);
      for (const side of [-1,1]) {
        band(mid+side*1.63,sill+3.21,.73,.1,.12,1.46,iron);
        band(mid+side*1.49,sill+2.95,.28,.19,.25,.56,stone);
      }
      // Shallow red fascia over the adjoining restaurant, no second door.
      band(.742*length,sill+3.04,.31,.49*length,.11,.65,iron);
      band(.742*length,sill+2.94,.62,.49*length,.21,.09,'#893e36');
    }
  });
}
