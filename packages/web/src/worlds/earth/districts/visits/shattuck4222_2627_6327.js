// EFTO-4222. OpenStreetMap contributors (ODbL), OpenFreeMap 20261227_080001_pt.
// USGS ImageryOnly: preserve roof contours, gaps, paths and trees.
// Yelp / Yahoo Local photos of Precision Vision show pale stucco at 2120.
// Other finishes, bay counts and entry placement inferred. Keep named shops.
import {preserved} from '../handmade.js';
import {surface} from '../../../../buildings/architecture/masonry.js';
const sites=[
  [43155319,[[1756,980],[1758,997],[1694,1007],[1691,991]],'#d1af88'],
  [43155320,[[1758,997],[1760,1020],[1691,1031],[1687,1009]],'#ead3ad'],
  [43155310,[[1829,1041],[1825,990],[1852,986],[1848,1039]],'#d0b797']
];
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  const at=([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span];
  for(const [way,outline,paint] of sites){
    const pts=outline.map(at),[[x,z],[u,v]]=pts;
    const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.75;
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(Math.hypot(b.x-x,b.z-z)>45||preserved(b)||b.edited||b.model||
        b.authored||b.campusArt||b.reviewedShell||b.profile||b.part||b.lift||
        b.measured||b.residence||b.booked||b.detailTier===2||b.coverageTier===2||
        b.rim?.length!==1||b.rim[0].length!==4)continue;
      const ring=b.rim[0];
      if(!pts.every(p=>ring.some(q=>near(p,q))))continue;
      const edge=ring.findIndex((p,k)=>near(p,pts[0])&&near(ring[(k+1)%4],pts[1])||
        near(p,pts[1])&&near(ring[(k+1)%4],pts[0]));
      if(edge<0)continue;
      if(!b.colour&&!b.metadata?.['building:material']){
        b.colour=paint;
        if(b.design==='brick')b.design='masonry';
      }
      if(!b.tile&&!b.roofEvidence&&!b.roofPhoto&&!b.metadata?.roofMaterial)b.tile='#aaa59a';
      if(way!==43155310||b.entryId||b.mappedEntry||b.outlets?.length||
         b.anchor||b.doors?.length||b.height<8.5||b.height>15)continue;
      b.anchor={x:(x+u)/2,z:(z+v)/2};
      b.entryEdge=edge;
      b.campusArt={id:'shattuck-square-'+way,streetEdges:new Set([edge]),wall:(house,kit)=>{
        if(!kit.courtyard&&kit.i===edge)
          front(house,kit,x,z,u,v,3,7,3,paint,'#34434a');
      }};
    }
  }
}
// Recessed glazing adapted from perimeterWest.
import {miniature} from '../miniatures.js';
import {sheet} from '../glazing.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

function front(b,kit,x,z,u,v,floors,bays,entry,stone,metal){
  const {wall,base,ground,parent,offset,store,openings}=kit;
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  const {p,band}=surface(x,z,dx,dz,kit);
  const panes=[],glass=miniature(),step=length/bays;
  const row=(wall-base-4.1)/Math.max(1,floors-1);
  const cream='#eee2c8';
  band(length/2,wall-.17,.085,length,.28,.23,stone);
  band(length/2,wall-.05,.13,length,.1,.32,cream);
  for(let j=0;j<bays;j++){
    const a=(j+.5)*step;
    const [sx,,sz]=p(a,0,.45),grade=ground(sx,sz);
    for(let k=0;k<floors;k++){
      const door=!k&&j===entry;
      const lo=k?base+3.8+(k-1)*row+.68:grade+(door?.025:.48);
      const hi=k?lo+row*.59:Math.min(base+3.35,grade+3.06,wall-.58);
      if(hi-lo<.5)continue;
      const w=door?1.86:step*(k?.57:.83),h=hi-lo,y=(hi+lo)/2;
      const [cx,,cz]=p(a,y,0);
      openings.push({x:cx,z:cz,nx:dz,nz:-dx,w,lo,hi});
      const recess=door?.23:.12;
      panes.push({first:6*panes.length,count:6,glass:true,kind:'clear',estimated:true});
      glass.surface(1,1,(i,t)=>[...p(a+(i-.5)*w,lo+t*h,-recess),0x91b9c8],false);
      // Recessed display box behind the glass. No occupied room.
      band(a,y,-.83,w,h,.06,k?'#51463d':'#726050');
      for(const s of [-1,1]){
        band(a+s*w/2,y,-.35,.09,h,.96,stone);
        band(a+s*w/2,y,.085,.11,h+.1,.12,metal);
        band(a,y+s*h/2,-.37,w,.07,.96,cream);
      }
      band(a,y,-recess+.04,.068,h,.09,metal);
      band(a,hi-h*.21,-recess+.04,w,.064,.08,metal);
      if(!door){
        band(a,lo,.095,w+.18,.11,.22,cream);
        if(!k)band(a,lo+.32,-.49,w*.83,.62,.42,stone);
        continue;
      }
      for(const s of [-1,1])band(a+s*.13,lo+1.12,-.095,.04,.59,.06,cream);
      band(a,hi+.15,.45,w+.55,.18,1.02,metal);
      b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:1.7,primary:true});
      if(store&&offset){
        const [ax,,az]=p(a,0,.45);
        store.add(solid(offset.x+ax,offset.z+az,(w+.55)/2,.51,-Math.atan2(dz,dx),
          offset.y+hi+.06,offset.y+hi+.24,'smooth',{noGrip:true}));
      }
    }
  }
  if(panes.length){
    const mesh=sheet(glass,parent,panes);
    Object.assign(mesh.userData.glazing,{revision:b.campusArt.id,evidence:'Inferred street bays, OpenFreeMap 20261227',kind:'clear'});
  }
}
