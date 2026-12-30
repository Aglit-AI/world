// VLSB survey 24024678. Same ODAC/BDS references and estimated sliding
// travel as vlsbCourt. Only openings connected to the fitted route.
import {movingEntries} from './vlsbCourt.js';
import {atrium} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box} from '../mechanics/climb/solids.js';

export function valleyDoors(b,ground,parent,offset,store){
  const [[x,z],[u,v]]=[b.rim[0][1],b.rim[0][6]];
  const L=Math.hypot(u-x,v-z),s=(v-z)/L,c=(x-u)/L;
  const X=(x+u)/2,Z=(z+v)/2,Y=ground(X+s*.9,Z+c*.9)+1.82;
  const holes=[],cuts=new Map(),contacts=[],pairs=[],tracks=[];
  for(const d of movingEntries){
    const a=X-c*d.x-s*(d.north?0:d.z),h=Y+(d.north?0:atrium.storey-atrium.drop);
    const k=Z+s*d.x-c*(d.north?0:d.z);
    // NE and SE lie on survey vertices. Project the opening onto BOTH
    // incident segments. Use the same two intervals for stone and physics.
    const ring=b.rim[d.court?1:0];
    for(let i=0;i<ring.length;i++){
      const [px,pz]=ring[i],[ex,ez]=ring[(i+1)%ring.length];
      const len=Math.hypot(ex-px,ez-pz),dx=(ex-px)/len,dz=(ez-pz)/len;
      const along=(a-px)*dx+(k-pz)*dz;
      if(along< -1.2||along>len+1.2||Math.abs((a-px)*dz-(k-pz)*dx)>.55)continue;
      const lo=h-.01,hi=h+(d.court?2.5:2.76);
      holes.push({x:px+dx*along,z:pz+dz*along,nx:dz,nz:-dx,w:2.4,lo,hi});
      if(!cuts.has(ring[i]))cuts.set(ring[i],[]);
      cuts.get(ring[i]).push({l:Math.max(0,along-1.2),r:Math.min(len,along+1.2),lo,hi});
    }
    // Slide behind the stone jambs, never through the exterior trim.
    const inset=d.north?.41:d.id==='ne'?.23:d.id==='se'?-.23:0;
    const A=a-s*inset,B=k-c*inset,yaw=Math.atan2(s,c)-(d.court?Math.PI/2:0);
    const height=d.court?2.5:2.74,tx=Math.cos(yaw),tz=-Math.sin(yaw);
    const sense=(p,hold=false)=>{
      const da=p.x-offset.x-A,db=p.z-offset.z-B;
      return Math.abs(p.y-offset.y-h)<1.6&&Math.abs(da*tx+db*tz)<(hold?1.93:1.48)&&
        Math.abs(db*tx-da*tz)<(hold?3.65:3.3);
    };
    tracks.push({x:A,z:B,h,sense});
    const leaves=[-1,1].map(sign=>{
      const wood=miniature(),glass=miniature(),id='cal-vlsb-'+d.id+'/'+sign;
      for(const t of [-.565,.565])wood.box(0x413931,t,1.37,0,.07,2.74,.086);
      for(const y of [.07,1.26,2.67])wood.box(0x413931,0,y,0,1.06,.14,.086);
      for(const [lo,hi] of [[.14,1.19],[1.33,2.6]])
        glass.surface(1,1,(u,v)=>[(u-.5)*1.06,lo+(hi-lo)*v,0,0xb5d9dd],false);
      const part=wood.mesh(parent);
      Object.assign(part.userData,{glass:false,lightSource:false,id,vlsbLeaf:true});
      const pane=sheet(glass,part,[0,1].map(i=>({id:id+'/'+i,first:6*i,count:6,glass:true,lightSource:false,collision:'moving-leaf'})));
      Object.assign(pane.userData,{glass:true,lightSource:false,vlsbLeaf:true});
      part.rotation.y=yaw;
      part.scale.y=height/2.74;
      const q=store&&box(A+offset.x,B+offset.z,.6,.043,yaw,h+offset.y,h+offset.y+height,'smooth',{noGrip:true,sweepRadius:2.6});
      if(q){store.add(q);contacts.push(q)}
      return t=>{
        // North bays are 4.66 m apart. Even with two adjacent pairs
        // open, the backs of the leaves must not cross one another.
        const shift=sign*(.6+(d.north?1.10:1.21)*t);
        part.position.set(A+tx*shift,h,B+tz*shift);
        if(q){q.x=part.position.x+offset.x;q.z=part.position.z+offset.z}
      };
    });
    let travel=0,hold=false;
    for(const set of leaves)set(0);
    pairs.push((p,dt)=>{
      hold=!!p&&sense(p,hold);
      const t=p?Math.max(0,Math.min(1,travel+(hold?1:-1)*Math.min(.05,dt)*3.4)):0;
      if(t===travel)return;
      if(p&&Math.abs(p.y-offset.y-h)<1.6){
        const da=p.x-offset.x-A,db=p.z-offset.z-B;
        const across=da*tx+db*tz,out=Math.abs(db*tx-da*tz);
        if(out<.443&&Math.abs(across)<2.82){
          const shift=f=>.6+(d.north?1.10:1.21)*f*f*(3-2*f);
          const old=shift(travel),next=shift(t);
          for(const side of [-1,1]){
            const along=side*across,prior=Math.abs(along-old);
            const closest=Math.max(0,Math.min(old,next)-along,along-Math.max(old,next));
            if(closest<prior&&Math.hypot(Math.max(0,closest-.6),Math.max(0,out-.043))<.4)return;
          }
        }
      }
      travel=t;
      for(const set of leaves)set(t*t*(3-2*t));
    });
  }
  return {holes,contacts,
    approach(venue,a,b){
      // Address the nearest real track, including either courtyard return.
      // Keep site() anchored at the north wall for the floor and maps.
      let best=Infinity;
      for(const track of tracks){
        const d=(track.x-a)**2+(track.z-b)**2;
        if(d>=best)continue;
        best=d;
        venue.x=track.x;venue.z=track.z;
        venue.door.y=offset.y+track.h;
        venue.entryHeight=track.h;
        venue.atTrack=track.sense;
      }
      return best;
    },
    update(p,dt){for(const pair of pairs)pair(p,dt)},
    split(point,u,v,wall,top){
      const list=cuts.get(point);
      if(!list)return false;
      const [a,b]=point,len=Math.hypot(u-a,v-b),dx=(u-a)/len,dz=(v-b)/len;
      const at=t=>[a+dx*t,b+dz*t];
      let last=0;
      for(const {l,r,lo,hi} of list.sort((a,b)=>a.l-b.l)){
        wall(...at(last),...at(l));
        const [x,z]=at((l+r)/2);
        for(const [bottom,cap] of [[-Infinity,offset.y+lo],[offset.y+hi,top]])
          store.add(box(offset.x+x,offset.z+z,(r-l)/2,.18,-Math.atan2(dz,dx),bottom,cap,'wall'));
        last=r;
      }
      wall(...at(last),u,v);
      return true;
    }};
}
