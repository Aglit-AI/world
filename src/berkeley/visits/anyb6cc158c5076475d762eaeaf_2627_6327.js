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
   const {glassSheet,tri}=kit;
   // Slabs terminate inside the perimeter. The stair glazing stays clear.
   for(const level of (small?[0,2.95,height]:[0,3.73,6.78,height])){
    const slab=corners.map(([x,z])=>[x+(h.x-x)*.015,y+level,z+(h.z-z)*.015]);
    const underside=slab.map(([x,v,z])=>[x,v-.12,z]);
    for(const j of [1,2]){
     tri(slab[0],slab[j+1],slab[j],'#a39380');
     tri(underside[0],underside[j],underside[j+1],'#d8cbb9');
    }
   }
   edges.forEach(({x,z,L,dx,dz,door},k)=>{
    const {band,p}=surface(x,z,dx,dz,kit);
    const put=(u,v,d,w,t,r,c)=>band(u,y+v,d,w,t,r,c);
    const east=k===2,front=k===3;
    kit.tri(roof[k],peak,roof[(k+1)%4],small?'#81504a':'#f2eee2');
    put(L/2,height,-.02,L+.46,.19,small?.63:.45,small?dark:cream);
    const openings=[];
    const bay=!small&&(east||front)?L*(east?.16:.82):null;
    if(front){
     openings.push({left:door-.94,right:door+.94,low:-1,high:2.45});
     for(const s of [-1,1])put(door+s*.96,1.21,-.48,.12,2.46,1,cream);
     put(door,2.38,-.49,1.9,.15,1,dark);
     put(door,1.14,-1,.08,2.28,.08,dark);
     for(const s of [-1,1])put(door+s*.8,1.14,-1,.27,2.28,.08,'#354443');
    }
    function window(u,v,w,t,n){
     const left=u-w/2,right=u+w/2,low=v-t/2,high=v+t/2;
     openings.push({left,right,low,high});
     glassSheet(p(left,y+low,-.095),p(right,y+low,-.095),t);
     for(const jamb of [left,right])put(jamb,v,-.06,.055,t+.05,.12,cream);
     for(const rail of [low,high])put(u,rail,-.06,w,.055,.12,cream);
     // Hillegass: three paired lights in the apartment bay and a broad
     // picture window between narrow sash windows on the smaller house.
     const splits=n===6?[1/6,1/3,.5,2/3,5/6]:n===3?[.23,.77]:[.5];
     for(const fraction of splits){
      const paired=n===6&&(fraction===1/3||fraction===2/3);
      put(left+w*fraction,v,-.065,paired?.103:.042,t,.065,cream);
     }
     if(small&&east&&n===3){
      for(const side of [-1,1])put(u+side*w*.385,v,-.065,w*.23,.047,.065,cream);
      put(u,high-.15,-.065,w*.54,.044,.065,cream);
     }
     put(u,low-.044,.015,w+.11,.075,.19,cream);
    }
    if(bay!==null){
     put(bay,10.7,.39,L*.29,.29,1.3,'#b7ad99');
     put(bay,.48,.04,L*.26,1.8,.19,'#a77560');
     for(let f=0;f<3;f++){
      const v=2.39+3.05*f;
      window(bay,v,L*.216,1.64,6);
      for(const a of (east?[.41,.61,.77]:[.17,.37,.62]))window(L*a,v,a===.77?1.25:2.55,1.09,a===.77?2:3);
     }
     if(front){
      window(door,6.36,1.88,7.56,2);
      for(let f=0;f<5;f++)put(door,3.8+f*1.38,-.055,2,.075,.12,cream);
     }
    }else if(small&&east){
     window(L*.48,1.72,3.38,1.5,3);window(L*.58,4.39,2.23,1.16,2);
     put(L/2,3,.39,L+.42,.2,1.26,'#715047');
    }else{
     const n=Math.floor(L/3.3);
     for(let f=0;f<(small?2:3);f++)for(let a=0;a<n;a++){
      const u=L*(a+.5)/n;
      if(!f&&front&&Math.abs(u-door)<2)continue;
      window(u,(small?1.6:2.35)+f*(small?2.73:3.04),1.3,1.29,2);
     }
    }
    // Split at every jamb and use only the solid vertical intervals.
    const cuts=[0,L,...openings.flatMap(o=>[o.left,o.right])];
    if(bay!==null)cuts.push(bay-L*.12,bay+L*.12);
    cuts.sort((a,b)=>a-b);
    for(let j=1;j<cuts.length;j++){
     const a=cuts[j-1],b=cuts[j],mid=(a+b)/2;
     if(b-a<.0001)continue;
     const color=bay!==null&&Math.abs(mid-bay)<L*.12?'#a59a89':wall;
     let bottom=-1;
     function fill(top){
      if(top>bottom)put(mid,(bottom+top)/2,-.11,b-a,top-bottom,.22,color);
     }
     for(const o of openings.filter(o=>o.left<mid&&mid<o.right).sort((a,b)=>a.low-b.low)){
      fill(o.low);
      bottom=Math.max(bottom,o.high);
     }
     fill(height);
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
