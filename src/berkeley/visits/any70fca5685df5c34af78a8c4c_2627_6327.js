// Bonita at Berkeley Way. OSM contributors, Esri aerial and Google Street View
// (July 2024 / March 2020). Heights, blind elevations, planting and recess depths inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [227493547,8.1,[[1073,530],[1042,533],[1035,452],[1066,450]]],
 [228998818,6.35,[[1069,574],[1070,586],[1045,593],[1041,571]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],house)=>{
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   const corners=points.map(([x,z])=>ring.find(([a,b])=>Math.hypot(x-a,z-b)<1.05));
   if(corners.every(Boolean)&&new Set(corners).size===4)hits.push({cell,h,ring,corners});
  }
  if(hits.length!==1)return;
  const {cell,h,ring,corners}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const [a,b]=corners;
  const W=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/W,dz=(b[1]-a[1])/W;
  const local=([x,z])=>[(x-a[0])*dx+(z-a[1])*dz,(x-a[0])*dz-(z-a[1])*dx];
  const uv=ring.map(local),D=-Math.min(...uv.map(p=>p[1]));
  if(house?W<4||W>7||D<9||D>16:W<12||W>17||D<34||D>42)return;
  const walls=[];
  for(let k=0;k<ring.length;k++){
   let p=ring[k],q=ring[(k+1)%ring.length];
   const length=Math.hypot(q[0]-p[0],q[1]-p[1]);
   if(length<.01)continue;
   if(uv.reduce((s,[u,v],n)=>s+u*uv[(n+1)%ring.length][1]-v*uv[(n+1)%ring.length][0],0)>0)[p,q]=[q,p];
   walls.push({p,q,length,x:(q[0]-p[0])/length,z:(q[1]-p[1])/length});
  }
  const front=walls.find(w=>w.p===a&&w.q===b);
  if(!front)return;
  const entry=W*.5,gap=house?.76:1.62,fence=3.1;
  const blockedAt=(x,z)=>{
   const [u,d]=local([x,z]),off=Math.abs(u-entry);
   if(house&&Math.abs(d-fence)<.1&&off>1.06&&off<5.4)return true;
   if(d<0&&d>-1.05&&Math.abs(off-gap)<.1)return true;
   return walls.some(w=>{
    const X=x-w.p[0],Z=z-w.p[1],s=X*w.x+Z*w.z;
    return s>-.09&&s<w.length+.09&&Math.abs(X*w.z-Z*w.x)<.15&&(w!==front||off>gap);
   });
  };
  function draw(building,kit){
   const {ground,tri,quad,glassSheet}=kit,y=building.base,t=building.eave;
   const trim=house?'#eedebd':'#e9decb',wall=house?'#596e82':'#994e40',roof=house?'#565453':'#504d4a';
   const {band:B,p}=surface(...a,dx,dz,kit);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   // Sweep the actual outline so floor and ceiling follow the house setbacks.
   const cuts=[...new Set(uv.map(q=>q[1]))].sort((a,b)=>a-b);
   for(let i=1;i<cuts.length;i++){
    const lo=cuts[i-1],hi=cuts[i],mid=(lo+hi)/2;
    if(hi-lo<1e-6)continue;
    const edges=[];
    uv.forEach(([u,d],k)=>{
     const [x,z]=uv[(k+1)%uv.length];
     if((d>mid)!==(z>mid))edges.push(v=>u+(v-d)*(x-u)/(z-d));
    });
    edges.sort((a,b)=>a(mid)-b(mid));
    for(let k=0;k<edges.length;k+=2){
     const l=edges[k],r=edges[k+1];
     quad(p(l(lo),y,lo),p(r(lo),y,lo),p(r(hi),y,hi),p(l(hi),y,hi),'#95765b');
     quad(p(l(lo),t,lo),p(l(hi),t,hi),p(r(hi),t,hi),p(r(lo),t,lo),'#e6dfcd');
    }
   }
   for(const w of walls){
    const {band:F,p:point}=surface(...w.p,w.x,w.z,kit),L=w.length;
    const count=w===front?(house?1:3):Math.floor(L/(house?2.75:4.3));
    const holes=[];
    if(w===front)holes.push([entry-gap,entry+gap,y-1,y+(house?2.48:2.7+gap)]);
    for(let n=0;n<count;n++)for(let level=0;level<2;level++){
     const u=(n+.5)*L/count,v=y+(house?1.8:2.05)+level*(house?3:3.85);
     if(w===front&&!level&&Math.abs(u-entry)<gap+.8)continue;
     const width=house?1.12:1.39,l=u-width/2,r=u+width/2,sill=v-.855;
     holes.push([l,r,sill,v+.855]);
     glassSheet(point(l,sill,-.09),point(r,sill,-.09),1.71);
     for(const jamb of [l-.05,r+.05])F(jamb,v,-.04,.1,1.92,.29,trim);
     F(u,v+.91,-.04,width,.11,.29,trim);
     F(u,sill-.066,-.015,width+.34,.132,.35,trim);
     F(u,v,-.06,.046,1.71,.06,trim);
     F(u,v+.08,-.06,width,.055,.06,trim);
     if(!house)for(const s of [-1,1])F(u+s*.45,v,-.06,.032,1.71,.06,trim);
    }
    // Clip both the wall thickness and every siding or brick course.
    const rows=[...new Set([y-1,t,...holes.flatMap(h=>h.slice(2))])].sort((a,b)=>a-b);
    for(let k=1;k<rows.length;k++){
     const bottom=rows[k-1],top=rows[k];
     function strip(l,r){
      if(r-l<1e-6)return;
      const c=(l+r)/2;
      F(c,(top+bottom)/2,-.1,r-l,top-bottom,.2,wall);
      if(bottom<=y+.12&&top>y+.12)F(c,y+.12,.01,r-l,.38,.09,house?trim:'#764335');
      for(let v=y+(house?.37:.55);v<t;v+=house?.21:.32){
       if(v<bottom+.01||v>top-.01)continue;
       F(c,v,.008,r-l,.016,.02,house?'#455970':'#b7755b');
      }
     }
     let left=0;
     for(const [l,r] of holes.filter(h=>h[2]<top&&h[3]>bottom).sort((a,b)=>a[0]-b[0])){
      strip(left,l);left=r;
     }
     strip(left,L);
    }
    F(L/2,t-.1,.015,L+.07,.22,.24,trim);
    F(.055,(y+t)/2,.03,.12,t-y,.11,house?trim:'#8d4737');
    if(house)F(L/2,y+3.28,.04,L,.16,.13,trim);
   }
   const spring=y+(house?2.48:2.7),top=spring+(house?0:gap);
   for(const s of [-1,1]){
    B(entry+s*gap,(spring+y-.5)/2,-.5,.16,spring-y+.5,1.05,trim);
    B(entry+s*(gap-.16),y+1.18,-1,.31,2.36,.09,'#554338');
   }
   if(house){
    B(entry,y+2.52,.27,2.14,.16,.91,trim);
    for(const s of [-1,1])B(entry+s*.94,y+1.23,.63,.13,2.48,.13,trim);
   }
   if(!house){
    for(let n=0;n<20;n++){
     const arc=(k,r)=>p(entry+r*Math.cos(Math.PI*k/20),spring+r*Math.sin(Math.PI*k/20),.045);
     const cap=k=>p(entry+gap*Math.cos(Math.PI*k/20),top,.045);
     quad(arc(n,gap),cap(n),cap(n+1),arc(n+1,gap),wall);
     quad(arc(n,gap),arc(n,gap+.18),arc(n+1,gap+.18),arc(n+1,gap),trim);
    }
    B(entry,y+4.53,.54,4.1,.21,1.2,'#66534a');
    for(let n=-10;n<=10;n++)B(entry+n*.19,y+5.06,1.08,.035,.97,.04,'#373437');
    B(entry,y+5.54,1.08,3.9,.06,.06,'#373437');
   }
   const ridge=(l,r,start,end,rise)=>{
    const m=(l+r)/2;
    for(const s of [l,r]){
     quad(p(s,t,start),p(m,t+rise,start),p(m,t+rise,end),p(s,t,end),roof);
     const len=Math.hypot(m-s,rise);
     for(let k=0;k<Math.ceil(len/.15);k++){
      const f=k/Math.ceil(len/.15);
      B(s+(m-s)*f,t+rise*f,start,.17,.16,.18,trim);
     }
    }
    for(const d of [start-.16,end+.16])tri(p(l,t,d),p(r,t,d),p(m,t+rise,d),wall);
   };
   const left=Math.min(...uv.map(q=>q[0])),right=Math.max(...uv.map(q=>q[0]));
   if(house){
    ridge(left-.22,right+.22,-1.95,-D-.25,3);
    ridge(-.24,W+.24,.3,-5,2.04);
    B(entry,t+.82,.17,.64,.54,.07,trim);
    for(let n=0;n<4;n++)B(entry,t+.65+n*.11,.22,.52,.04,.05,'#544d40');
   }else{
    ridge(-.26,W+.26,.28,-D+.02,3.36);
    for(const side of [-1,1])B(entry+side*1.04,t+3.84,-13,.12,1.65,2.25,wall);
    B(entry,t+3.84,-14.065,1.96,1.65,.12,wall);
    B(entry,t+3.28,-11.935,1.96,.53,.12,wall);
    B(entry,t+4.55,-11.935,1.96,.23,.12,wall);
    for(const offset of [-.935,0,.935])B(entry+offset,t+3.99,-11.935,offset===0?.38:.09,.89,.12,wall);
    B(entry,t+4.71,-13,2.6,.18,2.65,trim);
    for(const u of [entry-.54,entry+.54])glassSheet(p(u-.35,t+3.545,-11.94),p(u+.35,t+3.545,-11.94),.89);
   }
   const run=house?3.45:2.3,width=house?1.88:3.54;
   for(let k=0;k<10;k++){
    const d=(k+.5)*run/10,g=grade(entry,d),v=g+Math.max(.035,(y-g)*(1-k/10));
    B(entry,v-.09,d,width,.18,run/10+.01,'#b6aca0');
   }
   for(const s of [-1,1]){
    if(house)for(let k=0;k<30;k++){
     const u=entry+s*(1.1+k*.145),g=grade(u,fence);
     B(u,g+.63,fence,.043,1.31,.045,trim);
     for(const v of [.26,1.03])B(u,g+v,fence,.15,.044,.05,trim);
    }
    for(let k=0;k<(house?12:6);k++){
     const u=entry+s*((house?1.36:2.38)+k*.34),d=house?2.36:.72,g=grade(u,d);
     B(u,g+.055,d,.35,.16,.94,house?'#626d38':'#875f47');
     for(let n=0;n<16;n++){
      const angle=2.4*n,x=u+.33*Math.cos(angle),z=d+.37*Math.sin(angle);
      tri(p(x-.14,g,z),p(x+.17,g,z+.08),p((u+x)/2,g+(house?1.1:.58)+.23*Math.sin(n+k),d),['#475422','#697333','#344925'][n%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'bonita-'+way,height,draw,blockedAt});
 });
}
