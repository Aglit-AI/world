// Parker Street south frontage. OSM contributors, aerial and March 2025 street imagery.
// Heights, screened entrances, rear and side glazing, planting and setbacks inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915543,[[3108,2842],[3127,2838],[3134,2873],[3115,2877]]],
 [819915712,[[3135,2834],[3151,2832],[3155,2858],[3139,2860]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],flat)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.86));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%4],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const W=sides[0].l,D=sides[1].l,E=W*(flat?.47:.43),yard=flat?3.4:5.1;
  function blockedAt(x,z){
   return sides.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.14;
    const off=Math.abs(u-E);
    return flat&&Math.abs(u-W*.97)<.09&&d>0&&d<yard||
     Math.abs(d)<.15&&off>.92||d<0&&d>-1.22&&Math.abs(off-.92)<.12||
     Math.abs(d+1.2)<.1&&off>.7&&off<1||!flat&&Math.abs(d-.95)<.17&&Math.abs(off-1.08)<.16;
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const wall=flat?'#40464b':'#996b4d',trim=flat?'#dedfdc':'#efdcb9',dark='#403931';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   sides.forEach((side,k)=>{
    const {band:F,p:point}=face(side),L=side.l;
    const {glassSheet}=kit;
    const projection=!k&&flat?.7:0;
    for(let row=0;row<2;row++){
     const bottom=row?y+3.2:y-.9,top=row?t:y+3.2;
     const d=row?projection:0;
     function panel(left,right,lo,hi){
      if(right<=left||hi<=lo)return;
      const u=(left+right)/2;
      F(u,(lo+hi)/2,d-.09,right-left,hi-lo,.18,wall);
      if(!flat)for(let v=y+Math.ceil((lo-y+.01)/.18)*.18;v<hi-.01;v+=.18)
       F(u,v,.006,right-left,.018,.025,'#79523d');
     }
     const holes=[],n=k%2?4:3;
     if(!k&&!row)holes.push([E-.92,E+.92,bottom,y+2.7,true]);
     for(let m=0;m<n;m++){
      const u=L*(m+.5)/n,w=k?1.16:flat&&m===1?1.91:1.39;
      if(!k&&!row&&Math.abs(u-E)<.99+w/2)continue;
      const mid=y+1.76+row*3.12;
      holes.push([u-w/2,u+w/2,mid-.775,mid+.775,false]);
     }
     let edge=0;
     for(const [l,r,lo,hi,door] of holes.sort((a,b)=>a[0]-b[0])){
      panel(edge,l,bottom,top);
      panel(l,r,bottom,lo);
      panel(l,r,hi,top);
      edge=r;
      if(door)continue;
      const u=(l+r)/2,v=(lo+hi)/2;
      glassSheet(point(l,lo,d-.09),point(r,lo,d-.09),hi-lo);
      for(const jamb of [l,r])F(jamb,v,d-.065,.076,hi-lo,.23,trim);
      for(const rail of [lo,hi])F(u,rail,d-.04,r-l+.14,.078,.26,trim);
      F(u,v+.21,d-.04,r-l,.045,.06,trim);
      F(u,v,d-.04,.045,hi-lo,.06,trim);
     }
     panel(edge,L,bottom,top);
    }
    if(!k){
     for(const s of [-1,1]){
      F(E+s*.92,y+1.35,-.61,.12,2.7,1.22,dark);
      F(E+s*.81,y+1.35,-1.2,.22,2.7,.1,trim);
      if(!flat){
       F(E+s*1.08,y+.51,.95,.34,1.02,.34,'#864838');
       F(E+s*1.08,y+1.93,.95,.16,1.84,.16,trim);
      }
     }
     F(E,y+2.49,-1.2,1.42,.42,.1,dark);
     F(E,y+2.86,.58,2.6,.2,1.36,dark);
     if(flat){
      F(L/2,y+3.15,.35,L,.1,.7,wall);
      for(const end of [.09,L-.09])F(end,(y+3.2+t)/2,.35,.18,t-y-3.2,.7,wall);
     }
    }
    F(L/2,t,flat&&!k?.69:0,L+.16,.17,.28,flat?'#51575a':trim);
   });
   B(W/2,y-.09,-D/2,W,.16,D,'#8c7963');
   B(W/2,y+3.14,-D/2,W,.12,D,trim);
   if(flat){
    B(W/2,t-.09,-D/2+.35,W+.13,.2,D+.8,'#ecebe3');
    for(const u of [W*.3,W*.69])B(u,t+.1,-D*.57,.48,.21,.56,'#aaa9a3');
   }else{
    const a=p(W/2,t+1.95,.33),c=p(W/2,t+1.95,-D-.33);
    for(const s of [-1,1]){
     const u=W/2+s*(W/2+.32),f=p(u,t,.33),g=p(u,t,-D-.33);
     const slope=(a,b,c)=>s<0?tri(a,b,c,'#915f49'):tri(c,b,a,'#915f49');
     slope(f,g,a);slope(a,g,c);
    }
    for(const d of [.33,-D-.33]){
     const l=p(-.32,t,d),r=p(W+.32,t,d),peak=p(W/2,t+1.95,d);
     if(d>0)tri(r,l,peak,wall);else tri(l,r,peak,wall);
    }
    B(W/2,t+1.95,-D/2,.23,.14,D+.75,'#794939');
    const panel=(u,d)=>p(u,t+.045+1.95*(u+.32)/(W/2+.32),d);
    for(let m=0;m<4;m++)for(let n=0;n<6;n++){
     const u=W*(.085+m*.077),d=-D*(.29+n*.061);
     const a=panel(u,d),b=panel(u,d-D*.059);
     const c=panel(u+W*.074,d-D*.059),e=panel(u+W*.074,d);
     tri(a,b,c,'#374454');tri(a,c,e,'#374454');
    }
   }
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   // Blend the upper walk into the threshold and tuck the risers into grade.
   const count=flat?12:16,run=yard/count;
   for(let m=0;m<count;m++){
    const d=(m+.5)*run,u=E-(flat?0:1.4*d/yard),g=grade(u,d);
    const lift=flat?0:Math.min(m/12,(15-m)/3)*.21;
    const top=g+.018+lift,low=g-.12;
    B(u,(top+low)/2,d,1.55,top-low,run+.025,'#b6aa94');
    if(!flat&&m>=12)B(u,top-.025,d+run/2,1.57,.05,.055,'#897f6d');
   }
   if(flat){
    for(let m=0;m<8;m++){
     const d=(m+.5)*yard/8;
     B(W*.86,grade(W*.86,d)-.053,d,W*.28,.13,yard/8+.01,'#aea698');
    }
    for(let m=0;m<12;m++){
     const u=W*.97,d=yard*(m+.5)/12;
     B(u,grade(u,d)+.74,d,.08,1.49,yard/12-.012,'#755044');
    }
   }
   for(let m=0;m<16;m++){
    const u=(m+.5)*W/16,d=yard-.57-.2*Math.cos(m);
    if(Math.abs(u-E+(flat?0:1.4))<1.19||flat&&u>W*.7)continue;
    const g=grade(u,d);
    B(u,g-.04,d,W/16,.14,1.12,'#526336');
    for(let q=0;q<26;q++){
     const x=u+.36*Math.sin(q*2.4),z=d+.46*Math.cos(q*2.4);
     tri(p(x-.14,g,z),p(x+.14,g,z+.09),p((u+x)/2,g+.51+.2*Math.sin(q),z-.13),['#42572b','#677d39','#819348'][q%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'parker-south-'+way,height:flat?6.34:6.72,draw,blockedAt});
  // Inferred canopy centres. Defer species, season and distance to street planting.
  const {x,z,dx,dz}=sides[0];
  const garden=flat?[[.18,1.65,'shrub'],[.65,2,'shrub']]:
   [[.74,4.1],[.06,2.7],[.89,1.45,'shrub'],[.63,2,'shrub']];
  for(const [fraction,d,kind] of garden){
   const u=W*fraction,a=x+dx*u+dz*d,c=z+dz*u-dx*d;
   const target=typeof key==='function'?data.cells.get(key(a,c)):cell;
   if(!target?.trees)continue;
   const near=Array.from(data.cells.values()).some(group=>group.trees?.some(
    ([tx,tz])=>Math.hypot(tx-a,tz-c)<(kind?1.15:3.2)));
   if(!near)target.trees.push(kind?[a,c,'garden',kind]:[a,c,'park']);
  }
 });
}
