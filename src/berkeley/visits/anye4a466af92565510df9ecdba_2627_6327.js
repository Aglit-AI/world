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
   const {ground,tri,glassSheet}=kit,y=b.base,t=b.eave,I='#f3ebd8',K='#493d36',S='#a99578',wall=house?'#82452e':'#eee9dd';
   const faces=sides.map(({x,z,u,v})=>surface(x,z,u,v,kit));
   const {p,band:B}=faces[0];
   const grade=(s,d)=>{const [x,,z]=p(s,0,d);return ground(x,z)};
   // Slabs follow the surveyed corners, with an underside visible from below.
   const slab=Y=>{
    const top=r.map(([x,z])=>[x,Y,z]),bottom=top.map(([x,h,z])=>[x,h-.13,z]);
    for(const [a,b,c] of [[0,1,2],[0,2,3]]){
     tri(top[a],top[b],top[c],'#a28c73');
     tri(bottom[c],bottom[b],bottom[a],'#e8dfd0');
    }
   };
   for(const rise of house?[.54,3.39]:[0,2.81,5.76,8.7])slab(y+rise);
   slab(t-.05);
   sides.forEach(({l},k)=>{
    const {band:F,p:point}=faces[k],cuts=[];
    function panel(a,c,low,high){
     if(c-a<.001||high-low<.001)return;
     F((a+c)/2,(low+high)/2,0,c-a,high-low,.2,wall);
     if(house)for(let z=y+.15;z<high-.015;z+=.19)
      if(z>low+.015)F((a+c)/2,z,-.11,c-a,.026,.035,'#593727');
    }
    function pane(x,low,high,w,d=0){
     const a=x-w/2,c=x+w/2,H=high-low,Y=(low+high)/2,trim=house?I:K;
     cuts.push([a,c,low,high]);
     for(const edge of [a,c])F(edge,Y,d-.045,.082,H+.08,.16,trim);
     for(const h of [low,high])F(x,h,d-.06,w+.1,.085,.18,trim);
     glassSheet(point(a,low,d+.025),point(c,low,d+.025),H);
     F(x,Y,d-.012,w,.054,.05,trim);
     if(house||w>1.5)F(x,Y,d-.02,.045,H,.05,trim);
     // Narrow gathered curtains at the sides of the shingle house windows.
     if(house)for(const edge of [a+.095,c-.095])F(edge,Y,.23,.17,H,.045,'#ded6c6');
    }
    if(!k){
     cuts.push([C-G,C+G,y-1,y+(house?2.9:2.55)]);
     for(const a of [C-G,C+G])F(a,y+1.22,.55,.15,3.3,1.16,house?I:S);
     if(house){
      pane(1.38,y+1.1,y+2.9,1.6,-.68);
      for(const x of [.39,2.37])F(x,y+2,-.35,.38,1.8,.7,wall);
      F(1.38,y+.54,-.35,2.36,1.12,.7,wall);
      F(1.38,y+3.08,-.35,2.36,.36,.7,wall);
     }
    }
    const n=Math.max(2,Math.round(l/(house?3.7:3.3)));
    for(const frac of k?Array.from({length:n},(_,m)=>(m+.5)/n):house?[.32,.68]:[.14,.51,.95]){
     for(let level=house&&k?0:1;level<=(house?1:3);level++){
      const x=l*frac,Y=y+(house?1.95+level*3:1.38+level*2.94);
      if(!house&&!k&&frac===.51&&level===1){
       cuts.push([C-.825,C+.825,y+2.81,y+5.16]);
       continue;
      }
      const half=house ? .79:1.27;
      pane(x,Y-half,Y+half,house?1.17:frac===.51?1.91:1.21);
     }
    }
    const heights=[...new Set([y-1,t,...cuts.flatMap(a=>a.slice(2))])].sort((a,b)=>a-b);
    cuts.sort((a,b)=>a[0]-b[0]);
    for(let i=1;i<heights.length;i++){
     const lo=heights[i-1],hi=heights[i];
     let start=0;
     for(const [a,c,low,high] of cuts)if(low<hi&&high>lo){
      panel(start,a,lo,hi);start=c;
     }
     panel(start,l,lo,hi);
    }
    F(l/2,t-.06,-.08,l+.14,.16,.32,house?I:'#97816d');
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
    for(const x of [.1,W-.1])B(x,y+5,-.15,.18,3.14,.15,I);
    for(const x of [C-G,C,C+G]){
     B(x,y+3.22,-1,.27,.17,.29,I);
     B(x,y+.78,-1,.24,.47,.26,I);
    }
    // Shallow projecting roof over the west bay, as in the March street photo.
    for(let j=0;j<6;j++)B(1.4,y+3.57+j*.062,-.99+j*.165,2.95-j*.13,.09,.24,'#b27651');
    B(1.4,y+3.49,-1.12,3.08,.14,.14,I);
    B(W/2,t+.6,-.02,1.48,.32,.055,'#44322b');
    for(const x of [W/2-.8,W/2+.8])B(x,t+.58,-.04,.12,.47,.12,I);
    for(let row=0;row<15;row++){
     const Y=y+3.64+row*.19;
     for(let j=0;j<19;j++){
      const x=.24+(j+.5*(row%2))*(W-.5)/19;
      if(Y>y+4.05&&Y<y+5.84&&Math.min(Math.abs(x-W*.32),Math.abs(x-W*.68))<.81)continue;
      B(x,Y,-.123,.018,.157,.025,'#633823');
     }
    }
    for(const x of [C-G,C,C+G])B(x,y+1.9,-1,.15,2.9,.15,I);
    // Door leaves swing inward against the outer jambs. Both paths remain open.
    B(C,y+2.78,.88,G*2,.24,.19,I);
    for(const sign of [-1,1]){
     const x=C+sign*1.28;
     B(x,y+1.13,1.42,.09,1.16,1.08,'#3c4842');
     B(x,y+2.62,1.42,.09,.18,1.08,'#3c4842');
     for(const d of [.9575,1.8825])B(x,y+2.12,d,.09,.82,.155,'#3c4842');
     glassSheet(p(x,y+1.71,1.035),p(x,y+1.71,1.805),.82);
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
    // Closed landing door with a narrow glazed light as seen from Parker.
    for(const [a,c] of [[-.825,-.46],[-.24,.825]])B(C+(a+c)/2,y+3.985,0,c-a,2.35,.14,K);
    B(C-.35,y+3.025,0,.22,.43,.14,K);
    B(C-.35,y+4.96,0,.22,.4,.14,K);
    glassSheet(p(C-.46,y+3.24,.02),p(C-.24,y+3.24,.02),1.52);
    B(C-1.3,y+2.67,-1.01,9.2,.28,2.1,S);
    for(const x of [C-G-.55,C+G+.28])B(x,y+1.18,-.52,.82,2.8,1.14,S);
    for(let m=0;m<32;m++)B(C-5.79+m*.29,y+3.21,-2,.102,.81,.12,I);
    for(const H of [2.95,3.27,3.64])B(C-1.3,y+H,-2,9.24,.12,.19,S);
    // Return stair against the stone plinth. Set the last riser from local grade.
    const run=(C-6.08)/16,base=grade(.18,-1.05),rise=(y+2.81-base)/16;
    for(let m=0;m<16;m++){
     const x=C-5.9-(m+.5)*run,Y=y+2.81-m*rise;
     B(x,Y-.07,-1.03,run+.02,.14,1.88,'#ada393');
     B(x,Y-rise/2,-1.03,run*.97,rise+.025,1.7,'#8b8071');
     for(const d of [-1.94,-.18]){
      B(x,Y+.44,d,.038,.98,.038,K);
      for(let j=0;j<4;j++)B(x-run*(j-1.5)/4,Y+.93-rise*(j-1.5)/4,d,run*.29,.073,.065,K);
     }
    }
    for(let row=0;row<6;row++){
     const lo=grade(1,-.45)-.08,H=(y+2.53-lo)/6;
     for(let j=0;j<5;j++)B(.57+j*1.03,lo+(row+.5)*H,-.26,1.02,H-.012,.44,
      ['#b59b7d','#ad9274','#c1ad8e'][(j+row*2)%3]);
    }
    for(const x of [C-3.55,C+3.24]){
     const top=grade(x,-2.5)+.84;
     for(let j=0;j<9;j++)B(x+.14*(j-4),top+.065*Math.sin(j*4),-2.61+.1*Math.cos(j),.105,.105,.11,j%2?'#a54432':'#d6814b');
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
