// Pierpoint Lane. Both OpenStreetMap rings remain the collision volumes.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2621/6333.pbf
// https://www.thorntontomasetti.com/project/uber-technologies-headquarters
// https://sfocii.org/sites/default/files/inline-files/RESO%20CBD%20SD%20Exh%202.pdf#page=4
// https://sfplanning.s3.amazonaws.com/commissions/cpcpackets/2008.0850OFA-02%20UBER.pdf#page=86
// Stylized glazing, estimated joint spacing and truss proportions.
import {surface} from './campusMasonry.js';
import {winding} from './shops.js';

export function pierpointSpans(data,frame){
  const [x,z]=frame.position(37.76982,-122.3885);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.model||h.campusArt||h.rim.length!==1||h.rim[0].length!==4||
       h.size<45||h.size>110)continue;
    const upper=h.lift===22&&h.height===27;
    if(!upper&&(h.lift!==13||h.height!==19))continue;
    if(Math.hypot(h.x-x+(upper?34.22:48.38),h.z-z-(upper?1.89:2.95))>=2)continue;
    Object.assign(h,{shape:'flat',pitched:false,unknown:false,tiered:true,levels:1,
      colour:'#304653',tile:'#735048',metadata:{...h.metadata,'building:material':'metal'},
      campusArt:{wall:spanWall,reverse:winding(h.rim[0])<0,upper}});
  }
}

const iron='#804430',edge='#ce8960',joint='#402f32',sky='#a4c7d0';
function spanWall(b,kit){
  const {base,wall,l,i,quad}=kit;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  if(i===0){
    // The ordinary lifted shell is open from below. Close it at the exact
    // clearance and split the soffit into transverse weathering steel panels.
    const r=b.rim[0],a=r.findIndex(([x,z],i)=>Math.hypot(x-r[(i+1)%4][0],z-r[(i+1)%4][1])>10);
    const at=(t,k)=>{
      const [x,z]=r[(a+3*k)%4],[u,v]=r[(a+1+k)%4];
      return [x+(u-x)*t,base,z+(v-z)*t];
    };
    for(let j=0;j<16;j++){
      const t=j/16,s=t+.059;
      for(const [start,end,tint] of [[t,s,j%2?'#814636':'#94543b'],[s,(j+1)/16,joint]]){
        quad(at(start,0),at(end,0),at(end,1),at(start,1),tint);
      }
    }
  }
  const h=wall-base;
  if(l<10){
    // End shoes tuck into the existing curtain walls. No ground posts.
    for(const y of [base+.38,wall-.38])band(l/2,y,.32,l,.74,.88,iron);
    return;
  }
  const lo=base+.65,hi=wall-.68;
  band(l/2,base+.32,.1,l,.64,.31,iron);
  band(l/2,wall-.34,.1,l,.68,.31,iron);
  for(const y of [lo-.08,hi+.08])band(l/2,y,.29,l,.1,.11,edge);
  for(const a of [.26,l-.26])band(a,(wall+base)/2,.21,.5,h,.42,joint);
  const w=(l-1)/12;
  for(let j=0;j<12;j++){
    const a=.5+j*w,c=a+w-.075;
    const A=p(a,hi,.12),B=p(c,hi,.12),C=p(c,lo,.12),D=p(a,lo,.12);
    const E=p(a,lo+1.2,.12),F=p(c,lo+1.2,.12);
    quad(A,B,F,E,[sky,'#80a8b6','#6593a6','#739faf'][Math.floor(j/3)]);
    quad(E,F,C,D,'#517789');
  }
  band(l/2,lo+1.2,.21,l-1,.075,.09,'#d4dedc');
  // King / queen post silhouettes. Keep the braces clear of the glazing.
  const nodes=b.campusArt.upper?[.5]:[1/3,2/3];
  let a=.45,y=hi;
  for(const f of [...nodes,1]){
    const c=f===1?l-.45:f*l,v=f===1?hi:lo+.13;
    quad(p(a,y-.11,.37),p(a,y+.11,.37),p(c,v+.11,.37),p(c,v-.11,.37),iron);
    if(f!==1)band(c,(hi+lo)/2,.29,.18,hi-lo,.13,iron);
    a=c;y=v;
  }
}
