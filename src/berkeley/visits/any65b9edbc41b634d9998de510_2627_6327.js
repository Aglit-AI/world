// South side of Derby, west to east. OSM contributors, Google aerial and July 2009 Street View.
// Heights, rear openings, plant species and recess depths inferred. No commercial signs visible.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915144,3.38,[[2662,3351],[2678,3349],[2682,3378],[2676,3379],[2677,3388],[2667,3389]]],
 [819915474,6.62,[[2688,3347],[2712,3344],[2715,3365],[2690,3369]]],
 [819915488,7.25,[[2716,3336],[2738,3332],[2743,3366],[2721,3370]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],n)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=pins.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-(i-frame.ox+a/4096)*frame.span,z-(j-frame.oz+b/4096)*frame.span)<.79));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=sides[0].l,D=sides[1].l,E=W*(n?.5:.72),gap=[.76,1.03,1.28][n],rise=[.14,1.05,.72][n],run=[.36,2.45,1.94][n];
  const yard=[5.1,5.15,3.45][n],wall=['#d8cbb3','#e1d6c2','#97a4ac'][n],trim='#f4e9d5',ink=['#682e2a','#34414c','#37454c'][n];
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx,v=Math.abs(u-E);
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d)<.14;
    return Math.abs(d)<.14&&v>gap||d> -1.12&&d<run&&Math.abs(v-gap)<.115||
     Math.abs(d+1.06)<.1&&v<gap&&v>.62;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(sides[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const floor=Math.max(y,grade(E,0))+rise,doorTop=floor+2.34;
   sides.forEach((s,k)=>{
    const {band:A}=face(s),L=s.l;
    const low=Math.min(y,ground(s.x,s.z))-.55;
    function panel(a,b,h,v){
     if(b>a&&v>h)A((a+b)/2,(h+v)/2,0,b-a,v-h,.19,wall);
    }
    if(k)panel(0,L,low,t);
    else{
     panel(0,E-gap,low,t);panel(E+gap,L,low,t);
     panel(E-gap,E+gap,doorTop+(n===2?.42:0),t);
    }
    A(L/2,t-.09,0,L+.1,.16,.29,trim);
    function bay(u,v,w,H,shutters=false){
     A(u,v,.113,w+.18,H+.18,.085,trim);
     A(u,v,.17,w,H,.052,ink);
     const count=w>2?3:2;
     for(let m=0;m<count;m++){
      const a=u-w/2+(m+.5)*w/count;
      A(a,v,.204,w/count-.065,H-.09,.027,m%2?'#637582':'#475969');
      A(a,v+H*.21,.229,w/count,.045,.044,trim);
      if(!k&&n===1&&w>2)for(let q=-2;q<=2;q++)A(a+q*.13,v,.234,.016,H,.018,'#d4cdc3');
     }
     A(u,v-H/2-.09,.19,w+.32,.11,.31,trim);
     if(shutters)for(const sign of [-1,1])A(u+sign*(w/2+.29),v,.14,.36,H+.14,.08,ink);
    }
    if(k){
     const count=Math.floor(L/3.35);
     for(let m=0;m<count;m++)for(let level=0;level<(n?2:1);level++)
      bay((m+.5)*L/count,floor+1.37+level*3.02,1.05,1.39);
    }else if(!n)bay(W*.31,floor+1.47,W*.41,1.62);
    else{
     for(const a of [.22,.78])bay(W*a,floor+1.47,W*.245,1.57);
     for(const a of n===1?[.17,.37,.65,.85]:[.22,.78])bay(W*a,floor+4.41,n===1?.94:2.37,1.46,n===1);
    }
   });
   for(const sign of [-1,1]){
    B(E+sign*gap,(floor+doorTop)/2,-.53,.16,2.34,1.16,trim);
    B(E+sign*(gap+.61)/2,floor+1.14,-1.06,gap-.61,2.28,.14,ink);
    B(E+sign*.63,floor+1.16,-1,.09,2.32,.19,trim);
    B(E+sign*.55,floor+1.05,-.95,.07,2.09,.09,ink);
   }
   B(E,floor+2.24,-1,1.22,.22,.12,ink);
   B(E,floor-.07,-.53,2*gap,.14,1.1,'#897669');
   if(n===2){
    for(let m=0;m<18;m++){
     const u=2*gap*((m+.5)/18-.5),a=.42*(1-(u/gap)**2);
     B(E+u,doorTop+(a+.42)/2,.03,gap/9+.01,.43-a,.28,wall);
     B(E+u,doorTop+a,.16,gap/9+.01,.12,.31,trim);
    }
   }else B(E,doorTop+.06,.04,2*gap+.4,.13,.48,trim);
   const steps=[1,7,5][n],walk=n===2?'#bbb7a9':'#a6574d';
   for(let m=0;m<steps;m++){
    const d=(m+.5)*run/steps,g=grade(E,d)-.12,h=floor-(floor-grade(E,run))*m/steps;
    B(E,(g+h)/2,d,2*gap,h-g,run/steps+.012,walk);
    for(const sign of [-1,1]){
     B(E+sign*gap,(g+h+.45)/2,d,.21,h-g+.45,run/steps+.02,wall);
     B(E+sign*gap,h+.48,d,.255,.07,run/steps+.03,walk);
    }
   }
   // Gable and rear service wing, hip with shallow porch, and notched parapet roof.
   const roof=n===2?'#e6e2d9':n?'#514e51':'#88786d';
   const top=(u,d,h=0)=>p(u,t+h,-d);
   if(!n){
    for(const d of [0,D])tri(top(0,d),top(W,d),top(W/2,d,.96),wall);
    for(const a of [-.18,W+.18])quad(top(a,-.2),top(W/2,-.2,.96),top(W/2,D,.96),top(a,D),roof);
    quad(top(0,D-.2),top(W*.65,D-.2),top(W*.65,D+4.65),top(0,D+4.65),roof);
   }else if(n===1){
    const a=top(-.36,-.4),c=top(W+.36,-.4),d=top(W+.36,D+.44),e=top(-.36,D+.44),l=top(W*.35,D/2,1.58),r=top(W*.65,D/2,1.58);
    quad(a,c,r,l,roof);quad(e,l,r,d,roof);tri(a,l,e,roof);tri(c,d,r,roof);
    B(W/2,floor+2.78,.41,W+.48,.18,1.35,trim);
    B(W/2,floor+2.93,.39,W+.34,.16,1.21,'#743e37');
    for(const u of [.24,.86])B(W*u,t+.6,-D*.64,.45,1.93,.61,'#947e71');
   }else{
    B(W/2,t,-D*.34,W,.15,D*.68,roof);
    for(const u of [.2,.8])B(W*u,t,-D*.84,W*.4,.15,D*.32,roof);
    for(const u of [.4,.6])B(W*u,t-.5,-D*.84,.13,1.23,D*.32,wall);
    B(W/2,t-.53,-D*.68,W*.2,1.19,.16,wall);
    for(let m=0;m<24;m++){
     const u=(m+.5)/24,h=.25+.52*Math.max(0,1-Math.abs(u-.5)*3);
     B(W*u,t+h/2,0,W/24+.01,h,.23,wall);B(W*u,t+h,0,W/24+.01,.09,.32,trim);
    }
    for(const u of [.43,.54])B(W*u,t+.16,-D*.42,.79,.24,.86,'#8a969d');
   }
   for(let m=0;m<14;m++){
    const d=run+(yard-run)*(m+.5)/14;
    B(E,grade(E,d)+.013,d,1.44,.045,(yard-run)/14+.015,walk);
   }
   for(const [a,c] of [[.1,E-gap-.2],[E+gap+.2,W-.12]]){
    for(let m=0;m<8;m++){
     const u=a+(c-a)*(m+.5)/8;
     for(let q=0;q<8;q++){
      const d=.25+q*(yard-.3)/8;
      B(u,grade(u,d)-.028,d,(c-a)/8+.01,.07,(yard-.3)/8+.01,n?'#b4a574':'#82905b');
     }
    }
   }
   function bush(u,d,H,R){
    const g=grade(u,d);
    for(let k=0;k<25;k++){
     const a=k*2.4,r=R*Math.sqrt(k/25),x=u+r*Math.cos(a),z=d+r*Math.sin(a);
     tri(p(x-.22,g,z),p(x+.22,g,z+.12),p(x,g+H*(1-.5*r/R),z-.13),['#506132','#738047','#344827'][k%3]);
    }
   }
   for(const u of [.1,.23,.35,.77,.89])if(Math.abs(W*u-E)>gap+.6)bush(W*u,.85,n?.71:1.24,.68);
   if(!n)bush(W*.18,3.12,1.17,.92);
  }
  replaceDefault(cell,h,{id:'derby-'+way,height,draw,blockedAt});
 });
}
