// EFTO-4342. OSM contributors / OpenFreeMap 14/2627/6327, Esri World Imagery.
// LoopNet 2000 & 2008-12, Eater SF / Wheree 2016. Inferred roof heights,
// rear openings, upper sash spacing, arcade depth, tree species and door offsets.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const lots=[
 [34616110,6.45,1,[[1665,686],[1728,676],[1733,718],[1671,727]]],
 [43153267,11.7,3,[[1733,718],[1736,749],[1674,758],[1671,727]]],
 [43153268,8.2,2,[[1736,749],[1738,760],[1666,770],[1664,759]]]
];
const stone='#dbc9b0',cream='#eee4d2',sash='#383c41',brick='#9e5341',glass='#314653';
function available(h){
 return !installed(h)&&[h.detailTier,h.coverageTier].every(v=>v==null||v===4)&&
 !h.doors?.length&&!h.outlets?.length&&
 !['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight',
 'colonnade','mappedCanopy','mappedPost','entryId','hidden','lift','tiered','mappedEntry',
 'booked','residence','reconstruction','anchor'].some(k=>h[k]);
}
function sides(r){
 return r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%r.length],l=Math.hypot(u-x,v-z);
  return {x,z,l,dx:(u-x)/l,dz:(v-z)/l};
 });
}
function pos(e,x,z){return (x-e.x)*e.dx+(z-e.z)*e.dz}
function dist(e,x,z){
 const d=Math.min(e.l,Math.max(0,pos(e,x,z)));
 return Math.hypot(x-e.x-e.dx*d,z-e.z-e.dz*d);
}
function fits(a,b){
 const edges=sides(b);
 return a.every(([x,z])=>edges.some(e=>dist(e,x,z)<.54));
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,height,levels,pins] of lots){
  const target=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const found=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0];
   if(r.length>=3&&Math.abs(r[0][0]-target[0][0])<42&&fits(r,target)&&fits(target,r))found.push([cell,h]);
  }
  if(found.length!==1||!available(found[0][1]))continue;
  const [cell,h]=found[0],ring=h.rim[0].slice();
  if(sides(ring).reduce((s,e)=>s+e.x*e.dz*e.l,0)<0)ring.reverse();
  const walls=sides(ring),front=walls.find(e=>e.dz>.94&&e.l>4);
  if(!front||walls.some(e=>!(e.l>.08)))continue;
  const bank=levels===1,small=levels===2;
  const gaps=bank?[front.l*.7]:small?[1.11]:[front.l/6,front.l*.5,front.l*5/6];
  const clear=small?.83:.97;
  function blockedAt(x,z){
   return walls.some(e=>dist(e,x,z)<.19&&(e!==front||!gaps.some(a=>Math.abs(pos(e,x,z)-a)<clear)));
  }
  function draw(b,kit){
   const {T,ground,tri,quad}=kit,top=b.eave,base=b.base;
   const roof=ring.map(([x,z])=>new T.Vector2(x,z));
   for(const face of T.ShapeUtils.triangulateShape(roof,[])){
    const p=face.map(k=>[ring[k][0],top,ring[k][1]]);
    tri(p[2],p[1],p[0],small?'#b49f82':bank?'#bdbab3':'#d7d3ca');
   }
   for(const e of walls){
    const {l,dx,dz,x,z}=e,{band,p}=surface(x,z,dx,dz,kit);
    const main=e===front,street=main||(bank&&dx>.94),rear=dz<-.94;
    const wall=bank?stone:small?cream:brick;
    function panel(a,w,y,Y,d,t,c){if(Y>y&&w>0)band(a,(y+Y)/2,d,w,Y-y,t,c)}
    panel(l/2,l,top-.25,top+.35,-.09,.23,wall);
    panel(l/2,l,top+.35,top+.45,-.05,.33,cream);
    if(!street){
     panel(l/2,l,base-2,top-.23,-.14,.27,wall);
     if(rear&&!bank)for(let k=1;k<levels;k++)for(let n=0;n<(small?2:4);n++){
      const a=(n+.5)*l/(small?2:4),y=base+4.9+(k-1)*3.45;
      panel(a,1.16,y,y+1.68,.025,.08,glass);
      panel(a,1.34,y-.1,y,.06,.19,cream);
      panel(a,.06,y,y+1.68,.09,.08,sash);
     }
     continue;
    }
    const count=bank?(main?5:7):small?1:3,step=l/count,deck=bank?top-1.28:base+4.34;
    panel(l/2,l,deck-.25,deck,0,.48,bank?stone:small?cream:sash);
    if(bank){
     panel(l/2,l,deck,top,0,.33,stone);
     for(let a=.08;a<l;a+=.17)panel(a,.047,deck,top+.27,.18,.09,'#cbbca5');
    }else{
     panel(l/2,l,top-.53,top-.31,.13,.53,cream);
     panel(l/2,l,top-.31,top-.23,.17,.61,wall);
    }
    for(let n=0;n<count;n++){
     const a=(n+.5)*step,[gx,,gz]=p(a,0,.1),g=ground(gx,gz);
     const opening=main?gaps.find(v=>Math.abs(a-v)<step/2):undefined;
     const pier=bank?.64:small?.38:.44,r=(step-pier)/2;
     const frameColor=bank?'#514337':small?'#513932':n===2?'#9d3832':sash;
     const head=bank?deck-.45:deck-1.16;
     for(const sign of [-1,1])panel(a+sign*(step/2-pier/4),pier/2,g-1.4,deck-.25,0,bank?.8:.45,bank?stone:small?cream:sash);
     if(bank){
      const spring=head-r;
      for(let k=0;k<16;k++){
       const arc=(j,d)=>p(a+r*Math.cos(j*Math.PI/16),spring+r*Math.sin(j*Math.PI/16),d);
       const cap=(j,d)=>p(a+r*Math.cos(j*Math.PI/16),deck-.24,d);
       quad(arc(k,.4),arc(k+1,.4),cap(k+1,.4),cap(k,.4),stone);
       quad(arc(k,-.4),arc(k+1,-.4),arc(k+1,.4),arc(k,.4),'#ad9579');
      }
     }else{
      panel(a,2*r,head,deck-.25,-.1,.16,small?'#8ea1a0':glass);
      for(let u=-r;u<=r;u+=small?.21:1.1)panel(a+u,.042,head,deck-.25,.01,.08,small?cream:sash);
      for(let y=head;y<deck-.24;y+=small?.21:.83)panel(a,2*r,y,y+.037,.03,.08,small?cream:sash);
     }
     const depth=bank?1.52:small?.16:.32;
     const spans=opening===undefined?[[a-r,a+r]]:[[a-r,opening-clear],[opening+clear,a+r]];
     for(const [lo,hi] of spans)if(hi>lo){
      const w=hi-lo,m=(lo+hi)/2;
      panel(m,w,g-1,g+.34,-depth,.14,wall);
      panel(m,w,g+.34,head,-depth,.09,glass);
      for(let u=lo;u<hi;u+=1.1)panel(u,.062,g+.31,head,.065-depth,.11,frameColor);
      panel(m,w,g+2.48,g+2.57,.06-depth,.11,frameColor);
     }
     for(const u of [a-r,a+r])panel(u,.075,g,head,-depth/2,depth,wall);
     if(opening!==undefined){
      const [u,,v]=p(opening,0,0);
      b.doors.push({x:u,z:v,normal:Math.atan2(dz,-dx),length:clear*2,primary:n===1||gaps.length===1});
      for(const side of [-1,1])panel(opening+side*clear,.085,g,g+2.63,-.76,1.52,frameColor);
      panel(opening,clear*2,g+2.6,head,-1.46,.12,glass);
      panel(opening,clear*2,g+2.51,g+2.62,-.77,1.56,frameColor);
     }
     if(!bank)for(let f=1;f<levels;f++){
      const row=(top-.53-deck)/(levels-1),y=deck+(f-1)*row;
      panel(a,step,y,y+row,-.2,.24,wall);
      for(let k=0;k<2;k++){
       const m=a+step*(k?1:-1)*.235,w=step*(small?.38:.30);
       panel(m,w+.19,y+.51,y+row-.35,-.035,.18,cream);
       panel(m,w,y+.65,y+row-.48,.071,.08,'#465969');
       panel(m,.065,y+.65,y+row-.48,.13,.075,sash);
       panel(m,w,y+row-.99,y+row-.91,.13,.08,sash);
       panel(m,w+.28,y+.47,y+.61,.11,.33,stone);
      }

     }
    }
    if(main){
     if(bank){tree(kit,p,4.7,3.7,1.08);tree(kit,p,15.9,3.8,1.19)}
     if(levels===3)tree(kit,p,l*.79,3.6,.82);
     if(small){
      const a=l-.53,[u,,v]=p(a,0,.56),g=ground(u,v);
      band(a,g+.24,.56,.52,.48,.52,'#69554a');
      for(let k=0;k<17;k++){
       const t=k*2.4;
       quad(p(a,g+.42,.56),p(a+.24*Math.cos(t),g+.67,.56+.24*Math.sin(t)),
         p(a+.37*Math.cos(t+.4),g+.77+.13*Math.sin(k),.56+.37*Math.sin(t+.4)),p(a,g+.56,.56),'#567747');
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'shattuck-west-'+way,height,draw,blockedAt});
 }
}

// Three visible crowns on Shattuck. Keep the walk between tree wells and shops.
function tree({ground,quad},p,a,d,s){
 const [x,,z]=p(a,0,d),base=ground(x,z);
 const pt=(u,y,v)=>[x+s*u,base+s*y,z+s*v];
 quad(pt(-.64,.025,-.64),pt(-.64,.025,.64),pt(.64,.025,.64),pt(.64,.025,-.64),'#564935');
 function limb(A,B,r,R){
  const [u,v,w]=B.map((q,i)=>q-A[i]),L=Math.hypot(u,v,w),D=Math.hypot(u,v);
  function at(P,t,k){
   const c=t*s*Math.cos(k*Math.PI/3),b=t*s*Math.sin(k*Math.PI/3);
   return [P[0]+c*v/D+b*u*w/D/L,P[1]-c*u/D+b*v*w/D/L,P[2]-b*D/L];
  }
  for(let k=0;k<6;k++)quad(at(A,r,k),at(B,R,k),at(B,R,k+1),at(A,r,k+1),k%2?'#756854':'#635847');
 }
 const root=pt(.04,.34,0),fork=pt(-.08,2.55,.12);
 limb(pt(0,-.1,0),root,.31,.19);limb(root,fork,.19,.14);
 let last=fork;
 for(let j=0;j<10;j++){
  const t=j*2.4+a,c=Math.cos(t),v=Math.sin(t),r=2.85-j*.155,y=3.3+j*.33;
  const end=pt(.04*c,2.85+j*.3,.12+.05*v),elbow=pt(r*c*.57,y,r*v*.57);
  limb(last,end,.14-j*.011,.129-j*.011);limb(last,elbow,.095-j*.006,.048);
  last=end;
  for(const sign of [-1,1]){
   const tip=pt(r*c-sign*.54*v,y+.98,r*v+sign*.54*c);
   limb(elbow,tip,.046,.014);
   for(let n=0;n<18;n++){
    const h=n/17-.5,g=t+n*2.4,R=s*1.26*Math.sqrt(1-3*h*h);
    const u=tip[0]+R*Math.cos(g),b=tip[1]+h*2.14*s,w=tip[2]+R*Math.sin(g);
    const leaf=(q,y)=>[u+.59*s*Math.cos(q),b+y*s,w+.59*s*Math.sin(q)];
    for(let k=0;k<3;k++){
     const q=g+2.094*k;
     quad([u,b+.28*s,w],leaf(q-.76,.04),leaf(q,-.16),leaf(q+.76,.02),['#506d36','#718b46','#81974d','#3e602f'][(j+n+k)%4]);
    }
   }
  }
 }
}
