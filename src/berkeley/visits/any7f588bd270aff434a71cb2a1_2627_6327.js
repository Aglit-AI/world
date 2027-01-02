// Haste at Ellsworth. OSM contributors, Google aerial and March 2025 Street View.
// Inferred heights, side windows, planting and roof slopes. Rear 672832536 obscured.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [672832537,7,[[2751,2198],[2741,2139],[2738,2140],[2735,2124],[2753,2121],[2754,2124],[2766,2122],[2779,2195],[2758,2198],[2758,2197]]],
 [672832538,2,[[2798,2147],[2805,2146],[2811,2184],[2800,2186],[2800,2183],[2793,2184],[2791,2170],[2787,2171],[2785,2159],[2789,2159],[2787,2144],[2797,2142]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,front,pins],wood)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length>pts.length||h.rim[0].length<pts.length-(wood?0:2))continue;
   const r=pts.map(([x,z])=>{
    let nearest,limit=.86;
    for(const v of h.rim[0]){
     const dist=Math.hypot(v[0]-x,v[1]-z);
     if(dist<limit){nearest=v;limit=dist}
    }
    return nearest;
   });
   // Tile simplification can drop the half-metre jog at the garage.
   const ring=h.rim[0],anchors=r.slice(0,wood?12:8);
   if(anchors.some(v=>!v)||new Set(anchors).size!==anchors.length)continue;
   for(const dir of [1,-1]){
    const start=ring.indexOf(r[0]),ordered=ring.map((_,n)=>ring[(start+n*dir+ring.length)%ring.length]);
    if(ordered.every((v,n)=>n<anchors.length?v===anchors[n]:pts.slice(8).some(([x,z])=>Math.hypot(v[0]-x,v[1]-z)<.86))){
     hits.push({cell,h,r:ordered});break;
    }
   }
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%r.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const W=edges[front].l,entry=W-(wood?1.08:1.34),height=wood?8.35:7.45;
  function blockedAt(x,z){
   return edges.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    return u>=-.08&&u<=l+.08&&Math.abs(d)<.15&&(k!==front||Math.abs(u-entry)>.65)||
     k===front&&d>0&&d<3.4&&Math.abs(Math.abs(u-entry)-.95)<.09;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground,T,glassSheet}=kit,y=b.base,t=b.eave;
   const trim=wood?'#dfbf99':'#faf7ed',wall=wood?'#985c40':'#e9e4d6';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   edges.forEach((edge,k)=>{
    const {band:B,p:point}=face(edge),L=edge.l,F=k===front;
    const holes=[];
    function panel(a,c,low,high){
     if(c-a<.001||high-low<.001)return;
     B((a+c)/2,(low+high)/2,-.09,c-a,high-low,.18,wall);
     if(wood)for(let v=y-.67;v<high-.017;v+=.215)
      if(v>low+.017)B((a+c)/2,v,.013,c-a,.034,.042,'#684331');
    }
    if(F){
     holes.push([entry-.69,entry+.69,y-.85,y+2.55]);
     for(const s of [-1,1])B(entry+s*.72,y+1.3,-.24,.12,2.6,.62,trim);
    }
    B(L/2,t,.04,L+.16,.23,.48,wood?'#573628':trim);
    function pane(u,v,w,H){
     const a=u-w/2,c=u+w/2,sill=v-H/2,head=v+H/2;
     holes.push([a,c,sill,head]);
     glassSheet(point(a,sill,-.085),point(c,sill,-.085),H);
     for(const sign of [-1,1]){
      B(u+sign*(w+.085)/2,v,-.05,.085,H+.16,.25,trim);
      B(u,v+sign*(H+.08)/2,-.05,w,.08,.25,trim);
     }
     // Haste photo: narrow casements flank the broad fixed centre light.
     if(F&&!wood){
      if(w>2){
       for(const s of [-1,1]){
        B(u+s*w*.285,v,-.057,.054,H,.055,trim);
        for(const off of [-.25,0,.25])B(u+s*w*.3925,v+H*off,-.057,w*.215,.032,.055,trim);
       }
       B(u,v+.21,-.057,w*.57,.04,.055,trim);
      }
     }else{
      B(u,v,-.057,.042,H,.055,trim);
      B(u,v+.08,-.057,w,.045,.055,trim);
     }
     B(u,sill-.08,.035,w+.27,.09,.28,trim);
    }
    if(F&&!wood){
     B(4,y+1.17,.06,5.4,2.34,.12,'#bfbdb6');
     for(let a=0;a<5;a++)for(let c=0;c<4;c++)
      B(1.93+a*1.03,y+.31+c*.55,.15,.99,.51,.07,trim);
     pane(1.35,t-1.35,.82,1.1);pane(4.6,t-1.66,2.59,1.69);pane(7.7,t-1.35,.82,1.1);
    }else if(F&&wood){
     pane(.24*W,y+1,.96,.85);
     pane(.24*W,y+3.66,1.19,1.65);
     for(const u of [.22*W,.54*W,.82*W])pane(u,y+6.68,1.05,1.55);
     B(entry,y+5.36,.62,2.06,.12,1.28,'#54433b');
     for(let k=-5;k<=5;k++)B(entry+k*.19,y+5.85,1.22,.035,.94,.04,'#54433b');
     B(entry,y+6.32,1.22,2.05,.05,.06,'#54433b');
    }else if(L>2){
     const n=Math.max(1,Math.floor(L/3.2));
     for(let a=0;a<n;a++){
      const u=(a+.5)*L/n;
      for(const v of (wood?[1,3.66,6.68]:[3.2,6.04]))
       if(!F||v>5||Math.abs(u-entry)>1.55)pane(u,y+v,1.18,v===1?.88:1.52);
     }
    }
    // Split at every jamb and fill only the solid spans of each strip.
    const cuts=[...new Set([0,L,...holes.flatMap(([a,c])=>[a,c])])].sort((a,b)=>a-b);
    holes.sort((a,b)=>a[2]-b[2]);
    for(let n=1;n<cuts.length;n++){
     const a=cuts[n-1],c=cuts[n];
     let low=y-.85;
     for(const [left,right,sill,head] of holes){
      if(left>=c||right<=a)continue;
      panel(a,c,low,sill);
      low=Math.max(low,head);
     }
     panel(a,c,low,t);
    }
   });
   const {band:B,p}=face(edges[front]);
   const roof=wood?'#796d61':'#978c81';
   for(const indices of T.ShapeUtils.triangulateShape(r.map(([x,z])=>new T.Vector2(x,z)),[])){
    const [a,c,d]=indices.map(idx=>[r[idx][0],t,r[idx][1]]);
    tri(a,d,c,roof);
    tri(a,c,d,'#ece4d4');
    const floor=[a,d,c].map(([x,,z])=>[x,y+.015,z]);
    tri(...floor,'#ac947b');
   }
   if(wood){
    const A=p(-.32,t,.36),C=p(W+.32,t,.36),D=p(W+.32,t,-17.8),E=p(-.32,t,-17.8);
    const M=p(W/2,t+2.18,.36),N=p(W/2,t+2.18,-14.8);
    quad(E,N,M,A,roof);quad(N,D,C,M,roof);tri(N,E,D,roof);tri(M,C,A,wall);
    tri(p(W,t,-2),p(W+3.6,t,-6),p(W/2,t+2.18,-6),roof);
    tri(p(W+3.6,t,-6),p(W,t,-12),p(W/2,t+2.18,-6),roof);
   }else for(let a=0;a<5;a++)B(4,t+.21,-4-a*6,.74,.42,.66,'#665e59');
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   B(entry,y+2.69,.86,2.35,.16,2,wood?'#553b2c':trim);
   // Interpolate the tread elevations to the measured walk at the foot.
   const foot=grade(entry,3.4)+.025,landing=Math.max(y+.035,grade(entry,0)+.025);
   for(let a=0;a<10;a++){
    const d=.17+a*.34,g=grade(entry,d),top=Math.max(g+.018,landing+(foot-landing)*a/9);
    const bottom=Math.min(g,grade(entry-.9,d),grade(entry+.9,d))-.16;
    B(entry,(bottom+top)/2,d,1.85,top-bottom,.35,wood?'#865337':'#ae674b');
    for(const s of [-1,1]){
     const u=entry+s*.95;
     if(wood){
      const cap=top+.87-.047*a;
      B(u,(cap+bottom)/2,d,.15,cap-bottom,.342,wall);
      for(let level=bottom+.18;level<cap;level+=.18)
       B(u,level,d,.162,.018,.34,'#69432e');
      B(u,cap+.035,d,.19,.075,.35,trim);
      continue;
     }
     B(u,top+.43,d,.055,.88,.055,'#42433e');
     B(u,top+.89,d,.085,.07,.36,trim);
    }
   }
   for(const u of (wood?[.3]:[.62,7.23,W+1,W+2])){
    for(let m=0;m<7;m++){
     const d=1+m*.43,g=grade(u,d),H=.86+.15*Math.cos(m);
     B(u,g,d,.74,.11,.46,'#634c37');
     // Keep the garage opening (1.30–6.70) clear. Clipped crown inferred from Haste.
     const width=wood?.72:u<1?1.1:.94;
     const h=wood?H:1.13+.045*Math.cos(m*1.7+u);
     B(u,g+h*.45,d,width-.08,h*.9,.47,'#45532b');
     B(u,g+h*.69,d,width,.47*h,.45,['#59682e','#626e32','#53642d'][m%3]);
     B(u,g+h*.95,d,width-.13,.15*h,.46,m%2?'#788239':'#717d38');
     for(const side of [-1,1]){
      const x=u+side*(width*.5-.02);
      B(x,g+h*(.47+.08*Math.sin(m)),d,.1,.42*h,.33,m%2?'#505d28':'#59652b');
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'haste-'+way,height,draw,blockedAt});
 });
}
