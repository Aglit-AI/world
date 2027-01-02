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
    if(site===2&&Math.hypot(u-W*.39,d-3.35)<.23)return true;
    if(site===1&&Math.abs(u-W*.32)<1.3&&Math.abs(d-.52)<.48)return true;
    return Math.abs(d)<.14&&!doors.some(v=>Math.abs(u-v)<.81)||
      d<0&&d>-.86&&doors.some(v=>Math.abs(Math.abs(u-v)-.88)<.07);
   });
  }
  function draw(b,kit){
   const {T,tri,ground,quad,glassSheet}=kit,top=b.eave,ink='#302e30',trim='#eadbc3';
   const contour=rim.map(([x,z])=>new T.Vector2(x,z));
   for(const face of T.ShapeUtils.triangulateShape(contour,[])){
    const [a,c,d]=face.map(n=>[rim[n][0],top-.28,rim[n][1]]);
    tri(a,d,c,'#aaa69e');
    const at=y=>[a,d,c].map(([x,,z])=>[x,y,z]);
    tri(...at(b.base+.015),'#998a76');
    tri(...at(top-.32).reverse(),'#eee5d7');
    if(!site||site===3){
     const level=top-(site?3.25:4.48);
     tri(...at(level),'#a38c71');
     tri(...at(level-.13).reverse(),'#e6dccb');
    }
   }
   sides.forEach(({x,z,dx,dz,L},k)=>{
    const {p,band:B}=surface(x,z,dx,dz,kit);
    const grade=u=>{const [a,,c]=p(u,0,0);return ground(a,c)};
    const low=Math.min(b.base,grade(0),grade(L))-.65;
    const panel=(a,c,y,t,color,depth=0)=>{if(c>a&&t>y)B((a+c)/2,(t+y)/2,depth-.09,c-a,t-y,.18,color)};
    const holes=[];
    function masonry(a,c,y,t,color){
     let pieces=[[a,c,y,t]];
     for(const [l,r,b,h] of holes){
      pieces=pieces.flatMap(([u,v,f,g])=>{
       if(v<=l||u>=r||g<=b||f>=h)return [[u,v,f,g]];
       const x=Math.max(u,l),z=Math.min(v,r);
       return [[u,x,f,g],[z,v,f,g],[x,z,f,b],[x,z,h,g]].filter(([i,j,k,m])=>j>i&&m>k);
      });
     }
     for(const piece of pieces)panel(...piece,color);
    }
    const panes=(a,c,y,t,n,frame)=>{
     c=Math.min(c,L-.09);
     if(c-a<.25||t-y<.2)return;
     holes.push([a,c,y,t]);
     for(const v of [y+.04,t-.04])B((a+c)/2,v,-.07,c-a,.08,.22,frame);
     for(let q=0;q<=n;q++){
      const edge=q===0||q===n;
      B(a+.04+(c-a-.08)*q/n,(y+t)/2,-.075,edge?.08:.045,t-y-.16,edge?.21:.105,frame);
     }
     glassSheet(p(a+.07,y+.075,-.11),p(c-.07,y+.075,-.11),t-y-.15);
    };
    B(L/2,top,.01,L+.06,.13,.36,site===3?'#9e4940':trim);
    if(k){
     if(!site&&k===1){
      for(let n=0;n<8;n++)panes(.65+n*L/8,2.75+n*L/8,top-4,top-2.15,n<3?3:1,trim);
      for(let n=0;n<3;n++)panes(.35+n*3,3.18+n*3,grade(n*3)+.32,top-4.85,3,ink);
      masonry(0,L,low,top-4.55,'#d7c6ad');
      masonry(0,L,top-4.55,top,wall);
     }else panel(0,L,low,top,wall);
     return;
    }
    const lintel=top-[4.7,3.9,3.65,3.55][site];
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
      const ivory='#f4e8d1',red='#ad3f35',w=W*.21;
      B(w/2,top-1.65,.065,w,3.25,.14,ivory);
      for(const u of [.14,w-.14]){
       B(u,top-1.67,.18,.25,3.34,.22,ivory);
       B(u,top-1.56,.31,.12,1.86,.055,red);
      }
      for(const y of [top-.16,top-.48,lintel+.93])B(w/2,y,.2,w,.13,.34,ivory);
      B(w/2,top-.33,.22,w,.12,.12,red);
      for(let n=0;n<18;n++)B(w*(.1+n*.047),top-1.19,.16,.045,.72,.07,'#73615a');
      for(let n=0;n<10;n++)B(w*(.07+n*.095),lintel+.62,.17,.19,.27,.13,red);
      B(W*.39,lintel+1.78,.12,W*.30,.55,.23,'#ede0c8');
      quad(p(w,lintel+.96,.04),p(W*.57,lintel+.96,.04),p(W*.57,lintel+.15,1.04),p(w,lintel+.15,1.04),'#234d3f');
      B(W*.39,lintel,1.04,W*.36,.34,.09,'#164937');
     }
    }
    masonry(0,L,lintel,top,wall);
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
      panes(a+.13,c-.13,y+.33,lintel-.12,Math.max(1,Math.round((c-a)/1.15)),ink);
      masonry(a,c,low,lintel,!site?'#ddcdb6':wall);
      if(!site)B((a+c)/2,y+2.68,.11,c-a,.28,.16,ink);
     }
     for(const s of [-1,1])B(door+s*.88,(g+head)/2,-.42,.095,head-g,.86,ink);
     panel(door-.9,door+.9,head,lintel,ink);
     B(door,head,-.44,1.84,.14,.92,ink);
    });
    // March street photo. Curb setback, branch spread and bed depth inferred.
    const mound=(u,y,d,r,h,color)=>{
     const ring=(i,l)=>p(u+r*l*Math.cos(i*Math.PI/3),y,d+r*.72*l*Math.sin(i*Math.PI/3));
     for(let i=0;i<6;i++){
      const a=ring(i,1),c=ring(i+1,1);
      tri(a,p(u,y+h,d),c,color);
      tri(c,p(u,y-h*.63,d),a,color);
     }
    };
    if(site===1){
     const u=W*.32,g=grade(u);
     B(u,g+.23,.52,2.55,.46,.92,'#ae6243');
     B(u,g+.46,.52,2.39,.04,.79,'#64483a');
     for(let n=0;n<27;n++){
      const a=u+(n%9-4)*.246,d=.27+.24*Math.floor(n/9);
      mound(a,g+.62+.09*Math.cos(n*1.6),d,.26,.27+.08*Math.sin(n),['#657545','#465b32','#879051'][n%3]);
     }
    }
    if(site===2){
     const u=W*.39,d=3.35,[a,,c]=p(u,0,d),g=ground(a,c);
     B(u,g+.018,d,1.65,.045,1.18,'#695443');
     for(const s of [-1,1]){
      B(u+s*.83,g+.05,d,.08,.1,1.26,'#aba08b');
      B(u,g+.05,d+s*.59,1.64,.1,.08,'#aba08b');
     }
     const limb=(A,C,r,t)=>{
      const v=new T.Vector3(...C).sub(new T.Vector3(...A)).normalize();
      const e=new T.Vector3(0,0,1).cross(v).normalize(),f=v.clone().cross(e);
      const pt=(P,w,j)=>P.map((x,i)=>x+w*(e.getComponent(i)*Math.cos(j)+f.getComponent(i)*Math.sin(j)));
      const count=r>.055?7:4;
      for(let i=0;i<count;i++){
       const l=i*2*Math.PI/count,h=(i+1)*2*Math.PI/count;
       quad(pt(A,r,l),pt(A,r,h),pt(C,t,h),pt(C,t,l),i%3?'#675448':'#826c56');
      }
     };
     const at=(x,y,z)=>p(u+x,g+y,d+z);
     let base=at(0,.01,0);
     for(let j=0;j<5;j++)limb(at(0,.18,0),at(.46*Math.cos(j*2.4),.03,.36*Math.sin(j*2.4)),.1,.018);
     const spine=[[0,.01,0,.23],[.02,.42,0,.145],[-.07,2.8,.03,.12],[.06,4.1,.05,.093],[-.18,5.5,.1,.067],[.14,6.85,.14,.04],[.32,8.25,.1,.012]];
     for(let j=1;j<spine.length;j++){
      const tip=at(...spine[j]);
      limb(base,tip,spine[j-1][3],spine[j][3]);
      base=tip;
     }
     for(let j=0;j<14;j++){
      const m=2+Math.floor(j/4),q=(j%4)/4,A=spine[m],C=spine[m+1];
      const [x,y,z]=A.map((v,i)=>v+(C[i]-v)*q);
      const theta=j*2.4,R=2.05-.065*j,dx=R*Math.cos(theta),dz=R*Math.sin(theta);
      const fork=at(x+dx*.54,y+.78,z+dz*.54);
      limb(at(x,y,z),fork,.064-.0029*j,.032);
      for(const side of [-1,1]){
       const X=x+dx-side*dz*.36,Z=z+dz+side*dx*.36,Y=y+1.63+side*.27;
       const tip=at(X,Y,Z);
       limb(fork,tip,.033,.014);
       for(let t=-1;t<=1;t++){
        const end=at(X+dx*.15+t*.32,Y+.57+.19*Math.sin(j+t),Z+dz*.17-t*.19);
        limb(tip,end,.015,.004);
        if((j+t)%3===0)mound(u+X+dx*.15+t*.32,g+Y+.57+.19*Math.sin(j+t),d+Z+dz*.17-t*.19,.096,.12,'#765343');
       }
      }
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'university-milvia-'+way,height,draw,blockedAt});
 });
}
