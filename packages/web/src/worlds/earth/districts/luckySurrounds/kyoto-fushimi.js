// Tier 3, inferred from the low tiled eaves beside the Fushimi approach.
// OSM via OpenFreeMap 14/14371/6491. Only the anonymous west-side block.
import {box as roofBox} from '../../../../mechanics/climb/solids.js';
import {preserved} from '../handmade.js';

export function apply(data,frame,i,j){
  if(i!==14371||j!==6491)return;
  const outline=[[639,1990],[652,1990],[653,2006],[640,2006]];
  const [cx,cz]=frame.position(34.967219,135.772508);
  let h,owner;
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-cx,b.z-cz)>.13||b.rim?.length!==1||b.rim[0].length!==4||
       Math.abs(b.size-49.81)>.35)continue;
    if(!outline.every(([u,v])=>b.rim[0].some(([x,z])=>
      Math.hypot((frame.ox-i+x/frame.span)*4096-u,(frame.oz-j+z/frame.span)*4096-v)<.08)))continue;
    if(h)return;
    h=b;owner=cell;
  }
  if(!h||!owner.sites||!h.unknown||h.height!==5||h.levels||preserved(h)||
     h.detailTier<3||h.coverageTier<3||h.claimed||h.owner||h.authored||h.reserved||
     h.protected||h.named||h.name||h.edited||h.handmade||h.draw||h.model||h.entryId||
     h.campusArt||h.profile||h.plan||h.anchor||h.reviewedShell||h.landmark||h.measured||
     h.part||h.previewPart||h.structureKind||h.stepped||h.tiered||h.lift||h.surveyHeight||
     h.heritage||h.styleInfo?.spec||h.metadata?.historic||h.metadata?.wikidata||
     h.metadata?.roofMaterial||h.metadata?.roofShape||h.tile||h.roofHeight||h.shape||
     h.roofPhoto||h.roofEvidence||h.pitchedRoof||h.fittings?.length)return;

  // Replace only the inferred roof budget above the original wall plate.
  const rise=Math.sqrt(h.size)*.16;
  h.height-=rise;
  h.shape='flat';
  h.pitched=false;
  h.tile='#424449';
  const {x,z}=h;
  owner.sites.push({kind:'monument',type:'fushimi-tile-cap',x,z,draw(site,ground,{box,tri},store,offset){
    const y=ground(x,z)+h.height,unit=frame.span/4096;
    const w=6.5*unit+.29,d=8*unit+.29,end=d-w+.32;
    const point=(u,v,a)=>[x+u+v/16,y+a,z+v];
    const peak=rise-.145;
    if(store&&offset){
      const X=x+offset.x,Z=z+offset.z,Y=y+offset.y;
      // Match the skewed eave and both clipped ends in world coordinates.
      store.add(roofBox(X,Z,w+d/16,d,0,Y-.15,Y+peak+.135,'roof',{
        footprint:(a,b)=>Math.abs(a-X-(b-Z)/16)<=w&&Math.abs(b-Z)<=d,
        sampleTop(a,b){
          const u=Math.abs(a-X-(b-Z)/16),v=Math.abs(b-Z);
          if(u<=.11&&v<=end+.14)return Y+peak+.135;
          return Y+peak-(peak-.07)*Math.max(u/w,(v-end)/(d-end));
        }
      }));
    }
    const ridgeA=point(0,-end,peak),ridgeB=point(0,end,peak);
    const corners=[point(-w,-d,.07),point(-w,d,.07),point(w,d,.07),point(w,-d,.07)];
    const [a,b,c,e]=corners;
    // Overlapping courses follow each hip, tapering to the ridge.
    for(const [p,q,r,s] of [[a,b,ridgeB,ridgeA],[b,c,ridgeB,ridgeB],
                            [c,e,ridgeA,ridgeB],[e,a,ridgeA,ridgeA]]){
      const mix=(m,n,t)=>m.map((v,k)=>v+(n[k]-v)*t);
      for(let k=0;k<12;k++){
        const t=k/12,u=(k+1)/12;
        const l=mix(p,s,t),m=mix(q,r,t),n=mix(q,r,u),o=mix(p,s,u);
        const tint=k%2?'#555962':'#50555c';
        tri(l,m,n,tint,true);
        if(k!==11||r!==s)tri(l,n,o,tint,true);
        const lip=l.map((v,i)=>i===1?v-.022:v),tip=m.map((v,i)=>i===1?v-.022:v);
        tri(l,lip,tip,'#34383e');tri(l,tip,m,'#34383e');
      }
      const dx=q[0]-p[0],dz=q[2]-p[2],length=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
      box((p[0]+q[0])/2,y+.008,(p[2]+q[2])/2,length+.04,.13,.115,yaw,'#423933');
      const count=Math.round(length/.52);
      for(let k=0;k<count;k++){
        const t=(k+.5)/count;
        box(p[0]+dx*t,y-.085,p[2]+dz*t,.085,.115,.39,yaw,'#654737');
      }
    }
    box(x,y+peak+.06,z,.22,.15,2*end+.28,Math.atan(1/16),'#343940');
  }});
}
