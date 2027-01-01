// EFTO-4225. Google aerial 37.87535,-122.2580 and October 2025
// 2626 Hearst panorama 0Paf9VL3GwehcW0wZF69Yw. Survey in campus metres.
// Deck levels, hidden elevations, window stations and door positions inferred.
// Only install on untouched stock. Never replace a working visit or entrance.
import {replaceDefault,installed} from '../outline.js';
import {surveyRoof} from '../../../../buildings/architecture/roofs/surveyRoof.js';
import {miniature} from '../miniatures.js';

// October street view: raised bed west of the garage screen and clipped
// planting east of the exit. Keep the survey trees at (-9,-379), (18,-381)
// and (43,-385). Bed margins, paving and foliage sizes estimated in metres.
function frontage({ground,parent},garage){
  const kit=miniature(true),yaw=.161,c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(x,z,t,d)=>[x+t*c+d*s,z-t*s+d*c];
  const leaves=[0x536439,0x6d8045,0x85914c,0x495b30];
  const path=(x,z,length,width)=>{
    const count=Math.ceil(length/.75),step=length/count;
    for(let j=0;j<count;j++){
      const [a,b]=at(x,z,(j+.5)*step,0);
      kit.box(0xb8b2a4,a,ground(a,b)+.012,b,step+.012,.038,width,0,yaw);
    }
  };
  function bed(x,z,n,width,rise){
    for(let j=0;j<n;j++){
      const [a,b]=at(x,z,j+.5,0),y=ground(a,b);
      kit.box(0x75834b,a,y+rise-.12,b,1.01,.24,width,0,yaw);
      const [u,v]=at(a,b,0,width/2);
      kit.box(0xa69f8c,u,ground(u,v)+rise/2-.12,v,1.01,rise+.3,.19,0,yaw);
      for(let k=0;k<3;k++){
        const [p,q]=at(a,b,.25*Math.sin(j*4+k),(.26*k-.26)*width);
        const h=.25+.1*Math.sin(j*7+k);
        kit.bead(leaves[(j+k)%4],p,y+rise+h*.65,q,.54,h,.44);
        for(let m=0;m<5;m++){
          const t=j+k*3+m*1.26;
          kit.rod(leaves[(j+m)%4],[p,y+rise,q],
            [p+.32*Math.cos(t),y+rise+.32+h*m/5,q+.32*Math.sin(t)],.04,true);
        }
      }
    }
  }
  // Campus crown clearance drops these three measured roadside trees.
  // Narrow, high forks leave the walk below them open. Leaf form inferred.
  function streetTree(x,z,height,radius){
    const y=ground(x,z),wood=0x66594b;
    const p=(u,v,w)=>[x+u,y+v,z+w];
    const r=height*.016;
    for(let i=0;i<6;i++){
      const a=i*1.047;
      kit.rod(wood,p(.62*Math.cos(a),-.05,.62*Math.sin(a)),p(0,.48,0),r*.47);
    }
    const fork=p(.14,height*.28,.1);
    kit.rod(wood,p(0,-.22,0),fork,r);
    kit.rod(wood,fork,p(-.16,height*.78,-.22),r*.83,true);
    for(let i=0;i<13;i++){
      const a=i*2.4+x,h=height*(.29+.036*i),w=radius*(1-i*.038);
      const q=p(w*.54*Math.cos(a),h+height*.13,w*.54*Math.sin(a));
      kit.rod(wood,p(.14-.022*i,h,.1-.02*i),q,r*.48,true);
      for(let j=-1;j<=1;j++){
        const t=a+j*.49;
        const end=p(w*Math.cos(t),h+height*(.22+.035*j),w*Math.sin(t));
        kit.rod(wood,q,end,r*.19,true);
        for(let k=0;k<6;k++){
          const angle=k*2.4+i,d=radius*.2;
          const [u,v,b]=end;
          kit.bead(leaves[(i+j+k+5)%4],u+d*Math.cos(angle),v+d*Math.sin(k*1.9),
            b+d*Math.sin(angle),d*1.37,d*.82,d,angle);
        }
      }
    }
  }
  if(garage){
    streetTree(18,-381,22.8,4.3);
    streetTree(43,-385,19.3,4.8);
    bed(38,-387.2,14,1.65,.31);
    path(29.8,-384.7,7.3,2.25);
  }else{
    streetTree(-9,-379,8.7,2.6);
    bed(-8,-382.7,7,2.5,.54);
    bed(3,-384.3,10,2.7,.58);
    path(-8,-380.45,21,1.55);
    // Low double rail at the west retaining wall, ending before the walk.
    for(let j=0;j<5;j++){
      const [a,b]=at(-8,-381.35,j*1.4,0),y=ground(a,b);
      kit.rod(0x858785,[a,y,b],[a,y+1.02,b],.038);
      if(j<4){
        const [u,v]=at(a,b,1.4,0);
        for(const h of [.63,1])kit.rod(0xadaeaa,[a,y+h,b],[u,ground(u,v)+h,v],.032);
      }
    }
  }
  kit.mesh(parent).name=garage?'Upper Hearst · exit hedge':'Goldman East · garden terrace';
}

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
      put(l/2,base+rise/2-2,0,l,rise+4,.32,stone);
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
export function apply(cell){return upperHearst(cell)}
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
      draw(b,api){
        draw(b,api,edges);
        if(api.parent&&api.ground)frontage(api,garage);
      },blockedAt:collision(edges)}));
  }
  return result;
}

