// OpenStreetMap contributors, ODbL. OpenFreeMap 20261227_080001_pt,
// 14/2627/6327. Survey metres east and south of the Campanile.
// Street endpoints and an opposite corner identify a single exterior.
// Colours, mullions, door offsets and floor counts are estimates based
// on downtownStorefronts Q35, Q82 and Q117. Keep the source roof and sill.
import {projection} from '../geography/projection.js';
import {preserved} from './handmade.js';
import {surface} from '../../../buildings/architecture/masonry.js';
const survey=projection();
const sites=[
  ['university-900w',[-881.6,-33.3],[-916,-28.1],[-918.9,-62.5],22,6,9,3,'#bc8665','#563e32'],
  ['oxford-752w',[-752.9,-188.4],[-750.1,-152.6],[-778.4,-148.3],19,5,10,6,'#ddd1b7','#465956'],
  ['hearst-866w',[-859.9,-228.9],[-872.7,-226.6],[-875,-252.5],11,3,4,1,'#d1ae82','#3a504f'],
  ['bancroft-638w',[-657.7,472],[-617.7,465.4],[-615.8,475.3],5,1,11,5,'#e3caa2','#40594b'],
  ['bancroft-593w',[-597.9,461.6],[-588,459.8],[-586.5,470.6],5,1,3,2,'#cb9671','#613f36']
];
export function perimeter(data,frame){
  const locate=p=>frame.position(...survey.coords(...p));
  for(const [id,A,B,C,height,floors,bays,entry,stone,metal] of sites){
    const [start,end,witness]=[A,B,C].map(locate);
    const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.85;
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(Math.hypot(b.x-start[0],b.z-start[1])>52||preserved(b)||b.edited||b.authored||
        b.part||b.lift||b.model||b.campusArt||b.reviewedShell||b.residence||b.profile||
        b.entryId||b.mappedEntry||b.outlets?.length||b.booked||b.measured||b.rim.length!==1||
        b.detailTier===2||b.coverageTier===2||Math.abs(b.height-height)>1.1)continue;
      const ring=b.rim[0];
      if(!ring.some(p=>near(p,witness)))continue;
      const edge=ring.findIndex((p,i)=>{
        const q=ring[(i+1)%ring.length];
        return near(p,start)&&near(q,end)||near(p,end)&&near(q,start);
      });
      if(edge<0)continue;
      const [a,c]=[ring[edge],ring[(edge+1)%ring.length]];
      const [[x,z],[u,v]]=near(a,start)?[a,c]:[c,a];
      const t=(entry+.5)/bays;
      b.anchor={x:x+(u-x)*t,z:z+(v-z)*t};
      b.entryEdge=edge;
      b.campusArt={id,streetEdges:new Set([edge]),wall:(house,kit)=>{
        if(!kit.courtyard&&kit.i===edge)front(house,kit,x,z,u,v,floors,bays,entry,stone,metal);
      }};
    }
  }
}

import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box as solid} from '../../../mechanics/climb/solids.js';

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
