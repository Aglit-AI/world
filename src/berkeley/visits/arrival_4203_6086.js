// Lincoln Park Zoo, Sunform. OpenFreeMap 20261227_080001_pt, OSM contributors.
// The pedestrian tunnel joins the west footway at (2833,3413) and exits
// at (2981,3411). Tier 3 section: infer width and headroom within the
// five-metre fallback shell. The west recess accommodates the game's
// estimated sculpture and approach, not a surveyed entrance or floor plan.
import {preserved} from '../handmade.js';

const outline = '2868,3449;2864,3446;2864,3441;2837,3442;2837,3432;2833,3432;2832,3397;2980,3394;2982,3426;2979,3426;2979,3438;2968,3438;2967,3444;2954,3445;2950,3444;2950,3439;2910,3441;2911,3445;2908,3448;2895,3448;2893,3446;2893,3441;2881,3442;2882,3448';

function wing(ring, height) {
  let x=0, z=0, area=0;
  for (let i=0; i<ring.length; i++) {
    const [a,b]=ring[i], [c,d]=ring[(i+1)%ring.length];
    x+=a; z+=b;
    area+=(a-ring[0][0])*(d-ring[0][1])-(c-ring[0][0])*(b-ring[0][1]);
  }
  return {x:x/ring.length,z:z/ring.length,size:area/2,rim:[ring],
    height,lift:0,levels:1,shape:'flat',pitched:false,unknown:false,
    detailTier:3,authored:true,protected:true};
}

export function apply(data,frame,key,i,j) {
  if (i!==4203 || j!==6086) return;
  const unit=frame.span/4096;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.rim?.length!==1 || h.rim[0].length!==24 || !h.unknown ||
        h.height!==5 || h.lift || h.levels || preserved(h) || h.detailTier<3 ||
        h.coverageTier<3 || h.name || h.named || h.claimed || h.authored ||
        h.owner || h.reserved || h.handmade || h.edited || h.landmark ||
        h.plan || h.draw || h.model || h.mappedEntry || h.entryId ||
        h.surveyHeight || h.measured || h.reviewedShell || h.metadata?.historic ||
        h.metadata?.wikidata || h.heritage || h.styleInfo?.spec || h.campusArt ||
        h.tagged || h.fittings?.length || h.tenants?.length || h.part ||
        h.structureKind || h.tiered || h.stepped || h.profile || h.shape ||
        h.roofHeight || h.roofEvidence || h.roofPhoto || h.previewPart) continue;
    const r=h.rim[0];
    if (r.map(([x,z])=>[Math.round(x/unit+(frame.ox-i)*4096),
        Math.round(z/unit+(frame.oz-j)*4096)]).join(';')!==outline) continue;

    // Keep the complete roof and both projecting south bays. Cut the
    // ground walls back on either side of the through route (4.0 m).
    const point=(u,v)=>[r[6][0]+(u-2832)*unit,r[6][1]+(v-3397)*unit];
    const side=(u,offset)=>3413-(u-2833)/74+offset;
    const east=offset=>{
      const u=2980+(side(2980,offset)-3394)/(16+1/74);
      return point(u,side(u,offset));
    };
    const u=2832+(side(2832,-4.5)-3397)/(35+1/74);
    const north=wing([r[6],r[7],east(-4.5),point(u,side(u,-4.5))],4);
    const south=wing([point(2853,side(2853,4.5)),east(4.5),...r.slice(8),
      ...r.slice(0,3),point(2853,3441+11/27)],4);
    if (!(north.size>0 && south.size>0)) return;
    Object.assign(h,{lift:4,mappedCanopy:true,shape:'flat',pitched:false,
      unknown:false,detailTier:3,authored:true,protected:true});
    cell.houses.push(north,south);
    return;
  }
}
