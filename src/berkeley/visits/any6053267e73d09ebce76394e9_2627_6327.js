// University at Milvia. OSM contributors, Google aerial and Street View
// (March 2025 west, July 2024 east). Heights, recess depths and backs inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const pins=[[1362,667],[1384,663],[1409,659],[1453,653],[1521,643],[1516,609],[1490,613],[1492,627],[1475,630],[1473,616],[1448,620],[1447,616],[1403,623],[1399,595],[1374,599],[1351,603]];
const row=[
 [43178776,[1,0,15,14],10.6,'#aa7552',[0,1]],
 [43178768,[2,1,14,13],6.65,'#ddccb1',[0,1]],
 [43178713,[3,2,12,11],6.25,'#bd765b',[0,.21,.57,1]],
 [43178686,[4,3,10,9,8,7,6,5],7.55,'#bda083',[0,.17,.34,.51,.68,.87,1]]
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
 row.forEach(([way,indices,height,wall,cuts],site)=>{
  const expected=indices.map(n=>points[n]),matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   const near=([x,z],poly)=>poly.some(([a,b],k)=>{
    const [c,d]=poly[(k+1)%poly.length],dx=c-a,dz=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    return Math.hypot(x-a-dx*t,z-b-dz*t)<1.05;
   });
   if(expected.every(p=>near(p,ring))&&ring.every(p=>near(p,expected)))matches.push({cell,h});
  }
  if(matches.length!==1)return;
  const {cell,h}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const rim=expected.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<1.05));
  if(!rim.every(Boolean)||new Set(rim).size!==rim.length)return;
  const sides=rim.map(([x,z],k)=>{
   const [a,b]=rim[(k+1)%rim.length],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L};
  });
  const W=sides[0].L;
  const bays=cuts.slice(1).map((end,n)=>{
   const l=W*cuts[n],r=W*end;
   return {l,r,door:site===3&&n===5?null:l+(r-l)*(site===1?.61:site===2&&n===2?.5:n%2?.27:.72)};
  });
  const doors=bays.map(b=>b.door).filter(x=>x!==null);
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,dx,dz,L},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>L+.1)return false;
    if(k)return Math.abs(d)<.14;
    if(site===1&&Math.abs(u-W*.32)<1.3&&Math.abs(d-.52)<.48)return true;
    return Math.abs(d)<.14&&!doors.some(v=>Math.abs(u-v)<.81)||
      d<0&&d>-.86&&doors.some(v=>Math.abs(Math.abs(u-v)-.88)<.07);
   });
  }
  function draw(b,kit){
   const {T,tri,ground,quad}=kit,top=b.eave,ink='#302e30',trim='#eadbc3';
   const contour=rim.map(([x,z])=>new T.Vector2(x,z));
   for(const face of T.ShapeUtils.triangulateShape(contour,[])){
    const [a,c,d]=face.map(n=>[rim[n][0],top-.28,rim[n][1]]);
    tri(a,d,c,'#aaa69e');
   }
   sides.forEach(({x,z,dx,dz,L},k)=>{
    const {p,band:B}=surface(x,z,dx,dz,kit);
    const grade=u=>{const [a,,c]=p(u,0,0);return ground(a,c)};
    const low=Math.min(b.base,grade(0),grade(L))-.65;
    const panel=(a,c,y,t,color,depth=0)=>{if(c>a&&t>y)B((a+c)/2,(t+y)/2,depth-.09,c-a,t-y,.18,color)};
    const panes=(a,c,y,t,n,frame)=>{
     if(c-a<.25)return;
     panel(a,c,y,t,frame,.047);
     for(let q=0;q<n;q++){
      const w=(c-a)/n;
      panel(a+q*w+.045,a+(q+1)*w-.045,y+.08,t-.08,['#3c494b','#596468','#394549'][q%3],.066);
     }
    };
    B(L/2,top,.01,L+.06,.13,.36,site===3?'#9e4940':trim);
    if(k){
     panel(0,L,low,top,wall);
     if(!site&&k===1){
      panel(0,L,low,top-4.55,'#d7c6ad',.015);
      for(let n=0;n<8;n++)panes(.65+n*L/8,2.75+n*L/8,top-4,top-2.15,n<3?3:1,trim);
      for(let n=0;n<3;n++)panes(.35+n*3,3.18+n*3,grade(n*3)+.32,top-4.85,3,ink);
     }
     return;
    }
    const lintel=top-[4.7,3.9,3.65,3.55][site];
    panel(0,L,lintel,top,wall);
    if(!site||site===3){
     const count=site?6:3,w=L/count;
     for(let n=0;n<count;n++)panes((n+.13)*w,(n+.87)*w,top-(site?2.41:4.05),top-(site?.93:2.03),site?4:3,trim);
     B(L/2,lintel+.22,.1,L,.19,.34,trim);
     if(!site)for(let n=0;n<7;n++)B(L/2,top-.85-.096*n,.01,L,.073,.04,'#805b46');
    }
    if(site===1||site===2){
     const a=site===1?0:W*.57,c=site===1?W*.81:W;
     const tint=site===1?'#674734':'#92454e';
     const lip=site===1?top-1.06:lintel+.23;
     if(site===1){
      panes(.14,c-.1,lintel+.26,lip-.07,6,'#846c52');
      B(c/2,lintel+.24,.18,c,.13,.42,trim);
      B(c,lintel+.96,.1,.23,2.12,.33,trim);
     }
     const slope=(u,v,color)=>quad(p(u,top,.02),p(v,top,.02),p(v,lip,1),p(u,lip,1),color);
     const strips=site===1?25:15;
     for(let q=0;q<strips;q++){
      const u=a+(c-a)*q/strips,v=a+(c-a)*(q+1)/strips;
      slope(u,v-.028,tint);
      slope(v-.028,v,site===1?'#51372b':'#652c36');
     }
     for(const u of [a,c]){
      const cap=[p(u,top,.02),p(u,lip,1),p(u,lip,.02)];
      tri(...(u===c?cap.reverse():cap),tint);
     }
     B((a+c)/2,lip,1,c-a,.16,.14,tint);
     if(site===2){
      B(W*.39,lintel+.56,.12,W*.34,.52,.23,'#ede0c8');
      for(let n=0;n<8;n++)B(W*(.018+n*.025),lintel+.46,.17,.19,.26,.13,'#ad3f35');
     }
    }
    bays.forEach(({l,r,door},n)=>{
     const m=(l+r)/2,y=grade(m),w=r-l;
     const color=site===2?['#eee1cd','#206348','#90313e'][n]:site===3&&n%2?'#743736':trim;
     B(m,lintel,.41,w,.42,.88,color);
     if(door===null){
      panel(l,r,low,lintel,'#747376');
      for(let t=y;t<lintel;t+=.14)B(m,t,.02,w,.025,.045,'#47444a');
      return;
     }
     const g=grade(door),head=Math.min(lintel,g+2.45);
     for(const [a,c] of [[l,door-.9],[door+.9,r]]){
      panel(a,c,low,lintel,!site?'#ddcdb6':wall);
      panes(a+.13,c-.13,y+.33,lintel-.12,Math.max(1,Math.round((c-a)/1.15)),ink);
      if(!site)B((a+c)/2,y+2.68,.11,c-a,.28,.16,ink);
     }
     for(const s of [-1,1])B(door+s*.88,(g+head)/2,-.42,.095,head-g,.86,ink);
     panel(door-.9,door+.9,head,lintel,ink);
     B(door,head,-.44,1.84,.14,.92,ink);
    });
    if(site===1){
     const u=W*.32,g=grade(u);
     B(u,g+.23,.52,2.55,.46,.92,'#ae6243');
     for(let n=0;n<38;n++){
      const a=u+1.09*Math.sin(n*2.4),d=.52+.32*Math.cos(n*1.3);
      tri(p(a-.16,g+.4,d),p(a+.12,g+.4,d+.06),p(a+.13,g+.94+.2*Math.sin(n),d+.15),['#617342','#435635','#79854b'][n%3]);
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'university-milvia-'+way,height,draw,blockedAt});
 });
}
