import {stockForm,roofChoice} from '../../../worlds/earth/regions/stockForms.js';

// Last resort for ordinary detached stock after both the rectangular fitter
// and the wing coverage test failed. Never feed an estimate into local votes.
export function recessedHomeRoof(b,look){
  const c=b.streetscape,p=c?.place,m=b.metadata,r=b.rim[0];
  if(!p?.region||p.city||p.campus||look.districtStyle?.name!==p.region.name||
     c.roof||c.flat||c.roofTone||c.roofs?.length||c.nearbyHandmade||look.roofHint||
     b.unknown!==true||b.category||b.name||b.handmade||b.owner||b.reserved||b.seed==null||b.kind||b.tagged||b.part||b.structureKind||b.tiered||
     b.stepped||b.lift||b.measured||b.surveyHeight||b.profile||b.campusArt||b.authored||b.edited||
     b.styleInfo||b.entryId||b.heritage||b.east||b.kp||b.draw||b.houseDistrict||
     b.residence||b.mappedPost||b.mappedCanopy||b.steps||b.colonnade||b.shared?.size||
     b.shape||b.roofHeight||b.tile||b.nearTile||b.paletteTile||b.roofWarm||
     b.roofPhoto||b.roofEvidence||b.pitchedRoof||b.partSlope||b.glass||
     m?.roofMaterial||m?.roofShape||m?.year||m?.historic||m?.architecture||
     m?.use&&!/^(yes|house|detached|residential)$/.test(m.use)||
     b.detailTier!=null&&b.detailTier!==4||b.rim.length!==1||r.length<9||r.length>24||
     !b.faces?.length||!(b.size>=38&&b.size<=420&&b.height>=3.6&&b.height<=13))return;
  const kind=roofChoice(stockForm(b,p.region),b.seed,false);
  if(kind!=='hip'&&kind!=='gable')return;

  // Work in metres in the longest edge's frame. Skip narrow, deeply
  // recessed and multi-wing plans where a single ridge is a poor fit.
  let dx=0,dz=0,longest=0;
  for(let i=0;i<r.length;i++){
    const [a,b]=r[i],[u,v]=r[(i+1)%r.length],len=Math.hypot(u-a,v-b);
    if(len<.35)return;
    if(len>longest){longest=len;dx=(u-a)/len;dz=(v-b)/len}
  }
  const us=r.map(([a,b])=>a*dx+b*dz),vs=r.map(([a,b])=>b*dx-a*dz);
  const u0=Math.min(...us),v0=Math.min(...vs);
  let w=(Math.max(...us)-u0)/2,d=(Math.max(...vs)-v0)/2;
  const x=(u0+w)*dx-(v0+d)*dz,z=(u0+w)*dz+(v0+d)*dx;
  if(d>w){[w,d]=[d,w];[dx,dz]=[-dz,dx]}
  if(d<2||w>3*d||b.size<3.2*w*d)return;
  const rise=Math.min(d*(kind==='hip'?.4:.48),b.height*.23,2.6,
    b.height-Math.max(3.05,2.95*(b.levels||b.estimate||1)));
  if(!(rise>=.45))return;

  // Each triangle is clipped to the lowest plane. Clipping the entire
  // concave ring at once would bridge returns. Use the same planes for
  // climb height and split fascia only on the original perimeter.
  const planes=[(u,v)=>d-v,(u,v)=>d+v];
  if(kind==='hip')planes.push(u=>w-u,u=>w+u);
  const height=(u,v)=>rise*Math.max(0,Math.min(...planes.map(f=>f(u,v))))/d;
  const local=r.map(([a,c])=>[(a-x)*dx+(c-z)*dz,(c-z)*dx-(a-x)*dz]);
  const project=([u,v])=>[x+u*dx-v*dz,height(u,v),z+u*dz+v*dx];
  const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  const faces=[],sides=[];
  let area=0;
  for(const plane of planes){
    const cuts=planes.filter(f=>f!==plane).map(f=>([u,v])=>f(u,v)-plane(u,v));
    for(let i=0;i<b.faces.length;i+=3){
      let poly=b.faces.slice(i,i+3).map(k=>local[k]);
      for(const cut of cuts){
        if(!poly.length)break;
        const out=[];
        let a=poly.at(-1),s=cut(a);
        for(const q of poly){
          const t=cut(q);
          if(s*t<0)out.push(lerp(a,q,s/(s-t)));
          if(t>=0)out.push(q);
          a=q;s=t;
        }
        poly=out;
      }
      const points=poly.map(project);
      for(let j=2;j<points.length;j++){
        const a=points[0],q=points[j-1],v=points[j];
        const cross=(q[0]-a[0])*(v[2]-a[2])-(q[2]-a[2])*(v[0]-a[0]);
        if(Math.abs(cross)<1e-8)continue;
        area+=Math.abs(cross)/2;
        faces.push(cross>0?[a,v,q]:[a,q,v]);
      }
    }
    for(let i=0;i<local.length;i++){
      const a=local[i],q=local[(i+1)%local.length];
      let lo=0,hi=1;
      for(const cut of cuts){
        const s=cut(a),t=cut(q);
        if(s<0&&t<0){hi=0;break}
        if(s<0)lo=Math.max(lo,s/(s-t));
        if(t<0)hi=Math.min(hi,s/(s-t));
      }
      if(hi-lo<1e-8)continue;
      const A=project(lerp(a,q,lo)),B=project(lerp(a,q,hi));
      const low=[A[0],0,A[2]],end=[B[0],0,B[2]];
      if(B[1]>1e-6)sides.push([low,B,end]);
      if(A[1]>1e-6)sides.push([low,A,B]);
    }
  }
  if(!(Math.abs(area-b.size)<=.01))return;
  return {x,z,dx,dz,w,d,rise,kind,yaw:-Math.atan2(dz,dx),slope:{faces,sides,height}};
}
