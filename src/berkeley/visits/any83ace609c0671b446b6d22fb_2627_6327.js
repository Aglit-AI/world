// Derby St, south side. OSM contributors, Google aerial and March 2025 Street View.
// Heights, obscured porch, side/rear openings and planting depths inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914695,[[3076,3279],[3099,3275],[3103,3297],[3091,3299],[3093,3310],[3081,3311]]],
 [819915583,[[3105,3274],[3125,3272],[3130,3310],[3111,3313]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([id,pins],raised)=>{
  const points=pins.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==points.length)continue;
   const r=points.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.92));
   if(r.every(Boolean)&&new Set(r).size===points.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
    'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,u:(a-x)/l,v:(b-z)/l};
  });
  const W=edges[0].l,D=edges.at(-1).l,E=W*(raised?.33:.2);
  const height=raised?5:3.15;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,u,v,l},k)=>{
    const s=(x-a)*u+(z-b)*v,d=(x-a)*v-(z-b)*u;
    if(!k&&d>0&&d<3.7&&Math.abs(Math.abs(s-E)-.88)<.1)return true;
    return s>-.1&&s<l+.1&&Math.abs(d)<.13&&(k!==0||Math.abs(s-E)>.61);
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave,trim='#e8dfc8',wall=raised?'#605b50':'#95968c';
   const face=({x,z,u,v})=>surface(x,z,u,v,kit);
   const {band:B,p}=face(edges[0]);
   function grade(s,d){const [x,,z]=p(s,0,d);return ground(x,z)}
   function windowAt(A,s,c,w,h){
    A(s,c,.1,w+.17,h+.18,.12,trim);
    A(s,c,.18,w,h,.05,'#344349');
    A(s,c,.22,.052,h,.05,trim);
    A(s,c+h*.24,.22,w,.05,.05,trim);
    A(s,c-h/2-.09,.15,w+.28,.09,.28,trim);
   }
   edges.forEach((edge,k)=>{
    const {band:A}=face(edge),l=edge.l;
    function panel(a,c){
     A((a+c)/2,(y+t-.66)/2,0,c-a,t-y+.66,.16,wall);
     for(let f=y+.12;f<t;f+=.19)A((a+c)/2,f,.086,c-a,.022,.025,raised?'#504c43':'#797d74');
    }
    if(k){
     panel(0,l);
     for(let s=1.55;s<l-1;s+=3.35)windowAt(A,s,t-1.42,1.05,1.35);
    }else{
     panel(0,E-.64);panel(E+.64,W);
     A(E,t-.24,0,1.3,.48,.16,wall);
     for(const side of [-1,1])A(E+side*.65,(y+t)/2,-.33,.12,t-y,.84,trim);
     A(E-.55,t-1.65,-.56,.1,2.32,1,'#694831');
    }
    A(l/2,t,.12,l+.4,.18,.38,trim);
   });
   function gable(a,c,front,back,e,rise,color){
    const m=(a+c)/2;
    for(const d of [front,back]){
     const v=[p(a,e,d),p(m,e+rise,d),p(c,e,d)];
     if(d===front)v.reverse();
     tri(...v,wall);
    }
    for(const side of [-1,1]){
     const s=m+side*((c-a)/2+.25),f=front+.34,g=back-.24;
     const q=[p(s,e-.1,f),p(m,e+rise,f),p(m,e+rise,g),p(s,e-.1,g)];
     if(side<0)q.reverse();
     tri(q[0],q[1],q[2],color);tri(q[0],q[2],q[3],color);
     const lo=p(s,e-.26,f),hi=p(m,e+rise-.16,f);
     tri(q[side<0?3:0],lo,hi,trim);tri(lo,p(m,e+rise,f),hi,trim);
    }
   }
   const split=raised?W:W*.49;
   gable(0,split,0,-D,t,raised?2.15:1.62,'#494d52');
   if(raised){
    for(let n=-3;n<=3;n++)B(W/2+n*.86,t+.96-Math.abs(n)*.2,.07,.1,1.94-Math.abs(n)*.4,.14,trim);
    for(const f of [.58,.735,.89])windowAt(B,W*f,t-1.62,1.14,1.74);
    for(let n=0;n<6;n++){
     const a=-2.2-n*1.38;
     const panel=(x,d)=>p(x,t+2.21-(W/2-x)*4.5/W,d);
     const q=[panel(.7,a),panel(.7,a-1.29),panel(3.65,a-1.29),panel(3.65,a)];
     tri(q[0],q[1],q[2],'#273241');tri(q[0],q[2],q[3],'#273241');
    }
   }else{
    const L=edges[1].l;
    gable(split,W,0,-L,t,1.4,'#555961');
    B(W*.77,t-1.64,.14,3.15,2.57,.16,'#797f7c');
    for(let n=-1;n<=1;n++)windowAt(B,W*.77+n*.96,t-.76,.74,.37);
    B(W*.77,t+.51,.04,1.5,1.16,.32,wall);
    gable(W*.77-.75,W*.77+.75,.24,-2.6,t+1.09,.55,'#505458');
    windowAt(B,W*.77,t+.57,.82,.79);
    windowAt(B,W*.387,t-1.39,1.18,1.24);
   }
   const landing=t-2.88;
   gable(E-1.63,E+1.63,1.46,-.38,t-.29,.79,'#45484a');
   for(const sign of [-1,1]){
    B(E+sign*1.43,landing+1.28,1.33,.2,2.56,.22,trim);
    for(let n=0;n<5;n++)B(E+sign*(.9+n*.13),landing+.42,1.33,.065,.86,.075,trim);
    B(E+sign*1.17,landing+.88,1.33,.64,.1,.13,trim);
   }
   B(E,landing-.09,.71,3.12,.18,1.53,'#847767');
   const count=raised?11:3,run=2.24/count;
   for(let n=0;n<count;n++){
    const d=1.46+(n+.5)*run,g=grade(E,d),top=landing+(grade(E,3.75)-landing)*(n+.5)/count;
    B(E,top-.09,d,1.73,.18,run+.01,'#988e80');
    for(const side of [-1,1])B(E+side*.88,(top+g+.79)/2,d,.13,Math.max(.15,top-g+.85),run+.01,trim);
   }
   for(let n=0;n<6;n++){
    const d=3.93+n*.46;
    B(E,grade(E,d)+.012,d,1.62,.056,.46,'#b5ac9c');
   }
   if(!raised)for(let n=0;n<12;n++){
    const d=.28+n*.5;
    B(W*.77,grade(W*.77,d),d,3.52,.06,.51,'#a5a196');
   }
   for(let n=0;n<(raised?19:10);n++){
    const s=raised?(n<6?.48+n*.21:W*.52+(n-6)*.33):W*.34+n*.2;
    const d=1.7+(n*1.71)%3.6,g=grade(s,d),h=.36+.53*(1+Math.sin(n*4));
    B(s,g,d,.69,.09,.72,'#66503a');
    for(let j=0;j<11;j++){
     const a=j*2.4,x=s+.36*Math.cos(a),z=d+.33*Math.sin(a);
     tri(p(x-.16,g,z),p(s+.21*Math.sin(a),g+h*(.8+j*.03),d),p(x+.17,g,z+.15),['#4c6234','#637b43','#81944b'][j%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'derby-'+id,height,draw,blockedAt});
 });
}
