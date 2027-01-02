// Blake south, March 2025 Street View and Google aerial. OSM way corners.
// Heights, rear openings, planting depth and porch grades are estimates.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const plots=[
 [819914949,7.5,[[2406,2733],[2440,2728],[2444,2752],[2410,2757]]],
 [819915609,5.8,[[2459,2722],[2480,2718],[2484,2747],[2464,2750]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,height,pins] of plots){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const points=h.rim[0];
   if(points.length!==4&&!(points.length===5&&Math.hypot(points[4][0]-points[0][0],points[4][1]-points[0][1])<.01))continue;
   const ring=pins.map(([u,v])=>points.find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<1.6));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)continue;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const east=id===819915609,wall=east?'#c2bbb2':'#68767a',trim='#eee7d6',roof='#554c49';
  const edges=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%4],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const door=edges[0].l*(east?.64:.48);
  function blockedAt(x,z){
   return edges.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(!k&&!east&&Math.hypot(u-l*.9,d-3.67)<.38)return true;
    if(east&&k===3&&u>l*.53+1&&u<l*.53+5.12&&Math.abs(Math.abs(d-1)-.78)<.07)return true;
    if(u<-.1||u>l+.1)return false;
    if(k===0){
     if(Math.abs(u-door)<.77)return false;
     if(!east&&Math.abs(Math.abs(u-door)-2.04)<.17&&Math.abs(d-1.8)<.17)return true;
     if(Math.abs(u-l*.22)<1.56&&d>0&&d<.69)return true;
    }
    return Math.abs(d+.1)<.17;
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,t=b.eave;
   const corners=ring.map(([x,z])=>[x,t,z]);
   const mid=(a,c)=>[(a[0]+c[0])/2,t+(east?2:1.85),(a[2]+c[2])/2];
   const peaks=(east?[0,2]:[3,1]).map(k=>{
    const m=mid(corners[k],corners[(k+1)%4]),n=mid(corners[(k+2)%4],corners[(k+3)%4]);
    return m.map((v,r)=>v+(n[r]-v)*(east?.16:.31));
   });
   edges.forEach(({x,z,l,dx,dz},k)=>{
    const next=(k+1)%4,side=n=>east?+(n>1):+(n===1||n===2);
    const a=peaks[side(k)],c=peaks[side(next)];
    tri(corners[k],a,corners[next],roof);
    if(a!==c)tri(a,c,corners[next],roof);
    const {band,p}=surface(x,z,dx,dz,kit);
    const grade=(u,d=0)=>{const [X,,Z]=p(u,0,d);return ground(X,Z)};
    const base=Math.min(grade(0),grade(l),b.base)-.6;
    const slab=(u,v,y,hue,depth=.2,d=-.1)=>band((u+v)/2,(y+t)/2,d,v-u,t-y,depth,hue);
    const sill=grade(door)+ (east?.06:.7);
    if(k)slab(0,l,base,wall);
    else{
     slab(0,door-.77,base,wall);slab(door+.77,l,base,wall);
     slab(door-.77,door+.77,sill+2.43,wall);
     band(door,sill+1.2,-.54,1.55,2.46,.08,east?'#46756c':'#4b332d');
     for(const s of [-1,1]){
      band(door+s*.78,sill+1.22,-.19,.13,2.55,.7,trim);
      if(!east)band(door+s*.48,sill+1.52,-.48,.29,1.13,.06,'#49525c');
     }
     band(door,sill+2.48,0,1.78,.17,.29,trim);
     for(let n=0;n<19;n++){
      const d=.18+n*.35;
      band(door,grade(door,d)-.025,d,2.15,.37*.25,.36,'#ada799');
     }
     if(!east){
      band(door,sill-.41,.84,4.38,.8,2.4,wall);
      for(let n=0;n<5;n++)band(door,sill-.1-.145*n,2.19+.31*n,2.3,.22,.33,'#b8b3a4');
      band(door,sill+2.82,.97,4.7,.29,2.44,trim);
      for(const s of [-1,1]){
       band(door+2.04*s,sill+1.4,1.8,.29,2.85,.29,trim);
       for(let n=0;n<10;n++)band(door+s*(1.1+.1*n),sill+.46,1.84,.044,.92,.05,'#34373b');
       band(door+s*1.57,sill+.93,1.84,1,.085,.12,'#34373b');
      }
      for(let n=-19;n<=19;n++)band(door+n*.11,sill+3.4,2.06,.045,.9,.05,'#373843');
      band(door,sill+3.87,2.06,4.45,.09,.12,'#30303a');
     }
    }
    band(l/2,t-.09,0,l+.65,.19,.8,trim);
    band(l/2,t+.04,0,l+.76,.12,.88,roof);
    for(let u=.38;u<l;u+=.85)band(u,t-.27,.18,.085,.19,.47,'#47433f');
    for(let y=t-.52;y>base;y-=.22){
     if(k||y>sill+2.6)band(l/2,y,.004,l,.017,.012,east?'#aaa398':'#59696d');
     else for(const [m,n] of [[0,door-.82],[door+.82,l]])band((m+n)/2,y,.004,n-m,.017,.012,east?'#aaa398':'#59696d');
    }
    function windowAt(u,y,w,d=0,H=1.67){
     band(u,y,d+.065,w+.22,H+.2,.13,trim);
     band(u,y,d+.14,w,H,.045,'#363c46');
     band(u,y,d+.17,w-.11,H-.12,.03,'#70808a');
     band(u,y+.17,d+.2,w,.065,.06,'#46484b');
     band(u,y-H/2-.11,d+.14,w+.35,.11,.3,trim);
    }
    if(k){
     const count=Math.floor(l/2.8),landing=l*.53;
     for(let n=0;n<count;n++){
      const u=l*(n+.5)/count;
      if(east&&k===3&&Math.abs(u-landing)<1.55)continue;
      windowAt(u,t-1.83,1.18);
      windowAt(u,t-(east?4.47:5.06),1,0,east?.64:1.5);
     }
     if(east&&k===3){
      const y=t-3.13;
      band(landing,y+1.11,.08,1.38,2.28,.14,trim);
      band(landing,y+1.05,.17,1.1,2.1,.05,'#56715f');
      band(landing,y+1.5,.21,.7,.88,.04,'#455859');
      band(landing,y-.1,1,2.25,.2,2,trim);
      band(landing,y+2.39,1,2.53,.17,2.17,trim);
      for(const s of [-1,1])band(landing+s,y+1.2,1.86,.14,2.45,.14,trim);
      const rise=(y-grade(landing+4.9,1))/14;
      for(let n=0;n<14;n++){
       const u=landing+1.25+n*.28,H=y-(n+1)*rise;
       band(u,H-.08,1,.29,.18,1.6,'#9baba0');
       for(const d of [.22,1.78]){
        band(u,H+.46,d,.055,1,.06,trim);
        band(u,H+.96,d,.3,.09,.095,trim);
       }
      }
     }
     return;
    }
    // Yard palm, east end of the western house. Keep street trees independent.
    if(!east){
     const U=l*.9,D=3.67,Y=grade(U,D),crown=Y+8.8;
     const point=(angle,r,y)=>p(U+r*Math.cos(angle),y,D+r*Math.sin(angle));
     for(let n=0;n<12;n++){
      const a=n*Math.PI/6,b=a+Math.PI/6;
      for(const [y,r,h,s] of [[Y-.32,.54,Y+.62,.32],[Y+.62,.32,crown-.7,.24],[crown-.7,.24,crown,.48]]){
       const A=point(a,r,y),B=point(b,r,y),C=point(b,s,h),E=point(a,s,h);
       const bark=['#685044','#80604a','#72503e'][n%3];
       tri(A,B,C,bark);tri(A,C,E,bark);
      }
     }
     for(let n=0;n<36;n++){
      const a=n*2.4,length=3.95-(n%4)*.6,up=1.05+(n%4)*.52;
      const leaf=(f,w)=>point(a+w,length*f,crown+f*(up*2-f*3.65));
      const color=['#476638','#647936','#799043','#3b593a'][n%4];
      for(let j=0;j<9;j++){
       const f=j/9,g=(j+1)/9;
       for(const s of [-1,1]){
        const A=leaf(f,0),B=leaf(g,0),C=leaf(g,s*.29*(1-f)),E=leaf(f,s*.22*(1-f));
        C[1]-=.27*(1-f);E[1]-=.15*(1-f);
        tri(A,B,C,color);tri(C,B,A,color);
        if(j){tri(A,C,E,color);tri(E,C,A,color);}
       }
      }
     }
    }
    for(const u of east?[l*.22]:[l*.22,l*.74]){
     band(u,(t+base)/2,.31,3.09,t-base,.64,wall);
     for(const s of [-1,1])windowAt(u+s*.72,t-1.83,1.14,.64,1.98);
     if(!east)for(const s of [-1,1])windowAt(u+s*.72,t-5.08,1.14,.64);
     band(u,t-.08,.42,3.52,.18,1.04,trim);
     if(east){
      const A=p(u-1.85,t,.97),B=p(u+1.85,t,.97),C=p(u,t+1.46,.97),D=p(u,t+1.46,-2);
      tri(A,B,C,wall);tri(A,C,D,roof);tri(C,B,D,roof);
      tri(p(u-1.42,t+.14,.99),p(u+1.42,t+.14,.99),p(u,t+1.25,.99),trim);
     }
    }
    for(const u of east?[.53*l,.77*l]:[.08*l,.44*l,.52*l,.92*l])windowAt(u,t-1.86,east?1.27:.89);
    windowAt(.87*l,t-(east?4.46:5.13),1.09,0,.72);
    for(const u of [.16*l,.31*l,.87*l]){
     for(let n=0;n<9;n++){
      const U=u+Math.sin(n*2.4)*.72,d=1.5+(n%3)*.44;
      band(U,grade(U,d)+.28,d,.56,.59+.24*Math.cos(n),.58,['#526038','#435637','#667348'][n%3]);
     }
    }
   });
  }
  let eave;
  const shell=replaceDefault(cell,h,{id:'blake-'+id,height,blockedAt,
   draw(b,kit){eave=b.eave;draw(b,kit)}});
  // Keep the stair surface tied to the rendered block, including unloads.
  const edge=edges[east?3:0],center=east?edge.l*.53:door;
  const {x,z,dx,dz}=edge;
  cell.sites=[...(cell.sites||[]),{kind:'monument',type:'blake-steps',id:'blake-steps-'+id,
   x:x+center*dx,z:z+center*dz,
   draw(site,ground,{parent,mountInset}){
    const level=ground(site.x,site.z)+.7;
    const bottom=ground(site.x+4.9*dx+dz,site.z+4.9*dz-dx);
    mountInset?.(parent,(X,Z)=>{
     const u=(X-site.x)*dx+(Z-site.z)*dz,d=(X-site.x)*dz-(Z-site.z)*dx;
     if(east){
      if(d<0||d>2||u< -1.125||u>5.31)return;
      const top=(eave??shell.eave)-3.13;
      if(u<=1.11)return top;
      if(Math.abs(d-1)>.8)return;
      return top+(bottom-top)*Math.min(14,1+Math.floor((u-1.11)/.28))/14;
     }
     if(d<0||d>3.6)return;
     if(d<=2.04&&Math.abs(u)<2.19)return level;
     if(Math.abs(u)<=1.15)return level-.145*Math.min(4,Math.max(0,Math.floor((d-2.04)/.31)));
    });
   }}];
 }
}
