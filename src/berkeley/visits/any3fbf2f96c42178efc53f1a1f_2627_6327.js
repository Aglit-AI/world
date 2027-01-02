// Carleton rear court. OSM contributors, Google aerial. March 2020
// street imagery obscures both outbuildings. Heights, roof pitch, siding,
// openings, path, planting species and exact canopy spread are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const yards=[
 [822312228,[[2678,3194],[2698,3191],[2701,3203],[2681,3207]]],
 [822312235,[[2710,3181],[2699,3183],[2697,3171],[2708,3170]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 yards.forEach(([way,pins],small)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.89));
   if(ring.every(Boolean)&&new Set(ring).size===4)matches.push({cell,h,ring});
  }
  if(matches.length!==1)return;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(n=>n!=null&&n!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L};
  });
  const W=sides[0].L,D=sides[1].L,door=W*(small?.42:.32),height=small?2.75:3.05;
  const palm=W-.72;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,L,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(!k&&!small&&Math.hypot(u-palm,d-2.05)<.25)return true;
    if(u<-.1||u>L+.1)return false;
    if(k)return Math.abs(d)<.11;
    const r=Math.abs(u-door);
    return Math.abs(d)<.11&&r>.69||d<0&&d>-.54&&Math.abs(r-.69)<.08;
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const trim='#f2dfbc',wall=small?'#89958c':'#c38867',roof=small?'#484b52':'#a84534';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   const grade=(a,d)=>{const [x,,z]=p(a,0,d);return ground(x,z)};
   B(W/2,y-.09,-D/2,W-.18,.16,D-.26,'#84664c');
   sides.forEach((s,k)=>{
    const {band:F,p:P}=face(s),L=s.L;
    const span=(a,c)=>{
     const u=(a+c)/2,w=c-a;
     if(w<=0)return;
     const bottom=Math.min(y-.25,ground(...[P(u,0,0)[0],P(u,0,0)[2]])-.16);
     F(u,(bottom+t)/2,-.07,w,t-bottom,.14,wall);
     F(u,y+.08,.01,w,.16,.06,'#695547');
     for(let v=y+.27;v<t;v+=.2)F(u,v,.008,w,.019,.026,small?'#707e75':'#a26951');
    };
    if(k)span(0,L);
    else{
     span(0,door-.69);span(door+.69,L);
     F(door,(t+y+2.25)/2,-.07,1.38,t-y-2.25,.14,wall);
     for(const sign of [-1,1]){
      F(door+sign*.69,y+1.12,-.25,.1,2.27,.56,'#654e40');
      F(door+sign*.72,y+1.14,.05,.12,2.32,.12,trim);
     }
     F(door,y+2.29,-.21,1.62,.13,.67,trim);
     for(let n=0;n<4;n++){
      const d=.32+n*.64;
      F(door,grade(door,d)+.014,d,1.32,.045,.61,'#beaf97');
     }
    }
    F(.03,(y+t)/2,.025,.12,t-y,.09,trim);
    F(L/2,t-.04,.09,L+.32,.15,.28,trim);
    const windows=k?[.29,.71]:small?[.78]:[.13,.61,.83];
    for(const f of windows){
     const u=L*f,w=Math.min(1.28,L*.19);
     F(u,y+1.58,.036,w+.16,1.35,.09,trim);
     F(u,y+1.58,.091,w,1.19,.04,'#324952');
     F(u,y+1.87,.115,w-.08,.5,.025,'#607c83');
     F(u,y+1.58,.14,w,.058,.05,trim);
     F(u,y+1.58,.14,.048,1.2,.05,trim);
     F(u,y+.91,.1,w+.28,.09,.25,trim);
    }
   });
   // Four pitched planes with a shortened ridge and overhanging eaves.
   const ridge=small?.49:.21;
   const A=p(W*ridge,t+.89,-D/2),C=p(W*(1-ridge),t+.89,-D/2);
   sides.forEach((s,k)=>{
    const a=face(s).p(-.21,t,.21),c=face(s).p(s.L+.21,t,.21);
    const tip=k<2?C:A;
    tri(a,c,tip,roof);tri(c,a,tip,roof);
    if(k%2===0){const end=k?C:A;tri(a,tip,end,roof);tri(tip,a,end,roof)}
   });
   B(W/2,t+.89,-D/2,W*(1-2*ridge)+.15,.1,.13,roof);
   for(const u of [door-1.28,door+1.3]){
    const v=grade(u,.57);
    B(u,v+.14,.57,.78,.32,.71,'#88573f');
    for(let n=0;n<18;n++){
     const a=n*2.4,h=.68+.24*Math.sin(n*4);
     tri(p(u-.14,v+.28,.57),p(u+.13,v+.28,.57),p(u+.51*Math.cos(a),v+h,.57+.46*Math.sin(a)),['#59703a','#405736','#85994d'][n%3]);
    }
   }
   if(small)return;
   const g=grade(palm,2.05);
   for(let n=0;n<25;n++)B(palm,g+.11+n*.22,2.05,.42-n*.004,.245,.42-n*.004,n%2?'#836044':'#705138');
   for(let n=0;n<35;n++){
    const a=n*2.4,r=1.05+1.53*(n%7)/6;
    const leaf=(f,w)=>p(palm+r*f*Math.cos(a)-w*Math.sin(a),g+5.43+Math.sin(f*2.8)*.76+f*(2.13-r)*1.42,2.05+r*f*Math.sin(a)+w*Math.cos(a));
    const tint=['#435827','#76853e','#536f37','#657b33'][n%4];
    for(const sign of [-1,1])for(let j=0;j<9;j++){
     const f=j/10;
     tri(leaf(f,0),leaf(f+.13,0),leaf(f+.2,sign*.31*Math.sin((f+.1)*3)),tint);
    }
   }
  }
  replaceDefault(cell,h,{id:'carleton-yard-'+way,height,draw,blockedAt});
 });
}
