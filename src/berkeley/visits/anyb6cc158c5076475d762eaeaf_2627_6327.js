// OSM ways, March 2025 Street View on Parker and Hillegass, satellite roofs.
// Inferred heights, rear windows, garden depths and species. No interior claims.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins] of [
  [819914853,[[3938,2674],[3935,2630],[3981,2627],[3982,2671]]],
  [819915244,[[3943,2619],[3942,2605],[3973,2602],[3975,2617]]]
 ]){
  const small=way===819915244, height=small?5.7:10.7;
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const near=([x,z],[a,c])=>Math.hypot(a-x,c-z)<1.25;
   const corners=pts.map(p=>h.rim[0].find(q=>near(p,q)));
   if(corners.every(Boolean)&&h.rim[0].every(q=>pts.some(p=>near(p,q))||
     (!small&&Math.hypot(q[0]-pts[2][0],q[1]-pts[2][1]-6)<1.4)))hits.push({cell,h,corners});
  }
  if(hits.length!==1)continue;
  const {cell,h,corners}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const edges=corners.map(([x,z],k)=>{
   const [a,b]=corners[(k+1)%4],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L,door:k===3?(small?1.4:L*.49):null};
  });
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,L,dx,dz,door},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>L+.1)return false;
    if(small&&k===2&&d>0&&d<3.6&&Math.abs(u-L+.1)<.09)return true;
    return Math.abs(d)<.15&&(door===null||Math.abs(u-door)>.88);
   });
  }
  function draw(b,kit){
   const y=b.base,H=b.eave,cream='#e9dfc9',wall=small?'#b5ae97':'#ded6bf',dark='#493f39';
   const roof=corners.map(([x,z])=>[x,H,z]);
   const peak=[h.x,H+(small?1.22:0),h.z];
   edges.forEach(({x,z,L,dx,dz,door},k)=>{
    const {band,p}=surface(x,z,dx,dz,kit);
    const put=(u,v,d,w,t,r,c)=>band(u,y+v,d,w,t,r,c);
    const east=k===2,front=k===3;
    kit.tri(roof[k],peak,roof[(k+1)%4],small?'#81504a':'#f2eee2');
    put(L/2,height,-.02,L+.46,.19,small?.63:.45,small?dark:cream);
    const panel=(a,b,lo,hi)=>put((a+b)/2,(lo+hi)/2,-.11,b-a,hi-lo,.22,wall);
    if(front){
     panel(0,door-.94,-1,height);panel(door+.94,L,-1,height);panel(door-.94,door+.94,2.45,height);
     for(const s of [-1,1])put(door+s*.96,1.21,-.48,.12,2.46,1,cream);
     put(door,2.38,-.49,1.9,.15,1,dark);
     put(door,1.14,-1,.08,2.28,.08,dark);
     for(const s of [-1,1])put(door+s*.8,1.14,-1,.27,2.28,.08,'#354443');
    }else panel(0,L,-1,height);
    function window(u,v,w,t,n,d=.04){
     put(u,v,d,w+.12,t+.12,.09,cream);
     put(u,v,d+.06,w,t,.06,'#526977');
     for(let a=1;a<n;a++)put(u+w*(a/n-.5),v,d+.11,.052,t,.055,cream);
     put(u,v-t/2-.05,d+.08,w+.2,.09,.21,cream);
    }
    if(!small&&(east||front)){
     const bay=east?.16:.82;
     put(L*bay,5.9,.04,L*.24,9.5,.16,'#a59a89');
     put(L*bay,10.7,.39,L*.29,.29,1.3,'#b7ad99');
     put(L*bay,.48,.04,L*.26,1.8,.19,'#a77560');
     for(let f=0;f<3;f++){
      const v=2.39+3.05*f;
      window(L*bay,v,L*.216,1.64,6,.15);
      for(const a of (east?[.41,.61,.77]:[.17,.37,.62]))window(L*a,v,a===.77?1.25:2.55,1.09,3);
     }
     if(front){
      window(door,6.36,1.88,7.56,2);
      for(let f=0;f<5;f++)put(door,3.8+f*1.38,.18,2,.075,.12,cream);
     }
    }else if(small&&east){
     window(L*.48,1.72,3.38,1.5,4);window(L*.58,4.39,2.23,1.16,3);
     put(L/2,3,.39,L+.42,.2,1.26,'#715047');
    }else{
     const n=Math.floor(L/3.3);
     for(let f=0;f<(small?2:3);f++)for(let a=0;a<n;a++){
      const u=L*(a+.5)/n;
      if(!f&&front&&Math.abs(u-door)<2)continue;
      window(u,(small?1.6:2.35)+f*(small?2.73:3.04),1.3,1.29,2);
     }
    }
    if(!east&&!front)return;
    function yard(u,d,w,r,t,c){
     const [a,,b]=p(u,0,d);band(u,kit.ground(a,b)+t/2-.035,d,w,t,r,c);
    }
    if(front)yard(door,1.52,1.7,3,.09,'#aba491');
    if(small&&east){
     for(let a=0;a<=4;a++)yard(L-.1,a*.9,.1,.11,1.23,dark);
     put(L-.1,1.11,1.8,.1,.1,3.7,dark);
    }
    const count=Math.floor(L/1.05);
    for(let a=0;a<count;a++){
     const u=L*(a+.5)/count;
     if(front&&(Math.abs(u-door)<1.7||u>L-3.6)||small&&east&&u>L-2)continue;
     yard(u,.95,L/count,1.57,.08,'#60483d');
     yard(u,.63,1.06,.81,1.19+.14*Math.sin(a*4),'#344e32');
     yard(u,.68,.84,.73,1.32+.14*Math.sin(a*4),'#526939');
     if(a%2)yard(u,1.36,.82,.6,.57,a%4===1?'#95829b':'#75824b');
     if(a%3===1)put(u,1,1.05,.14,.12,.13,'#b85758');
    }
   });
  }
  replaceDefault(cell,h,{id:'parker-hillegass-'+way,height,draw,blockedAt});
 }
}
