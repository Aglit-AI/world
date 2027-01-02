// OSM ways, Google aerial and March 2025 Regent Street panorama.
// Heights, rear windows, planting depths and the obscured 2609 entry are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const lots=[
 [819915149,[[3808,2812],[3807,2794],[3837,2792],[3838,2810]]],
 [819915591,[[3798,2791],[3797,2774],[3837,2771],[3838,2788]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 lots.forEach(([way,pins],white)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.85));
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
  const W=sides[0].l,D=sides[1].l,E=W*(white?.57:.5),H=white?2.06:.48;
  function blockedAt(x,z){
   return sides.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.12;
    const off=Math.abs(u-E);
    return Math.abs(d)<.12&&off>.67||d<0&&d>-.96&&Math.abs(off-.67)<.09||
      d<-.94&&d>-2.18&&Math.abs(u-E-.61)<.095||
      d>0&&d<(white?4.5:1.6)&&Math.abs(off-.85)<.08;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const wall=white?'#f4ede1':'#854e35',trim=white?'#a63d32':'#eee5cf',roof=white?'#87443e':'#77483d';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   const g=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   sides.forEach((s,k)=>{
    const {band:A,p:point}=face(s),L=s.l;
    const openings=k?[]:[[E-.67,E+.67,y+H,y+H+2.18]];
    function panel(a,c,lo=y-1,hi=t){if(c>a)A((a+c)/2,(lo+hi)/2,-.09,c-a,hi-lo,.18,wall)}
    if(!k){
     for(const side of [-1,1])A(E+side*.67,y+H+1.09,-.48,.09,2.18,.96,trim);
     A(E,y+H+2.15,-.48,1.4,.09,.96,trim);
     A(E,y+H,-.48,1.4,.08,.96,'#635047');
     // Door held open along the inner jamb. The fanlight at 2607 is visible
     // from Regent. The door finish behind 2609's shrubs is inferred.
     const wood=white?'#f7f3e7':'#684330',hinge=E+.61;
     A(hinge,y+H+.55,-1.55,.066,1.10,1.21,wood);
     A(hinge,y+H+1.99,-1.55,.066,.22,1.21,wood);
     for(const d of [-2.115,-1.55,-.985])A(hinge,y+H+1.49,d,.066,.78,.08,wood);
     for(const d of [-1.8325,-1.2675]){
      A(hinge-.04,y+H+.58,d,.035,.76,.48,white?'#ded9ce':'#503322');
      kit.glassSheet(p(hinge,y+H+1.1,d-.2425),p(hinge,y+H+1.1,d+.2425),.78);
      A(hinge,y+H+1.49,d,.07,.04,.49,wood);
     }
     A(hinge-.08,y+H+1,-2.03,.11,.075,.075,'#ac8852');
    }
    A(L/2,t,.05,L+.26,.19,.35,trim);
    function sash(u,v,w){
     const a=u-w/2+.08,b=u+w/2-.08;
     openings.push([a,b,v-.75,v+.75]);
     kit.glassSheet(point(a,v-.75,-.09),point(b,v-.75,-.09),1.5);
     for(const sign of [-1,1]){
      A(u+sign*(w/2-.04),v,-.035,.08,1.68,.17,trim);
      A(u+sign*w*.24,v+.45,-.065,.032,.60,.06,trim);
     }
     A(u,v+.79,-.035,w,.09,.17,trim);
     A(u,v,-.06,.06,1.5,.09,trim);
     A(u,v+.14,-.05,w,.06,.09,trim);
     A(u,v-.8,.035,w+.14,.105,.31,trim);
    }
    if(!k&&white){
     sash(W*.255,y+3.24,2.56);sash(W*.8,y+3.75,1.65);
     A(W*.805,y+1,.045,2.5,2.12,.11,trim);
     for(let n=0;n<9;n++)A(W*.805,y+.12+.224*n,.12,2.32,.212,.05,'#e4dfd1');
    }else for(let n=0;n<(k%2?4:2);n++){
     const u=L*(n+.5)/(k%2?4:2);
     sash(u,y+(white?3.35:4.85),k?1.45:2.2);
     if(!white)sash(u,y+1.76,k?1.45:2.2);
    }
    // Split both the structural wall and each siding course at the same jambs.
    openings.sort((a,b)=>a[0]-b[0]);
    function spans(v,emit){
     let start=0;
     for(const [a,b,lo,hi] of openings){
      if(v<lo||v>hi)continue;
      if(a>start)emit(start,a);
      start=Math.max(start,b);
     }
     if(start<L)emit(start,L);
    }
    const cuts=[...new Set([y-1,t,...openings.flatMap(o=>o.slice(2))])].sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++){
     const lo=cuts[i-1],hi=cuts[i];
     spans((lo+hi)/2,(a,b)=>panel(a,b,lo,hi));
    }
    if(!white)for(let n=1;n*.21<t-y;n++){
     const v=y+n*.21;
     spans(v,(a,b)=>A((a+b)/2,v,.009,b-a,.033,.034,n%3?'#673e2e':'#aa6946'));
    }
   });
   // Inferred floor slabs inside the perimeter, clear of the entrance.
   for(const level of white?[H]:[H,3.39]){
    B(W/2,y+level-.065,-D/2,W-.36,.13,D-.36,'#96765c');
   }
   const P=(u,d,v=0)=>p(u,t+v,-d);
   if(!white){
    const a=P(W/2,W/2,1.5),c=P(W/2,D-W/2,1.5);
    const corners=r.map(([x,z])=>[x,t,z]);
    const [l,m,n,o]=corners;
    tri(l,m,a,roof);quad(m,n,c,a,roof);tri(n,o,c,roof);quad(o,l,a,c,roof);
    B(W/2,t+1.51,-D/2,.17,.12,D-W,roof);
   }else{
    function gable(l,m,f,end,h,base){
     const mid=(l+m)/2;
     for(const d of [f,end])tri(P(l,d,base),P(m,d,base),P(mid,d,base+h),wall);
     for(const u of [l,m]){
      quad(P(u,f-.24,base),P(mid,f-.24,base+h),P(mid,end,base+h),P(u,end,base),roof);
      quad(P(u,f-.25,base),P(mid,f-.25,base+h),P(mid,f-.25,base+h-.14),P(u,f-.25,base-.14),trim);
     }
    }
    gable(-.18,W*.65,0,D,1.12,0);gable(W*.47,W+.2,0,D,1.35,0);
    gable(E-1.47,E+1.47,-1.22,0,.55,y+H+2.42-t);
    for(const side of [-1,1])B(E+side*.98,y+H+2.24,1,.12,.46,.15,trim);
    B(.54,t+.38,-3,.63,1.52,.72,wall);
   }
   const run=white?4.5:1.6,N=white?12:3,step=(run-.96)/N;
   const end=white?5.5:9.5,rise=(y+H-g(E,run))/(N+1);
   for(let n=0;n<=N;n++){
    const d=n?.96+(n-.5)*step:.48,top=y+H-rise*n;
    const bottom=Math.min(top-.1,g(E,d)-.22);
    B(E,(top+bottom)/2,d,1.66,top-bottom,n?step+.01:.96,white?'#b33f36':'#907866');
    for(const side of [-1,1]){
     const u=E+side*.85;
     B(u,top+.44,d,.045,.9,.045,'#423934');
     if(n)continue;
     B(u,top+.88,d,.07,.07,1,'#443934');
     const high=top+.915,low=high-rise*(N+.5);
     for(const off of [-.035,.035]){
      quad(p(u+off,high,.96),p(u+off,low,run),p(u+off,low-.07,run),p(u+off,high-.07,.96),'#443934');
     }
     quad(p(u-.035,high,.96),p(u+.035,high,.96),p(u+.035,low,run),p(u-.035,low,run),'#605249');
     B(u,low-.44,run,.065,.88,.065,'#423934');
    }
   }
   for(let n=0;n<20;n++){
    const depth=(end-run)/20,d=run+(n+.5)*depth;
    B(E,g(E,d)+.012,d,1.7,.045,depth+.01,n%2?'#bc9d84':'#c0a187');
   }
   for(const side of [-1,1]){
    const w=(side<0?E:W-E)-.88,u=side<0?w/2:W-w/2;
    for(let n=0;n<20;n++){
     const d=(n+.5)*end/20;
     B(u,g(u,d)-.04,d,w,.1,end/20+.01,white&&side>0?'#b89174':'#788646');
     if(white&&side>0){
      for(const line of [-1,1])B(u+line*w*.31,g(u,d)+.014,d,.055,.024,end/20,'#96735c');
     }
    }
    if(side<0){
     for(let n=0;n<9;n++){
      const a=(n+.5)*w/9,d=end-.25,v=g(a,d);
      if(white)B(a,v+.095,d,w/9-.01,.21,.25,'#b59a7a');
      else for(let m=0;m<12;m++){
       const angle=m*2.4;
       tri(p(a-.045,v,d),p(a+.045,v,d),p(a+.21*Math.cos(angle),v+.21+.13*Math.sin(m*4),d+.21*Math.sin(angle)),m%2?'#808e40':'#4e692c');
      }
     }
    }
    if(white&&side>0)continue;
    for(let n=0;n<(white?4:10);n++){
     const a=u+w*.39*Math.sin(n*2.4),d=.72+n*.29,v=g(a,d);
     for(let m=0;m<16;m++){
      const x=a+.4*Math.cos(m*2.4),z=d+.38*Math.sin(m*2.4);
      tri(p(x-.17,v,z),p(x+.19,v,z+.09),p(a,v+.76+.23*Math.sin(m),d),['#415427','#647732','#86934a'][m%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+way,height:white?4.95:6.38,draw,blockedAt});
 });
}
