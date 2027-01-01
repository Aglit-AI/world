// EFTO-4225. Google aerial 37.87535,-122.2580 and October 2025
// 2626 Hearst panorama 0Paf9VL3GwehcW0wZF69Yw. Survey in campus metres.
// Deck levels, hidden elevations, window stations and door positions inferred.
// Only install on untouched stock. Never replace a working visit or entrance.
import {replaceDefault,installed} from '../outline.js';
import {surveyRoof} from '../surveyRoof.js';

const sites=[
  [80,40.9,-410.3,'Upper Hearst Parking Structure'],
  [81,-4.2,-405.6,'Goldman School of Public Policy']
];
function walls(ring,garage){
  return ring.map(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
    // Exterior is local +Z on both surveyed rings.
    const point=(s,y,d=0)=>[x+s*dx-d*dz,y,z+s*dz+d*dx];
    const gap=garage?(i===2?[.55,7.65]:null):(i===5?[l/2-.92,l/2+.92]:null);
    return {i,x,z,l,dx,dz,yaw,point,gap};
  });
}
function collision(edges){
  return (x,z)=>edges.some(e=>{
    const a=x-e.x,b=z-e.z,s=a*e.dx+b*e.dz,d=b*e.dx-a*e.dz;
    if(s<-.12||s>e.l+.12||Math.abs(d)>.17)return false;
    if(e.gap&&s>e.gap[0]&&s<e.gap[1])return false;
    return true;
  });
}
function builder(edge,box){
  return (s,y,d,w,h,depth,color)=>{
    if(w>0&&h>0)box(...edge.point(s,y,d),w,h,depth,edge.yaw,color);
  };
}
function slab(b,tri,y,color){
  const p=b.points,f=b.faces;
  for(let j=0;j<f.length;j+=3){
    const at=i=>[p[3*i],y,p[3*i+2]];
    tri(at(f[j]),at(f[j+1]),at(f[j+2]),color,true);
  }
}
function parking(b,{box,tri},edges){
  const base=b.base,stone='#aaa99e',steel='#777f7d';
  const floors=[base,base+2.55,base+5.33,base+8.11];
  for(const y of floors)slab(b,tri,y,y===floors[3]?'#398b79':'#747571');
  for(const e of edges){
    const put=builder(e,box),l=e.l;
    // Board-formed stair end and uphill retaining wall.
    if(e.i===1||e.i>=10||e.i===0){
      const rise=e.i===1?12.7:8.8;
      put(l/2,base+rise/2-.5,0,l,rise+1,.32,stone);
      for(let a=1.45;a<rise;a+=1.45)put(l/2,base+a,.17,l,.034,.028,'#78786e');
      if(e.i===1){
        for(let s=.24;s<l;s+=.28)put(s,base+6.3,.166,.023,12.6,.024,'#8e8f87');
        put(l/2,base+rise,-1.65,l,.22,3.6,stone);
        for(const s of [.1,l-.1])put(s,base+10.4,-1.75,.2,4.6,3.5,stone);
        put(l/2,base+10.4,-3.45,l,4.6,.2,stone);
      }
      continue;
    }
    // Open structural bays, continuous deck fascias and tubular guards.
    const n=Math.max(1,Math.round(l/5.6)),step=l/n;
    for(let j=0;j<n;j++){
      const s=j*step+.22;
      if(e.gap&&s>e.gap[0]&&s<e.gap[1])continue;
      put(s,base+4,-.36,.44,8.4,.76,'#898a81');
    }
    for(const y of floors.slice(1)){
      put(l/2,y-.14,-.48,l,.32,1.22,'#777970');
      put(l/2,y+.13,.05,l,.72,.32,stone);
      put(l/2,y+.75,.06,l,.065,.07,steel);
      for(let s=.12;s<l;s+=1.65)put(s,y+.61,.06,.055,.3,.055,steel);
    }
    const start=e.gap?.[1]??0;
    put((l+start)/2,base+.33,0,l-start,.66,.24,stone);
    if(e.gap)put(.275,base+.33,0,.55,.66,.24,stone);
  }
}
function goldman(b,{box,tri,quad},edges){
  const base=b.base,roof=surveyRoof(b),f=b.faces;
  const brick='#845440',plaster='#e0d9c8',wood='#493934',glass='#526471';
  const point=i=>{
    const [x,y,z]=roof.point(i);
    return [x,Math.max(base+6.6,y),z];
  };
  for(let j=0;j<f.length;j+=3)
    tri(point(f[j]),point(f[j+1]),point(f[j+2]),'#50525c',true);
  let index=0;
  for(const e of edges){
    const put=builder(e,box),l=e.l;
    // Individual survey segments close the gables above the second storey.
    for(let j=0;j<b.segments[e.i];j++,index++){
      const a=point(index),c=point((index+1)%b.segments.reduce((sum,n)=>sum+n,0));
      quad([a[0],base+6.6,a[2]], [c[0],base+6.6,c[2]],c,a,plaster);
    }
    const n=Math.max(1,Math.round(l/3)),step=l/n;
    for(let floor=0;floor<2;floor++){
      const y=base+floor*3.3,color=floor?plaster:brick;
      const panel=(a,c,lo,hi)=>put((a+c)/2,y+(lo+hi)/2,-.1,c-a,hi-lo,.2,color);
      if(e.gap&&!floor){
        const [a,c]=e.gap;
        panel(0,a,0,3.3);panel(c,l,0,3.3);panel(a,c,2.52,3.3);
        for(const s of [a-.05,c+.05])put(s,y+1.26,-.39,.1,2.52,.82,wood);
        put(l/2,y+2.53,-.22,c-a,.12,1.18,wood);
        continue;
      }
      for(let j=0;j<n;j++){
        const mid=(j+.5)*step,w=Math.min(1.65,step*.58);
        const a=mid-w/2,c=mid+w/2;
        panel(j*step,a,0,3.3);panel(c,(j+1)*step,0,3.3);
        panel(a,c,0,.88);panel(a,c,2.55,3.3);
        put(mid,y+1.715,-.095,w,1.67,.046,glass);
        for(const s of [a,mid,c])put(s,y+1.715,-.01,.074,1.73,.13,wood);
        for(const h of [.88,2.06,2.55])put(mid,y+h,0,w+.1,.083,.14,wood);
        put(mid,y+.82,.05,w+.2,.1,.29,'#c2ae92');
      }
      put(l/2,y+3.24,.02,l,.12,.24,wood);
    }
  }
}
// Dev visit loader uses apply. The original campus owner can also pass
// its working {houses} before district rendering without editing visit tiles.
export {upperHearst as apply};
export function upperHearst(cell){
  const result=[];
  for(const [slot,x,z,name] of sites){
    const matches=cell.houses.filter(h=>h.x===x&&h.z===z&&h.name===name);
    if(matches.length!==1)continue;
    const h=matches[0];
    if(installed(h)||h.entry||h.entryId||h.doors?.length||h.outlets?.length||
       h.hidden||h.lift||h.tiered||h.edited||h.model||h.profile||h.draw||
       h.part||h.planOnly||h.reviewedShell||h.surveyHeight||h.colonnade||
       h.mappedCanopy||h.mappedPost||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||
       h.rim?.length!==1||h.rim[0].length!==14||!h.points?.length||
       !h.faces?.length||h.segments?.length!==14)continue;
    const garage=slot===80,edges=walls(h.rim[0],garage);
    const draw=garage?parking:goldman;
    result.push(replaceDefault(cell,h,{id:'campus-slot-'+slot,height:garage?12.81:h.height,
      draw:(b,api)=>draw(b,api,edges),blockedAt:collision(edges)}));
  }
  return result;
}

