// Parker Street. OSM contributors, Google satellite and March 2025 Street View.
// Heights, side/rear bays, porch depths and plant species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[
 [819914737,11.8,[[2930,2812],[2972,2805],[2961,2737],[2919,2744]]],
 [819914922,6.65,[[2909,2819],[2927,2816],[2923,2789],[2905,2792]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],house)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=pins.map(([u,v])=>h.rim[0].find(([x,z])=>Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.84));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,u:(a-x)/l,v:(b-z)/l};
  });
  const W=sides[0].l,D=sides[1].l,C=W*(house ? .765 : .51),G=house?1.48:2.48;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,l,u,v},k)=>{
    const s=(x-a)*u+(z-b)*v,d=(x-a)*v-(z-b)*u;
    if(s<-.12||s>l+.12)return false;
    if(k)return Math.abs(d)<.14;
    const q=Math.abs(s-C);
    if(Math.abs(d)<.15&&q>G||d>0&&d<1.1&&Math.abs(q-G)<.12)return true;
    if(house){
     if(d<0&&d>-.76&&s>.18&&s<2.58)return true;
     if(d<-.9&&d>-1.14&&[C-G,C,C+G].some(p=>Math.abs(s-p)<.11))return true;
     return d>.78&&d<2.04&&(q<.15||Math.abs(q-1.28)<.12);
    }
    return d<0&&d>-2.2&&Math.abs(s-W*.746)<1.55;
   });
  }
  function draw(b,kit){
   const {ground,tri}=kit,y=b.base,t=b.eave,I='#f3ebd8',K='#493d36',V='#52656b',S='#a99578',wall=house?'#82452e':'#eee9dd';
   const faces=sides.map(({x,z,u,v})=>surface(x,z,u,v,kit));
   const {p,band:B}=faces[0];
   const grade=(s,d)=>{const [x,,z]=p(s,0,d);return ground(x,z)};
   sides.forEach(({l},k)=>{
    const F=faces[k].band;
    function panel(a,c,low){
     F((a+c)/2,(low+t)/2,0,c-a,t-low,.2,wall);
     if(house)for(let z=Math.max(y,low)+.15;z<t;z+=.19)
      F((a+c)/2,z,-.11,c-a,.026,.035,'#593727');
    }
    if(k)panel(0,l,y-1);
    else{
     panel(0,C-G,y-1);panel(C+G,W,y-1);panel(C-G,C+G,y+(house?2.9:2.55));
     for(const a of [C-G,C+G])F(a,y+1.22,.55,.15,3.3,1.16,house?I:S);
    }
    F(l/2,t-.06,-.08,l+.14,.16,.32,house?I:'#97816d');
    const n=Math.max(2,Math.round(l/(house?3.7:3.3)));
    for(const frac of k?Array.from({length:n},(_,m)=>(m+.5)/n):house?[.32,.68]:[.14,.51,.95]){
     for(let level=house&&k?0:1;level<=(house?1:3);level++){
      const x=l*frac,Y=y+(house?1.95+level*3:1.38+level*2.94),w=house?1.29:frac===.51?2.02:1.32,H=house?1.66:2.75;
      F(x,Y,-.14,w,H,.12,house?I:K);
      F(x,Y,-.21,w-.19,H-.24,.05,V);
      F(x,Y,-.25,w,.075,.045,house?I:K);
      F(x,Y,-.25,.055,H,.045,house?I:K);
      F(x,Y-H/2,-.21,w+.1,.09,.22,house?I:K);
     }
    }
   });
   function bush(x,d,size){
    const Y=grade(x,d);
    for(let m=0;m<12;m++){
     const at=a=>p(x+size*.55*Math.cos(a),Y+size*.34,d+size*.48*Math.sin(a));
     const a=m*Math.PI/6,A=at(a),E=at(a+Math.PI/6);
     tri(A,E,p(x,Y+size*.9,d),m%2?'#67793d':'#53652f');
     tri(A,p(x,Y-.03,d),E,'#405529');
    }
   }
   if(house){
    const corners=[p(-.46,t,-.48),p(W+.46,t,-.48),p(W+.46,t,D+.4),p(-.46,t,D+.4)];
    const a=p(W/2,t+1.95,3.8),c=p(W/2,t+1.95,D-3.8);
    for(const [i,j,v] of [[0,1,a],[1,2,a],[2,3,c],[3,0,c]])tri(corners[i],corners[j],v,i%2?'#a96548':'#be805b');
    tri(corners[1],c,a,'#a96548');tri(corners[3],a,c,'#985b40');
    B(W/2,t+.61,.48,1.82,.47,.95,K);B(W/2,t+.88,.48,2.06,.12,1.17,'#b37551');
    B(W/2,t-.12,0,W+.9,.22,.96,I);
    B(W/2,y+3.42,-.54,W+.1,.23,1.32,I);
    B(1.38,y+1.59,-.36,2.35,3.23,.72,wall);
    B(1.38,y+2,-.75,1.72,1.9,.12,I);B(1.38,y+2,-.83,1.5,1.66,.05,V);
    B(1.38,y+2,-.87,.06,1.72,.06,I);
    for(const x of [C-G,C,C+G])B(x,y+1.9,-1,.15,2.9,.15,I);
    // Door leaves swing inward against the outer jambs. Both paths remain open.
    B(C,y+2.78,.88,G*2,.24,.19,I);
    for(const sign of [-1,1]){
     const x=C+sign*1.28;
     B(x,y+1.63,1.42,.09,2.17,1.08,'#3c4842');
     B(x-sign*.06,y+2.12,1.42,.05,.82,.77,V);
     for(let i=-1;i<=1;i++)B(x-sign*.1,y+2.12,1.42+i*.22,.04,.83,.034,K);
    }
    for(const x of [C-1.38,C,C+1.38])B(x,y+1.63,.88,.15,2.2,.2,I);
    const foot=grade(C,-2.21),landing=Math.max(y+.55,foot+.28);
    B(C,landing-.09,.04,G*2,.18,1.85,'#89877d');
    for(let m=1;m<=5;m++){
     const d=-.74-m*.32,top=landing-(landing-foot)*m/6;
     const bottom=Math.min(top-.08,grade(C,d)-.04);
     B(C,(top+bottom)/2,d,G*2,top-bottom,.34,'#89877d');
    }
    B(2.2,grade(2.2,-2)-.035,-2,4.3,.09,2.1,'#87944e');
    for(const x of [.65,1.24,3.6,4.1])bush(x,-1.44,.8);
   }else{
    const roof=r.map(([x,z])=>[x,t,z]);
    tri(roof[0],roof[1],roof[2],'#c7c5bd');tri(roof[0],roof[2],roof[3],'#c7c5bd');
    for(let i=0;i<6;i++)for(const x of [.23,.63])B(W*x,t+.16,4+i*4,.4,.37,.42,'#95918b');
    const tower=W*.746;
    B(tower,y+6.98,-.95,3.05,14,2.16,'#e7dfce');
    B(tower-.98,y+7.25,-1.96,.42,14.54,.57,I);
    B(C,y+3.94,-.34,1.65,2.35,.33,K);
    B(C-.35,y+4,-.52,.22,1.52,.05,V);
    B(C-1.3,y+2.67,-1.01,9.2,.28,2.1,S);
    for(const x of [C-G-.55,C+G+.28])B(x,y+1.18,-.52,.82,2.8,1.14,S);
    for(let m=0;m<32;m++)B(C-5.79+m*.29,y+3.21,-2,.102,.81,.12,I);
    for(const H of [2.95,3.27,3.64])B(C-1.3,y+H,-2,9.24,.12,.19,S);
    for(let m=0;m<16;m++){
     const x=C-5.94-m*.246,Y=y+2.74-m*.18;
     B(x,Y,-1.03,.27,.15,1.88,'#ada393');
     B(x,Y+.5,-1.95,.038,1,.038,K);
     B(x,Y+1,-1.95,.29,.068,.07,K);
    }
    for(let m=0;m<9;m++){
     const d=-.24-m*.42;
     B(C,grade(C,d)-.04,d,4.85,.1,.45,'#bdb6a5');
     B(W-2.5,grade(W-2.5,d)-.05,d,4.9,.12,.45,'#cdbba6');
    }
    for(const x of [C-3.55,C+3.24]){
     B(x,grade(x,-2.5)+.24,-2.5,1.47,.48,.76,S);
     for(const o of [-.42,0,.42])bush(x+o,-2.5,1.15);
    }
   }
  }
  replaceDefault(cell,h,{id:'parker-'+way,height,draw,blockedAt});
 });
}
