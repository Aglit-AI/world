// North side of Hearst, west to east. OpenStreetMap contributors, Google Maps
// overhead and Street View (Aug 2022, Mar 2025). Inferred heights, backs,
// obscured duplex upper windows, porch depths and species. No business signs.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

// Rim starts at the east end of the entry wall and runs west.
const row=[
 [433096667,5.85,'#777e80','#dbded7','#87564a',[[1478,233],[1457,237],[1453,207],[1473,204]]],
 [433096665,7.9,'#e4cf9e','#fff4d8','#d1cec0',[[1502,232],[1484,235],[1482,220],[1485,219],[1483,211],[1485,210],[1484,204],[1498,201],[1498,208],[1501,208],[1502,217],[1500,217]]],
 [433096666,5.85,'#efe4c8','#faf3df','#994637',[[1525,220],[1517,221],[1517,223],[1507,225],[1505,208],[1502,208],[1500,196],[1521,193]]],
 [433096664,6.35,'#e6e6dc','#54847c','#424b51',[[1550,220],[1538,222],[1538,218],[1532,219],[1527,187],[1546,183],[1553,215],[1549,216]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 row.forEach(([way,height,wall,trim,roof,pins],n)=>{
  const targets=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   // OpenFreeMap z14 simplifies the east recess at 2025 in the Dec 27 tile.
   // Accept only that observed variant or the complete OSM footprint.
   const expected=way===433096665&&h.rim[0].length===10?targets.slice(0,10):targets;
   if(h.rim[0].length!==expected.length)continue;
   const r=expected.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.83));
   if(r.every(Boolean)&&new Set(r).size===expected.length)matches.push({cell,h,r});
  }
  if(matches.length!==1)return;
  const {cell,h,r}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'protected authored part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L};
  });
  const {x,z,dx,dz,L:W}=edges[0],local=([a,b])=>[(a-x)*dx+(b-z)*dz,(a-x)*dz-(b-z)*dx];
  const uv=r.map(local),left=Math.min(...uv.map(v=>v[0])),right=Math.max(...uv.map(v=>v[0])),back=Math.min(...uv.map(v=>v[1]));
  const entry=W*[.5,.51,.36,.63][n],gap=n===0?1.13:.76;
  const reach=[2.1,1.05,1.8,4.45][n],rise=[.12,1.65,.56,2.98][n];
  // Local trees only where the district has no mapped trunk nearby.
  const trees=[[[1.1,2.53,7.8],[W-1.15,2.6,8.6]],[[2.21,2.35,8.15]],[],[[.64,3.5,5.4]]][n]
   .filter(([u,d])=>!(data.trees||[]).some(q=>Math.hypot((q.x??q[0])-x-u*dx-d*dz,(q.z??q[1])-z-u*dz+d*dx)<1.6));
  function blockedAt(a,b){
   const [along,out]=local([a,b]);
   if(trees.some(([u,d])=>Math.hypot(u-along,d-out)<.21))return true;
   const [u,d]=local([a,b]),off=Math.abs(u-entry);
   if(n===0&&Math.abs(d-2)<.11&&u>0&&u<W&&off>1.16)return true;
   if(d>0&&d<reach&&Math.abs(off-gap-.12)<.08&&n>1)return true;
   if(d<0&&d>-.76&&Math.abs(off-gap)<.09)return true;
   return edges.some(({x,z,dx,dz,L},k)=>{
    const s=(a-x)*dx+(b-z)*dz;
    return s>=-.08&&s<=L+.08&&Math.abs((a-x)*dz-(b-z)*dx)<.13&&(k!==0||off>gap);
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(edges[0]);
   const grade=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
   const sill=grade(entry,reach)+rise,iron=n===1?'#393637':trim;
   const {glassSheet}=kit;
   // Slice the actual polygon into trapezoids, including the stepped rear walls.
   const levels=[...new Set(uv.map(q=>q[1]))].sort((a,b)=>a-b);
   for(let j=1;j<levels.length;j++){
    const lo=levels[j-1],hi=levels[j],mid=(lo+hi)/2;
    const spans=[];
    uv.forEach(([u,d],i)=>{
     const [v,z]=uv[(i+1)%uv.length];
     if((d>mid)===(z>mid))return;
     spans.push(h=>u+(v-u)*(h-d)/(z-d));
    });
    spans.sort((a,b)=>a(mid)-b(mid));
    for(let i=1;i<spans.length;i+=2){
     const l=spans[i-1],r=spans[i];
     for(const h of [y,t-.025]){
      const a=p(l(lo),h,lo),b=p(l(hi),h,hi),c=p(r(hi),h,hi),e=p(r(lo),h,lo);
      const fill=(a,b,c)=>h===y?tri(a,b,c,'#ad9172'):tri(c,b,a,'#e4dac7');
      if(r(hi)-l(hi)>.001)fill(a,b,c);
      if(r(lo)-l(lo)>.001)fill(a,c,e);
     }
    }
   }
   edges.forEach((e,k)=>{
    const {L}=e,{band:A,p:at}=face(e),cuts=[];
    function sash(u,v,w,H){
     const a=u-w/2,c=u+w/2,lo=v-H/2,hi=v+H/2;
     cuts.push({a,c,lo,hi});
     glassSheet(at(a,lo,-.1),at(c,lo,-.1),H);
     for(const s of [-1,1]){
      A(u+s*(w+.08)/2,v,-.04,.08,H+.16,.17,trim);
      A(u,v+s*(H+.08)/2,-.04,w,.08,.17,trim);
      if(w>1.45)A(u+s*w*.28,v,-.066,.052,H,.065,trim);
     }
     A(u,v+.13,-.06,w,.045,.07,trim);
     A(u,lo-.08,.035,w+.24,.085,.22,trim);
    }
    if(k&&L>2.4){
     const count=Math.max(1,Math.floor(L/3));
     for(let m=0;m<count;m++)for(const v of [1.48,height-1.44])
      sash((m+.5)*L/count,y+v,Math.min(1.18,L*.42),1.42);
    }
    if(!k){
     cuts.push({a:entry-gap,c:entry+gap,lo:sill,hi:sill+2.24});
     for(const side of [-1,1]){
      const a=side===1?entry+gap:0,c=side===1?W:entry-gap;
      if(c-a>1.18)sash((a+c)/2,y+[1.46,3.05,1.75,1.46][n],(c-a)*.72,n===2?.86:1.42);
      if(n<2)sash((a+c)/2,t-1.26,(c-a)*.76,1.34);
     }
     if(n===1)for(const s of [-1,1])sash(entry+s*.48,t-1.26,.52,1.34);
     if(n===3)sash(W*.22,y+4.4,1.12,1.8);
    }
    function panel(a,c,lo,hi){
     if(c-a<.001||hi-lo<.001)return;
     A((a+c)/2,(lo+hi)/2,-.095,c-a,hi-lo,.19,wall);
     if(n!==1)for(let v=y-1+.19*Math.ceil((lo-y+1.01)/.19);v<hi-.01;v+=.19)
      A((a+c)/2,v,.005,c-a,.014,.021,n===0?'#606766':'#c7c6b6');
    }
    const ys=[...new Set([y-1,t,...cuts.flatMap(q=>[q.lo,q.hi])])].sort((a,b)=>a-b);
    cuts.sort((a,b)=>a.a-b.a);
    for(let j=1;j<ys.length;j++){
     const lo=ys[j-1],hi=ys[j];
     let start=0;
     for(const q of cuts)if(q.lo<hi&&q.hi>lo){
      panel(start,q.a,lo,hi);start=Math.max(start,q.c);
     }
     panel(start,L,lo,hi);
    }
    A(L/2,t-.07,.03,L+.12,.18,.25,trim);
    A(.04,(t+y)/2,.025,.11,t-y,.09,trim);
   });
   for(const s of [-1,1]){
    B(entry+s*gap,sill+1.1,-.36,.12,2.22,.86,trim);
    const u=entry+s*(gap-.12);
    B(u,sill+.51,-.72,.2,1.02,.09,'#544137');
    B(u,sill+2,-.72,.2,.25,.09,'#544137');
    for(const j of [-1,1])B(u+j*.085,sill+1.45,-.72,.03,.85,.09,'#544137');
    glassSheet(p(u-.07,sill+1.02,-.72),p(u+.07,sill+1.02,-.72),.855);
   }
   B(entry,sill+2.23,-.32,2*gap,.13,.84,trim);
   B(entry,sill-.07,-.35,2*gap,.14,.8,'#847868');
   if(n===2){
    for(let j=0;j<14;j++){
     const q=(i,r)=>p(entry+r*Math.cos(i*Math.PI/14),sill+1.57+r*Math.sin(i*Math.PI/14),.16);
     tri(q(j,.64),q(j,.76),q(j+1,.76),trim);tri(q(j,.64),q(j+1,.76),q(j+1,.64),trim);
    }
   }
   if(n===3)B(W/2,y+2.93,.04,W,.14,.11,trim);
   function pitchedShade(u,w,low,high,reach,color){
    const a=p(u-w/2,low,reach),b=p(u+w/2,low,reach);
    const c=p(u+w/2,high,.1),d=p(u-w/2,high,.1);
    tri(a,b,c,color);tri(a,c,d,color);
    for(const s of [-1,1]){
     const x=u+s*w/2;
     tri(p(x,low,reach),p(x,high,.1),p(x,low,.1),color);
    }
    B(u,low,reach,w+.04,.085,.12,trim);
   }
   if(n===1)pitchedShade(entry,2.75,sill+2.34,sill+3.35,1.45,'#754633');
   const steel=n===1,steps=[1,10,4,16][n],run=steel?Math.min(3,W-entry-.82):reach-.34;
   for(let k=0;k<steps;k++){
    const f=k/steps,d=.34+run*f,u=entry+(steel?gap+run*f:0);
    const top=sill-rise*f,g=grade(u,steel?.65:d);
    const H=steel?.11:Math.max(.1,top-g+.12);
    B(u,top-H/2,steel?.65:d,steel?run/steps+.04:gap*2,H,steel?1.22:run/steps+.04,'#887969');
    if(n)for(const s of [-1,1]){
     const a=steel?u:u+s*(gap+.12),c=steel?.65+s*.59:d;
     B(a,top+.44,c,.052,.9,.052,iron);
     B(a,top+.9,c,steel?run/steps+.04:.11,.1,steel?.09:run/steps+.04,iron);
    }
   }
   if(steel)B(entry,sill-.09,.61,gap*2,.18,1.27,iron);
   if(!n)for(let a=.1;a<W;a+=.2)if(Math.abs(a-entry)>1.16)B(a,grade(a,2)+.67,2,.18,1.38,.1,'#989c97');
   // Shallow hip, white parapet, red pyramid and projecting cross gable.
   const mid=(left+right)/2,h=t+[1.3,0,2.72,1.98][n];
   const peak=p(mid,h,back*.5),corners=[[left,0],[right,0],[right,back],[left,back]].map(([a,d])=>p(a,t,d));
   if(n===1){
    const center=p(mid,t,back*.5);
    uv.forEach(([a,d],i)=>tri(p(a,t,d),center,p(uv[(i+1)%uv.length][0],t,uv[(i+1)%uv.length][1]),roof));
    B(W/2,t+.19,0,W,.39,.23,wall);B(W/2,t+.4,0,W+.18,.08,.33,trim);
    pitchedShade(W/2,W-.52,t-.14,t+.65,.79,'#674334');
   }else{
    const front=p(mid,h,back*.27),rear=p(mid,h,back*.73);
    const a=n===2?peak:front,c=n===2?peak:rear;
    for(const [i,j,v] of [[0,1,a],[1,2,c],[2,3,c],[3,0,a]])tri(corners[i],corners[j],v,roof);
    if(n!==2){tri(corners[1],c,a,roof);tri(corners[3],a,c,roof)}
    if(n===3){
     const top=p(W/2,t+1.88,.23),end=p(W/2,t+1.88,-5);
     const a=W/2-.215,c=W/2+.215,head=t+1.14;
     for(const [outer,jamb] of [[0,a],[W,c]]){
      const foot=p(jamb,t,.23),corner=p(jamb,t+1.88*(1-.43/W),.23);
      tri(p(outer,t,.23),corner,foot,wall);
      tri(p(jamb,head,.23),corner,top,wall);
     }
     tri(p(a,head,.23),top,p(c,head,.23),wall);
     B(W/2,t+.21,.16,.43,.42,.14,wall);
     glassSheet(p(a,t+.42,.14),p(c,t+.42,.14),.72);
     for(const u of [0,W]){
      tri(p(u,t,.23),top,end,roof);tri(p(u,t,.23),end,p(u,t,-5),roof);
      for(let i=0;i<18;i++)B(u+(W/2-u)*i/18,t+1.88*i/18,.26,W/34,.17,.2,trim);
     }
     for(const s of [-1,1]){
      B(W/2+s*.26,t+.78,.19,.09,.9,.21,trim);
      B(W/2,t+.78+s*.405,.19,.43,.09,.21,trim);
     }
    }
   }
   // Keep paths clear between beds and sample the grade at every planting.
   function tuft(u,d,R,H,col){
    const g=grade(u,d);
    for(let i=0;i<17;i++){
     const a=i*2.4,X=u+R*.68*Math.cos(a),Z=d+R*.68*Math.sin(a);
     tri(p(X-R*.36,g,Z),p(X+R*.36,g,Z+.09),p((X+u)/2,g+H*(.8+.2*Math.sin(i)),(Z+d)/2),i%3?col:'#758244');
    }
   }
   if(n>=2){
    for(const s of [-1,1]){
     const u=entry+s*(gap+1.22),d=reach*.67;
     B(u,grade(u,d)+.05,d,1.94,.14,reach*.58,n===2?'#81854c':'#73513c');
     for(let i=0;i<8;i++)tuft(u+.66*Math.sin(3*i),d+.24*reach*Math.cos(i),.42,.45+.31*Math.sin(i)**2,['#8b512e','#536731','#727d34'][i%3]);
    }
    for(let i=0;i<6;i++){const d=reach+.22+i*.32;B(entry,grade(entry,d),d,1.74,.065,.33,'#aaa393')}
   }
   if(n===2){
    // The lower porch roof crosses the shingled front below the red hip.
    const top=p(W,t-.17,1.12),end=p(W,t-.17,-3.1);
    tri(p(-.18,y+3.25,1.12),top,p(right,y+3.25,1.12),wall);
    for(const u of [-.18,right]){
     tri(p(u,y+3.25,1.12),top,end,'#76544c');
     tri(p(u,y+3.25,1.12),end,p(u,y+3.25,-3.1),'#76544c');
    }
    B(right/2,y+3.24,1.1,right+.38,.15,.19,trim);
    B(.05,y+1.53,1.02,.15,3.16,.15,trim);
   }
   if(n===2)tuft(W+2.6,2.4,1.54,3.75,'#394e29');

   for(const [u,d,H] of trees){
    const g=grade(u,d),point=(a,r,h)=>p(u+r*Math.cos(a),g+h,d+r*Math.sin(a));
    function limb(A,C,R,S){
     const ring=(v,r,k)=>[v[0]+r*Math.cos(k*Math.PI/3),v[1],v[2]+r*Math.sin(k*Math.PI/3)];
     for(let k=0;k<6;k++){
      const a=ring(A,R,k),b=ring(A,R,k+1),c=ring(C,S,k),e=ring(C,S,k+1);
      tri(a,c,b,'#615043');tri(b,c,e,'#51443c');
     }
    }
    const fork=point(1,.13,H*.32);
    limb(point(0,0,-.15),point(0,0,.46),.34,.19);
    limb(point(0,0,.46),fork,.19,.136);
    for(let j=0;j<8;j++){
     const a=j*2.4,r=H*(.225-.018*j),h=H*(.54+.055*j);
     const joint=point(a,r*.64,h*.78),tip=point(a,r,h);
     limb(fork,joint,.081,.05);limb(joint,tip,.05,.018);
     for(const s of [-1,1]){
      const end=point(a+s*.43,r+.36,h+.58);
      limb(joint,end,.032,.008);
      if(n===1){limb(end,point(a+s*.65,r+.68,h+.94),.012,.003);continue}
      const size=H*.145;
      for(let k=0;k<7;k++){
       const at=i=>[end[0]+size*Math.cos(i*.898),end[1]+.18*Math.sin(i*2),end[2]+size*Math.sin(i*.898)];
       tri(at(k),[end[0],end[1]+size,end[2]],at(k+1),['#627639','#4a6334','#879044'][j%3]);
       tri(at(k+1),[end[0],end[1]-size*.82,end[2]],at(k),'#354926');
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'hearst-'+way,height,draw,blockedAt});
 });
}
